// ============================================================
// Adaptive Interleaving Strategy
//
// Sequences questions to enforce topic diversity and deliberately pairs
// high-interference concepts to break confusion through discrimination practice.
//
// ── Pair Priority ─────────────────────────────────────────────
//   1. Curriculum-declared interleavingPairs (precise — authored by course designer)
//   2. Fallback: commonConfusions (inferred from exam mistake patterns)
//
// ── Adaptive Pairing Frequency ────────────────────────────────
//   Each pair is assigned an urgency based on the student's discrimination
//   history (from MasteryState.discriminationHistory):
//
//   'high'   — discrimination accuracy < 40% or no data for high-interference pair
//              Inject at positions [1, 4] (early and mid-session)
//   'medium' — discrimination accuracy 40–70%
//              Inject at positions [2, 5] (standard — current behaviour without data)
//   'low'    — discrimination accuracy > 70% (pair well-mastered)
//              Inject at position [5] only (maintenance dose)
//
//   This creates a self-regulating loop: the more a student correctly discriminates,
//   the less frequently the pair is forced. Pairs eventually "age out" to low urgency
//   and make room for newer high-interference pairs.
// ============================================================

import type { Question, Concept, EconTopic, MasteryState } from '@/types/domain';
import { DISCRIMINATION_WINDOW_SIZE } from '@/types/domain';

export interface InterleavingOptions {
  questionCount: number;
  maxConsecutiveSameTopic: number;
  enforceInterferencePairs: boolean;
  /** Optional: provide to enable adaptive pairing based on discrimination history. */
  masteryMap?: Map<string, MasteryState>;
}

const DEFAULT_OPTIONS: InterleavingOptions = {
  questionCount: 8,
  maxConsecutiveSameTopic: 2,
  enforceInterferencePairs: true,
};

export type CandidateItem = { question: Question; concept: Concept };

type PairUrgency = 'high' | 'medium' | 'low';

interface PrioritizedPair {
  items: [CandidateItem, CandidateItem];
  urgency: PairUrgency;
  discriminationAccuracy: number; // -1 = no data
}

/** Injection positions (0-indexed) per urgency level. */
const INJECT_POSITIONS: Record<PairUrgency, number[]> = {
  high:   [1, 4],  // Poor discrimination → inject early and mid
  medium: [2, 5],  // Standard (no data or moderate) → current default
  low:    [5],     // Good discrimination → minimal maintenance dose
};

/**
 * Build an ordered question sequence that:
 * 1. Enforces topic diversity (max consecutive same-topic)
 * 2. Injects interference pairs at adaptive positions based on discrimination history
 * 3. Falls back to confusion-based pairs when explicit pairs are not available
 */
export function buildInterleavedSequence(
  candidates: CandidateItem[],
  options: Partial<InterleavingOptions> = {}
): Question[] {
  const opts = { ...DEFAULT_OPTIONS, ...options };
  const result: Question[] = [];
  const usedIds = new Set<string>();
  const remaining = [...candidates];

  const prioritizedPairs = opts.enforceInterferencePairs
    ? findInterferencePairs(candidates, opts.masteryMap)
    : [];

  // Build an injection schedule: position → pair to inject
  const injectAt = buildInjectionSchedule(prioritizedPairs, opts.questionCount);

  while (result.length < opts.questionCount && (remaining.length > 0 || injectAt.size > 0)) {
    const pos = result.length;

    // Inject a pair if we're at a scheduled position
    if (injectAt.has(pos)) {
      const pair = injectAt.get(pos)!;
      for (const { question } of pair.items) {
        if (!usedIds.has(question.id) && result.length < opts.questionCount) {
          result.push(question);
          usedIds.add(question.id);
        }
      }
      injectAt.delete(pos);
      continue;
    }

    const lastTopic = result.length > 0
      ? candidates.find((c) => c.question.id === result[result.length - 1].id)?.concept.topic ?? null
      : null;

    const consecutiveSameTopic = countTrailingTopic(result, lastTopic, candidates);
    const idx = pickNext(remaining, lastTopic, consecutiveSameTopic, opts, usedIds);
    if (idx === -1) break;

    const { question } = remaining[idx];
    remaining.splice(idx, 1);

    if (!usedIds.has(question.id)) {
      result.push(question);
      usedIds.add(question.id);
    }
  }

  return result;
}

// ---- Pair Detection ----
function findInterferencePairs(
  candidates: CandidateItem[],
  masteryMap?: Map<string, MasteryState>
): PrioritizedPair[] {
  const pairs: PrioritizedPair[] = [];
  const usedConceptIds = new Set<string>();

  // Phase 1: curriculum-declared interleavingPairs
  for (const item of candidates) {
    if (usedConceptIds.has(item.concept.id)) continue;

    for (const pair of item.concept.interleavingPairs) {
      if (usedConceptIds.has(pair.pairConceptId)) continue;

      const pairItem = candidates.find(
        (c) => c.concept.id === pair.pairConceptId && !usedConceptIds.has(c.concept.id)
      );

      if (pairItem) {
        const discAcc = computePairDiscrimination(
          item.concept.id,
          pair.pairConceptId,
          masteryMap
        );
        const urgency = classifyUrgency(
          discAcc,
          item.concept.interferenceLevel
        );

        pairs.push({
          items: [item, pairItem],
          urgency,
          discriminationAccuracy: discAcc,
        });
        usedConceptIds.add(item.concept.id);
        usedConceptIds.add(pairItem.concept.id);
        break;
      }
    }
  }

  // Phase 2: fallback to commonConfusions for high-interference concepts
  for (const item of candidates) {
    if (usedConceptIds.has(item.concept.id)) continue;
    if (item.concept.interferenceLevel !== 'high') continue;

    for (const confusion of item.concept.commonConfusions) {
      if (usedConceptIds.has(confusion.confusedWithConceptId)) continue;

      const pairItem = candidates.find(
        (c) =>
          c.concept.id === confusion.confusedWithConceptId &&
          !usedConceptIds.has(c.concept.id)
      );

      if (pairItem) {
        const discAcc = computePairDiscrimination(
          item.concept.id,
          confusion.confusedWithConceptId,
          masteryMap
        );
        // Fallback pairs default to 'high' urgency since they are known confusions
        const urgency = discAcc > 0.70 ? 'low' : 'high';

        pairs.push({
          items: [item, pairItem],
          urgency,
          discriminationAccuracy: discAcc,
        });
        usedConceptIds.add(item.concept.id);
        usedConceptIds.add(pairItem.concept.id);
        break;
      }
    }
  }

  return pairs;
}

/** Get the combined discrimination accuracy for a concept pair from either concept's state. */
function computePairDiscrimination(
  conceptIdA: string,
  conceptIdB: string,
  masteryMap?: Map<string, MasteryState>
): number {
  if (!masteryMap) return -1;

  const key = [conceptIdA, conceptIdB].sort().join(':');

  // Check both states (the history is shared by key, so either will have it)
  for (const conceptId of [conceptIdA, conceptIdB]) {
    const state = masteryMap.get(conceptId);
    if (state) {
      const history = state.discriminationHistory[key];
      if (history && history.length >= 3) {
        return history.filter(Boolean).length / history.length;
      }
    }
  }
  return -1; // No data
}

/**
 * Classify urgency based on discrimination accuracy and interference level.
 * High-interference pairs start at 'high' urgency with no data.
 * Low-interference pairs start at 'medium'.
 */
function classifyUrgency(
  discAcc: number,
  interferenceLevel: Concept['interferenceLevel']
): PairUrgency {
  if (discAcc < 0) {
    // No data: high-interference → default high urgency; others → medium
    return interferenceLevel === 'high' ? 'high' : 'medium';
  }
  if (discAcc >= 0.70) return 'low';
  if (discAcc >= 0.40) return 'medium';
  return 'high';
}

/**
 * Build a Map of position → pair to inject.
 * Assigns pairs to their urgency positions, skipping conflicts.
 */
function buildInjectionSchedule(
  pairs: PrioritizedPair[],
  maxLen: number
): Map<number, PrioritizedPair> {
  const schedule = new Map<number, PrioritizedPair>();

  // Sort by urgency: high first, then medium, then low
  const urgencyOrder: PairUrgency[] = ['high', 'medium', 'low'];
  const sorted = [...pairs].sort(
    (a, b) => urgencyOrder.indexOf(a.urgency) - urgencyOrder.indexOf(b.urgency)
  );

  for (const pair of sorted) {
    const positions = INJECT_POSITIONS[pair.urgency];
    for (const pos of positions) {
      // Positions are 0-indexed; a pair injection adds 2 items so check bounds
      if (pos < maxLen - 1 && !schedule.has(pos)) {
        schedule.set(pos, pair);
        break;
      }
    }
  }

  return schedule;
}

// ---- Standard Next-item Picker ----
function pickNext(
  remaining: CandidateItem[],
  lastTopic: EconTopic | null,
  consecutiveSameTopic: number,
  opts: InterleavingOptions,
  usedIds: Set<string>
): number {
  const tooManySame = consecutiveSameTopic >= opts.maxConsecutiveSameTopic;

  // Prefer different topic if at limit
  for (let i = 0; i < remaining.length; i++) {
    const { question, concept } = remaining[i];
    if (usedIds.has(question.id)) continue;
    if (tooManySame && concept.topic === lastTopic) continue;
    return i;
  }

  // Fall back: anything unused
  for (let i = 0; i < remaining.length; i++) {
    if (!usedIds.has(remaining[i].question.id)) return i;
  }

  return -1;
}

function countTrailingTopic(
  result: Question[],
  topic: EconTopic | null,
  candidates: CandidateItem[]
): number {
  if (!topic || result.length === 0) return 0;
  let count = 0;
  for (let i = result.length - 1; i >= 0; i--) {
    const conceptTopic = candidates.find((c) => c.question.id === result[i].id)?.concept.topic;
    if (conceptTopic === topic) count++;
    else break;
  }
  return count;
}
