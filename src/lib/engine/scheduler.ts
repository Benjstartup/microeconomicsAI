// ============================================================
// Custom Mastery Scheduler — Microeconomics Mastery
//
// Replaces generic SM-2 with an economics-aware scheduling layer.
// Base interval comes from SM-2; domain-specific multipliers then adjust it.
//
// ── Grade Derivation ──────────────────────────────────────────
//   Standard 1–4 scale, but with economics-specific modifiers:
//   • Fast guess (<8s correct): grade capped at 2 (may be luck)
//   • Slow + uncertain (>120s, confidence ≤2): grade capped at 2
//   • Low-confidence correct (self-rating ≤2): grade 2
//   • High-confidence correct (self-rating ≥4): grade 4
//
// ── Multipliers (applied after SM-2 base interval) ────────────
//   1. Adaptive interference compression — uses discrimination history;
//      poor discrimination → stronger compression (0.5×), good → relaxed (0.80×)
//   2. Exam proximity — critical concepts compress near exam
//   3. Graph weakness cap — graph-weak concepts ≤2d regardless of interval
//   4. False-confidence cap — high recall / low application ≤3d
//   5. High-priority floor — priority ≥9 concepts ≤7d
//
// ── Level Progression (explicit 5-level rules) ────────────────
//   0 (Unseen)      → any first attempt
//   1 (Exposed)     → first attempt made
//   1 → 2 (Developing)  → ≥2 attempts, ≥1 correct anywhere
//   2 → 3 (Proficient)  → dimensional thresholds + cross-type + minAttempts + anti-gaming
//   3 → 4 (Mastered)    → Proficient + minDays + streak + no recent lapse
//   Regression 3→2      → new lapse OR clear accuracy degradation in window
//
// ── Discrimination Tracking ───────────────────────────────────
//   When previousAttemptForDiscrimination is provided and the prior question
//   was from a declared interleavingPair, both results are recorded in
//   state.discriminationHistory[pairKey]. The adaptive interleaving module
//   reads this to adjust pairing frequency and compression.
// ============================================================

import type { MasteryState, MasteryLevel, Attempt, Concept, AccuracyWindow } from '@/types/domain';
import { ACCURACY_WINDOW_SIZE, DISCRIMINATION_WINDOW_SIZE, buildAccuracyWindow, emptyAccuracyWindow } from '@/types/domain';
import { addDays, todayIso, daysUntilExam } from '@/lib/utils/dates';

// ---- Constants ----
const MIN_EASE = 1.3;
const MAX_EASE = 3.0;
const DEFAULT_EASE = 2.5;
const CONFIDENCE_ROLLING_WEIGHT = 0.25;
const TIME_ROLLING_WEIGHT = 0.2;
const FAST_GUESS_THRESHOLD_SECONDS = 8;
const SLOW_UNCERTAIN_THRESHOLD_SECONDS = 120;

// ---- Input / Output ----
export interface ScheduleInput {
  state: MasteryState;
  attempt: Attempt;
  concept: Concept;
  examDateIso?: string;
  /**
   * If provided and the prior question was from a declared interleavingPair,
   * discrimination history is updated (both correct = discriminated successfully).
   */
  previousAttemptForDiscrimination?: {
    conceptId: string;
    isCorrect: boolean;
  };
}

export interface ScheduleOutput {
  updatedState: MasteryState;
  nextReviewDate: string;
  /** Human-readable explanation of the scheduling decision (for dev/debug). */
  reasoning: string[];
}

// ============================================================
// Main Entry Point
// ============================================================
export function computeSchedule(input: ScheduleInput): ScheduleOutput {
  const { state, attempt, concept, examDateIso, previousAttemptForDiscrimination } = input;
  const reasoning: string[] = [];
  const now = todayIso();

  // 1. Update dimensional accuracy (sliding window)
  const accuracy = appendAttemptToDimension(state.accuracy, attempt);

  // 2. Derive effective grade (incorporates response time and confidence)
  const { grade, gradeReason } = deriveGrade(attempt, state);
  reasoning.push(gradeReason);

  // 3. SM-2 base interval + ease update
  let { easeFactor, intervalDays, consecutiveCorrect } = applySM2Base(
    state.easeFactor,
    state.intervalDays,
    state.consecutiveCorrect,
    grade
  );

  // 4. Update streak / lapse
  const { streakCount, lapseCount } = updateStreakLapse(
    state.streakCount,
    state.lapseCount,
    attempt.isCorrect
  );

  // 5. Apply economics-specific interval multipliers (including adaptive interference)
  const { adjustedInterval, multiplierReasons } = applyMultipliers({
    baseInterval: intervalDays,
    grade,
    state,
    accuracy,
    concept,
    examDateIso,
  });
  reasoning.push(...multiplierReasons);
  intervalDays = adjustedInterval;

  // 6. Speed and confidence signals
  const averageTimeSeconds = updateRollingAverage(
    state.averageTimeSeconds,
    attempt.timeSpentSeconds,
    TIME_ROLLING_WEIGHT
  );
  const { confidenceScore, lastConfidence } = updateConfidence(
    state.confidenceScore,
    attempt.selfConfidence ?? null
  );

  // 7. Mastery level (explicit 5-level progression rules)
  const { level, levelReason } = computeLevel({
    state,
    accuracy,
    consecutiveCorrect,
    streakCount,
    lapseCount,
    concept,
    now,
  });
  reasoning.push(levelReason);

  // 8. Weighted mastery score
  const weightedMasteryScore = computeWeightedScore(
    accuracy,
    concept.graphDetails.required,
    lapseCount,
    confidenceScore
  );

  // 9. Flags
  const graphWeaknessFlag =
    concept.graphDetails.required &&
    accuracy.graph.total >= 3 &&
    accuracy.graph.weightedAccuracy < concept.masteryThresholds.graphForProficient - 0.2;

  const falseConfidenceFlag =
    accuracy.recall.total >= 3 &&
    accuracy.application.total >= 3 &&
    accuracy.recall.weightedAccuracy > 0.75 &&
    accuracy.application.weightedAccuracy < 0.5;

  if (graphWeaknessFlag) reasoning.push('Graph weakness flag set — interval capped at 2 days');
  if (falseConfidenceFlag) reasoning.push('False confidence flag set — application below threshold despite recall strength');

  // 10. Update discrimination history (adaptive interleaving signal)
  const discriminationHistory = updateDiscriminationHistory(
    state.discriminationHistory,
    concept,
    attempt.isCorrect,
    previousAttemptForDiscrimination
  );

  const updatedState: MasteryState = {
    ...state,
    level,
    easeFactor,
    intervalDays,
    nextReviewDate: addDays(now, intervalDays),
    accuracy,
    averageTimeSeconds,
    confidenceScore,
    lastConfidence,
    streakCount,
    lapseCount,
    consecutiveCorrect,
    totalAttempts: state.totalAttempts + 1,
    lastAttemptDate: now,
    firstAttemptDate: state.firstAttemptDate ?? now,
    weightedMasteryScore,
    graphWeaknessFlag,
    falseConfidenceFlag,
    discriminationHistory,
    prerequisitesMet: state.prerequisitesMet,
    updatedAt: new Date().toISOString(),
  };

  return { updatedState, nextReviewDate: updatedState.nextReviewDate, reasoning };
}

// ============================================================
// SM-2 Base Engine
// ============================================================
function applySM2Base(
  easeFactor: number,
  intervalDays: number,
  consecutiveCorrect: number,
  grade: number
): { easeFactor: number; intervalDays: number; consecutiveCorrect: number } {
  if (grade >= 2) {
    consecutiveCorrect += 1;
    if (consecutiveCorrect === 1) intervalDays = 1;
    else if (consecutiveCorrect === 2) intervalDays = 6;
    else intervalDays = Math.round(intervalDays * easeFactor);

    easeFactor = Math.min(
      MAX_EASE,
      Math.max(MIN_EASE, easeFactor + (0.1 - (5 - grade) * (0.08 + (5 - grade) * 0.02)))
    );
  } else {
    consecutiveCorrect = 0;
    intervalDays = 1;
    easeFactor = Math.max(MIN_EASE, easeFactor - 0.2);
  }
  return { easeFactor, intervalDays, consecutiveCorrect };
}

// ============================================================
// Grade Derivation
// Converts attempt + context into SM-2 grade (1–4).
// Incorporates response time anti-gaming and confidence signals.
// ============================================================
function deriveGrade(
  attempt: Attempt,
  state: MasteryState
): { grade: number; gradeReason: string } {
  if (!attempt.isCorrect) {
    return { grade: 1, gradeReason: 'Incorrect → grade 1 (interval reset)' };
  }

  const conf = attempt.selfConfidence ?? null;
  const t = attempt.timeSpentSeconds;

  // Anti-gaming: fast guess — correct in < 8s is likely luck or re-exposure bias
  if (t > 0 && t < FAST_GUESS_THRESHOLD_SECONDS) {
    return {
      grade: 2,
      gradeReason: `Correct but fast guess (${t}s < ${FAST_GUESS_THRESHOLD_SECONDS}s) → grade 2 (may not reflect durable learning)`,
    };
  }

  // Anti-gaming: very slow + low confidence — uncertain correct, fragile knowledge
  if (t > SLOW_UNCERTAIN_THRESHOLD_SECONDS && conf !== null && conf <= 2) {
    return {
      grade: 2,
      gradeReason: `Correct but slow and uncertain (${t}s, confidence ${conf}/5) → grade 2`,
    };
  }

  // Low-confidence correct: treat as grade 2 (correct but student doesn't trust it)
  if (conf !== null && conf <= 2) {
    return {
      grade: 2,
      gradeReason: `Correct but low self-confidence (${conf}/5) → grade 2 (interval grows slowly)`,
    };
  }

  // Partial credit degrades grade
  const partial = attempt.partialScore;
  if (partial !== undefined) {
    if (partial >= 0.85) return { grade: 3, gradeReason: 'Correct with partial score ≥0.85 → grade 3' };
    return { grade: 2, gradeReason: 'Correct with partial score <0.85 → grade 2' };
  }

  // High confidence correct
  if (conf !== null && conf >= 4) {
    return { grade: 4, gradeReason: `Correct with high confidence (${conf}/5) → grade 4 (ease factor increases)` };
  }

  return { grade: 3, gradeReason: 'Correct, neutral confidence → grade 3' };
}

// ============================================================
// Economics-Specific Multipliers
// ============================================================
interface MultiplierInput {
  baseInterval: number;
  grade: number;
  state: MasteryState;
  accuracy: MasteryState['accuracy'];
  concept: Concept;
  examDateIso?: string;
}

function applyMultipliers(input: MultiplierInput): {
  adjustedInterval: number;
  multiplierReasons: string[];
} {
  let interval = input.baseInterval;
  const reasons: string[] = [];

  // 1. Adaptive interference compression
  //    Uses discrimination history to dynamically set the compression factor:
  //    - No data / medium interference: static defaults (0.65/0.85)
  //    - Poor discrimination (<40%): compress harder (0.50 for high, 0.70 for medium)
  //    - Good discrimination (>70%): relax compression (0.80 for high, 0.90 for medium)
  //    This means frequent pairing is self-eliminating: once you can discriminate,
  //    the interval naturally lengthens.
  const discAcc = getDiscriminationAccuracy(input.state, input.concept);

  let interferenceFactor: number;
  if (input.concept.interferenceLevel === 'high') {
    if (discAcc === null) interferenceFactor = 0.65;          // No data → standard
    else if (discAcc < 0.40) interferenceFactor = 0.50;       // Poor → aggressive
    else if (discAcc < 0.70) interferenceFactor = 0.65;       // Moderate → standard
    else interferenceFactor = 0.80;                           // Good → relax
  } else if (input.concept.interferenceLevel === 'medium') {
    if (discAcc !== null && discAcc < 0.40) interferenceFactor = 0.75;
    else interferenceFactor = 0.85;
  } else {
    interferenceFactor = 1.0;
  }

  if (interferenceFactor < 1.0) {
    const discNote = discAcc !== null ? `, discrimination ${pct(discAcc)}` : '';
    reasons.push(
      `Interference compression ×${interferenceFactor} (${input.concept.interferenceLevel} interference${discNote})`
    );
    interval = Math.max(1, Math.round(interval * interferenceFactor));
  }

  // 2. Exam proximity compression
  if (input.examDateIso) {
    const daysLeft = daysUntilExam(input.examDateIso);
    if (daysLeft > 0 && daysLeft <= 21) {
      const proximityRatio = (21 - daysLeft) / 21;
      const relevanceFactor =
        input.concept.assessmentRelevance === 'critical' ? 0.4
        : input.concept.assessmentRelevance === 'high'   ? 0.6
        : input.concept.assessmentRelevance === 'medium' ? 0.8
        : 1.0;

      const examFactor = 1 - (1 - relevanceFactor) * proximityRatio;
      if (examFactor < 0.98) {
        reasons.push(
          `Exam proximity compression ×${examFactor.toFixed(2)} (${daysLeft}d until exam, ${input.concept.assessmentRelevance} relevance)`
        );
        interval = Math.max(1, Math.round(interval * examFactor));
      }
    }
  }

  // 3. Graph weakness cap
  if (input.state.graphWeaknessFlag) {
    if (interval > 2) {
      reasons.push('Graph weakness cap → interval capped at 2 days');
      interval = 2;
    }
  }

  // 4. False-confidence cap
  if (input.state.falseConfidenceFlag) {
    if (interval > 3) {
      reasons.push('False confidence cap → interval capped at 3 days');
      interval = 3;
    }
  }

  // 5. High SRS priority floor
  if (input.concept.spacedRepetitionPriority >= 9 && interval > 7) {
    reasons.push(`High-priority concept (${input.concept.spacedRepetitionPriority}) → interval capped at 7 days`);
    interval = 7;
  }

  return { adjustedInterval: interval, multiplierReasons: reasons };
}

// ============================================================
// Explicit Mastery Level Progression
//
// 5-level model with precise transition rules:
//
//  0 (Unseen)     — never attempted
//  1 (Exposed)    — first attempt made (any outcome)
//  2 (Developing) — ≥2 attempts, ≥1 correct in any dimension
//  3 (Proficient) — dimensional accuracy ≥ concept thresholds + minAttempts
//                   + cross-type success + no speed gaming
//  4 (Mastered)   — all Proficient criteria + minDays + streak + no recent lapse
//
// Regression:
//  ≥3 → 2  if a new lapse occurs (streak ≥3 → incorrect)
//           OR weighted accuracy in any attempted dimension drops below
//           (threshold - 0.15) with sufficient data (≥3 attempts in window)
// ============================================================
interface LevelInput {
  state: MasteryState;
  accuracy: MasteryState['accuracy'];
  consecutiveCorrect: number;
  streakCount: number;
  lapseCount: number;
  concept: Concept;
  now: string;
}

function computeLevel(input: LevelInput): { level: MasteryLevel; levelReason: string } {
  const { state, accuracy, streakCount, lapseCount, concept, now } = input;
  const t = concept.masteryThresholds;
  const newTotalAttempts = state.totalAttempts + 1;

  // ---- 0 → 1 (Exposed): first ever attempt ----
  if (state.totalAttempts === 0) {
    return { level: 1, levelReason: 'First attempt → Exposed (level 1)' };
  }

  const hadNewLapse = lapseCount > state.lapseCount;
  const recallAcc = accuracy.recall.weightedAccuracy;
  const appAcc = accuracy.application.weightedAccuracy;
  const graphAcc = accuracy.graph.weightedAccuracy;
  const graphRequired = concept.graphDetails.required;

  // ---- Regression check: currently Proficient/Mastered → consider dropping ----
  if (state.level >= 3) {
    // Trigger 1: new lapse (streak ≥3 broke on an incorrect answer)
    if (hadNewLapse) {
      return {
        level: 2,
        levelReason: `Lapse while at level ${state.level} (streak broke) → Developing (level 2)`,
      };
    }
    // Trigger 2: clear accuracy degradation in the sliding window
    const recallDegraded = accuracy.recall.total >= 3 && recallAcc < t.recallForProficient - 0.15;
    const appDegraded = accuracy.application.total >= 3 && appAcc < t.applicationForProficient - 0.15;
    if (recallDegraded || appDegraded) {
      return {
        level: 2,
        levelReason: `Accuracy degraded below threshold in window → Developing (level 2)`,
      };
    }
  }

  // ---- Attempt to qualify for Proficient (level 3) ----
  // Skip dimensions with no data yet (avoids blocking on un-tested skill types)
  const recallOk = accuracy.recall.total === 0 || recallAcc >= t.recallForProficient;
  const appOk = accuracy.application.total === 0 || appAcc >= t.applicationForProficient;
  const graphOk = !graphRequired || accuracy.graph.total === 0 || graphAcc >= t.graphForProficient;
  const attemptsOk = newTotalAttempts >= t.minAttemptsForProficient;
  // Must have correctly answered at least 2 distinct skill types — prevents single-type drilling
  const crossTypeOk = !t.requiresCrossTypeSuccess || countTypesWithCorrect(accuracy) >= 2;
  // Anti-gaming: suspiciously fast average response time suggests bulk guessing
  const noSpeedGaming = state.averageTimeSeconds === 0 || state.averageTimeSeconds >= 5;

  const qualifiesForProficient =
    recallOk && appOk && graphOk && attemptsOk && crossTypeOk && noSpeedGaming;

  if (!noSpeedGaming) {
    // Add debug info but allow other levels
  }

  // ---- Attempt to qualify for Mastered (level 4) ----
  if (qualifiesForProficient) {
    const daysSinceFirst = state.firstAttemptDate
      ? Math.max(0, Math.round(
          (new Date(now).getTime() - new Date(state.firstAttemptDate).getTime()) / 86400000
        ))
      : 0;
    const daysOk = daysSinceFirst >= t.minDaysBeforeMastered;
    const streakOk = streakCount >= t.minStreakForMastered;
    const noRecentLapse = !hadNewLapse;

    if (daysOk && streakOk && noRecentLapse) {
      return {
        level: 4,
        levelReason: `All Proficient criteria met + ${daysSinceFirst}d since first attempt + streak ${streakCount} → Mastered`,
      };
    }

    const missing: string[] = [];
    if (!daysOk) missing.push(`need ${t.minDaysBeforeMastered - daysSinceFirst}d more`);
    if (!streakOk) missing.push(`streak ${streakCount}/${t.minStreakForMastered}`);

    return {
      level: 3,
      levelReason: `Accuracy thresholds met (recall ${pct(recallAcc)}, app ${pct(appAcc)}${graphRequired ? `, graph ${pct(graphAcc)}` : ''}) → Proficient${missing.length ? ` (Mastered blocked: ${missing.join(', ')})` : ''}`,
    };
  }

  // ---- Hold Proficient/Mastered if near-threshold (benefit of the doubt) ----
  if (state.level >= 3) {
    return {
      level: state.level,
      levelReason: 'Holding current level — accuracy near threshold, no regression triggered',
    };
  }

  // ---- Level 1 → 2 (Developing): engaged, some correct answers ----
  const totalCorrect =
    accuracy.recall.correct + accuracy.application.correct + accuracy.graph.correct;
  if (newTotalAttempts >= 2 && totalCorrect >= 1) {
    const speedNote = !noSpeedGaming ? ' (Proficient blocked: avg time <5s — anti-gaming)' : '';
    return {
      level: 2,
      levelReason: `${newTotalAttempts} attempts, ${totalCorrect} correct → Developing (level 2)${speedNote}`,
    };
  }

  // ---- Stay at Exposed (level 1) ----
  return { level: 1, levelReason: 'Insufficient correct answers for Developing → Exposed (level 1)' };
}

// ============================================================
// Weighted Mastery Score (0–100)
// ============================================================
function computeWeightedScore(
  accuracy: MasteryState['accuracy'],
  graphRequired: boolean,
  lapseCount: number,
  confidenceScore: number
): number {
  // Use recency-weighted accuracy from windows; treat untested dimensions as null
  const r = accuracy.recall.total > 0 ? accuracy.recall.weightedAccuracy * 100 : null;
  const a = accuracy.application.total > 0 ? accuracy.application.weightedAccuracy * 100 : null;
  const g = accuracy.graph.total > 0 ? accuracy.graph.weightedAccuracy * 100 : null;

  let raw: number;
  if (graphRequired) {
    // Recall 35%, Application 40%, Graph 25%
    raw =
      (r !== null ? r * 0.35 : 0) +
      (a !== null ? a * 0.40 : 0) +
      (g !== null ? g * 0.25 : 0);
    const denom =
      (r !== null ? 0.35 : 0) + (a !== null ? 0.40 : 0) + (g !== null ? 0.25 : 0);
    raw = denom > 0 ? raw / denom : 0;
  } else {
    // Recall 40%, Application 60%
    raw = (r !== null ? r * 0.4 : 0) + (a !== null ? a * 0.6 : 0);
    const denom = (r !== null ? 0.4 : 0) + (a !== null ? 0.6 : 0);
    raw = denom > 0 ? raw / denom : 0;
  }

  // Lapse penalty: each lapse reduces score by 5%, capped at 25%
  const lapsePenalty = Math.min(0.25, lapseCount * 0.05);

  // Confidence bonus/penalty: 3 = neutral, 5 = +5 pts, 1 = −10 pts
  const confBonus = confidenceScore > 0 ? (confidenceScore - 3) * 2.5 : 0;

  return Math.round(Math.max(0, Math.min(100, raw * (1 - lapsePenalty) + confBonus)));
}

// ============================================================
// Sliding Window Accuracy Update
// ============================================================
function appendAttemptToDimension(
  current: MasteryState['accuracy'],
  attempt: Attempt
): MasteryState['accuracy'] {
  const dim = attempt.skillType;
  const updatedWindow = appendToWindow(current[dim], attempt.isCorrect);
  return { ...current, [dim]: updatedWindow };
}

/** Append one result to an AccuracyWindow, evicting oldest if full. */
function appendToWindow(window: AccuracyWindow, isCorrect: boolean): AccuracyWindow {
  const next = [...window.attempts, isCorrect].slice(-ACCURACY_WINDOW_SIZE);
  return buildAccuracyWindowInternal(next);
}

/** Internal version: same as exported buildAccuracyWindow but avoids re-import cycle. */
function buildAccuracyWindowInternal(attempts: boolean[]): AccuracyWindow {
  return buildAccuracyWindow(attempts);
}

// ============================================================
// Discrimination History Update
// ============================================================
function updateDiscriminationHistory(
  current: Record<string, boolean[]>,
  concept: Concept,
  currentIsCorrect: boolean,
  previous: { conceptId: string; isCorrect: boolean } | undefined
): Record<string, boolean[]> {
  if (!previous) return current;

  // Check if the previous concept is a declared interleaving pair of this concept
  const isPaired = concept.interleavingPairs.some(
    (p) => p.pairConceptId === previous.conceptId
  );
  if (!isPaired) return current;

  // Discrimination success = both correctly answered
  const discriminated = currentIsCorrect && previous.isCorrect;
  const key = [concept.id, previous.conceptId].sort().join(':');
  const existing = current[key] ?? [];
  const updated = [...existing, discriminated].slice(-DISCRIMINATION_WINDOW_SIZE);

  return { ...current, [key]: updated };
}

/** Get discrimination accuracy for a concept's pairs. Returns null if insufficient data. */
export function getDiscriminationAccuracy(
  state: MasteryState,
  concept: Concept
): number | null {
  for (const pair of concept.interleavingPairs) {
    const key = [concept.id, pair.pairConceptId].sort().join(':');
    const history = state.discriminationHistory[key];
    if (history && history.length >= 3) {
      return history.filter(Boolean).length / history.length;
    }
  }
  return null;
}

// ============================================================
// Streak / Lapse Update
// ============================================================
function updateStreakLapse(
  streak: number,
  lapses: number,
  isCorrect: boolean
): { streakCount: number; lapseCount: number } {
  if (isCorrect) {
    return { streakCount: streak + 1, lapseCount: lapses };
  }
  // A lapse is going from ≥3 correct in a row to incorrect
  const newLapse = streak >= 3 ? 1 : 0;
  return { streakCount: 0, lapseCount: lapses + newLapse };
}

// ============================================================
// Confidence Update
// ============================================================
function updateConfidence(
  currentScore: number,
  newRating: number | null
): { confidenceScore: number; lastConfidence: number | null } {
  if (newRating === null) {
    return { confidenceScore: currentScore, lastConfidence: null };
  }
  const updated =
    currentScore === 0
      ? newRating
      : currentScore * (1 - CONFIDENCE_ROLLING_WEIGHT) + newRating * CONFIDENCE_ROLLING_WEIGHT;
  return { confidenceScore: Math.round(updated * 10) / 10, lastConfidence: newRating };
}

// ============================================================
// Helpers
// ============================================================
function updateRollingAverage(current: number, newVal: number, weight: number): number {
  if (current === 0) return newVal;
  return Math.round((current * (1 - weight) + newVal * weight) * 10) / 10;
}

function countTypesWithCorrect(acc: MasteryState['accuracy']): number {
  return [acc.recall, acc.application, acc.graph].filter(
    (d) => d.total > 0 && d.correct > 0
  ).length;
}

function pct(n: number): string {
  return `${Math.round(n * 100)}%`;
}

// ============================================================
// Initialise Blank Mastery State
// ============================================================
export function initMasteryState(userId: string, conceptId: string): MasteryState {
  return {
    userId,
    conceptId,
    level: 0,
    easeFactor: DEFAULT_EASE,
    intervalDays: 1,
    nextReviewDate: todayIso(),
    accuracy: {
      recall:      emptyAccuracyWindow(),
      application: emptyAccuracyWindow(),
      graph:       emptyAccuracyWindow(),
    },
    averageTimeSeconds: 0,
    confidenceScore: 0,
    lastConfidence: null,
    streakCount: 0,
    lapseCount: 0,
    consecutiveCorrect: 0,
    totalAttempts: 0,
    lastAttemptDate: null,
    firstAttemptDate: null,
    weightedMasteryScore: 0,
    graphWeaknessFlag: false,
    falseConfidenceFlag: false,
    discriminationHistory: {},
    prerequisitesMet: false,
    updatedAt: new Date().toISOString(),
  };
}

// ============================================================
// Priority Score for Review Queue
// ============================================================
export interface PriorityInput {
  state: MasteryState;
  concept: Concept;
  examDateIso?: string;
  todayIso: string;
}

export function computeReviewPriority(input: PriorityInput): number {
  const { state, concept, examDateIso, todayIso: today } = input;

  const daysSinceDue = state.nextReviewDate <= today
    ? Math.max(0, Math.round(
        (new Date(today).getTime() - new Date(state.nextReviewDate).getTime()) / 86400000
      ))
    : 0;

  const examBoost =
    examDateIso
      ? (() => {
          const daysLeft = daysUntilExam(examDateIso);
          if (daysLeft <= 0 || daysLeft > 21) return 0;
          const proximityRatio = (21 - daysLeft) / 21;
          const relevanceFactor =
            concept.assessmentRelevance === 'critical' ? 1.0
            : concept.assessmentRelevance === 'high'   ? 0.7
            : concept.assessmentRelevance === 'medium' ? 0.4
            : 0.1;
          return proximityRatio * relevanceFactor * 5;
        })()
      : 0;

  // Discrimination penalty: if interference is high and discrimination is poor,
  // boost priority to surface the concept more often for interleaved pairing
  const discAcc = getDiscriminationAccuracy(state, concept);
  const discriminationBoost =
    concept.interferenceLevel === 'high' && discAcc !== null && discAcc < 0.40 ? 2.0 : 0;

  return (
    daysSinceDue * 2.0
    + (concept.spacedRepetitionPriority / 10.0)
    + (concept.assessmentRelevance === 'critical' ? 3.0 : 0)
    + (concept.interferenceLevel === 'high' ? 1.5 : 0)
    + examBoost
    + (state.graphWeaknessFlag ? 2.0 : 0)
    + (state.falseConfidenceFlag ? 1.5 : 0)
    + discriminationBoost
    - (state.level * 0.5)
  );
}
