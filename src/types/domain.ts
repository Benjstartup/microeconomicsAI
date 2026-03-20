// ============================================================
// Core Domain Types — Microeconomics Mastery
// Every layer (DB, engine, UI) derives from these types.
// ============================================================

// ---- Mastery Level (categorical summary) ----
// Derived from weightedMasteryScore + thresholds; not a raw counter.
// 0 = unseen, 1 = exposed, 2 = developing, 3 = proficient, 4 = mastered
export type MasteryLevel = 0 | 1 | 2 | 3 | 4;

export const MASTERY_LABELS: Record<MasteryLevel, string> = {
  0: 'Unseen',
  1: 'Exposed',
  2: 'Developing',
  3: 'Proficient',
  4: 'Mastered',
};

export const MASTERY_COLORS: Record<MasteryLevel, string> = {
  0: '#e5e7eb',
  1: '#fde68a',
  2: '#93c5fd',
  3: '#6ee7b7',
  4: '#34d399',
};

// ---- Economics Topics ----
export type EconTopic =
  | 'principles'
  | 'trade'
  | 'supply-demand'
  | 'elasticity'
  | 'surplus'
  | 'market-structure'
  | 'externalities'
  | 'public-goods';

export const TOPIC_LABELS: Record<EconTopic, string> = {
  'principles': 'Principles of Economics',
  'trade': 'Trade & Comparative Advantage',
  'supply-demand': 'Supply & Demand',
  'elasticity': 'Elasticity',
  'surplus': 'Consumer & Producer Surplus',
  'market-structure': 'Market Structure',
  'externalities': 'Externalities',
  'public-goods': 'Public Goods',
};

// ============================================================
// ---- Concept Sub-types ----
// ============================================================

/** Which sections of ECON10004 assessments this concept appears in. */
export interface ExamSectionRelevance {
  mcq: 'never' | 'occasional' | 'frequent';
  shortAnswer: 'never' | 'occasional' | 'frequent';
  graphQuestion: 'never' | 'occasional' | 'frequent';
  extendedResponse: 'never' | 'occasional' | 'frequent';
}

/** Rich graph requirement — replaces the old boolean `graphRequired`. */
export type GraphSkill =
  | 'identify-equilibrium'
  | 'shift-curve'
  | 'shade-area'
  | 'label-points'
  | 'compare-scenarios'
  | 'calculate-from-graph'
  | 'classify-elasticity';

export interface GraphRequirementDetail {
  required: boolean;
  templateSlugs: string[];        // Which graph templates apply
  skillsRequired: GraphSkill[];   // Skills the student must demonstrate
  commonDiagramErrors: string[];  // Specific diagram mistakes seen in exams
}

/**
 * What kinds of retrieval prompts are appropriate for this concept,
 * ordered from most to least important for mastery.
 */
export type RetrievalPromptType =
  | 'define'            // "Define X"
  | 'explain'           // "Explain why X happens"
  | 'calculate'         // "Calculate X given Y"
  | 'draw-graph'        // "Draw and label the graph for X"
  | 'compare-contrast'  // "Compare X and Y"
  | 'apply-scenario'    // "In this scenario, what happens to X?"
  | 'identify-error';   // "What is wrong with this reasoning?"

/** A formula the student must know for this concept. */
export interface FormulaRequirement {
  formula: string;       // LaTeX string
  mustRecall: boolean;   // true = must write from memory; false = must recognise
  context: string;       // When/why to use this formula
}

/**
 * A concept that should be deliberately paired with this one in
 * interleaved practice to break interference.
 */
export interface InterleavingPair {
  pairConceptId: string;
  reason: string;              // Why the pairing is high-value
  discriminatorPrompt: string; // The one question that cleanly separates them
}

/** Why a student confuses this concept with another. */
export interface CommonConfusion {
  confusedWithConceptId: string;
  description: string;    // The nature of the confusion
  distinguisher: string;  // One-line separator
}

/**
 * Concept-specific mastery thresholds.
 * The scheduler uses these instead of generic SM-2 grade cutoffs.
 */
export interface MasteryThresholds {
  /** Recall accuracy required to reach Proficient (level 3). */
  recallForProficient: number;        // 0.0–1.0
  /** Application accuracy required for Proficient. */
  applicationForProficient: number;   // 0.0–1.0
  /** Graph accuracy required for Proficient (ignored if !graphDetails.required). */
  graphForProficient: number;         // 0.0–1.0
  /** Minimum total attempts across all question types before Proficient is grantable. */
  minAttemptsForProficient: number;
  /** Minimum calendar days before Mastered (level 4) can be granted — anti-cramming. */
  minDaysBeforeMastered: number;
  /** Must succeed on ≥2 distinct question types before Proficient. */
  requiresCrossTypeSuccess: boolean;
  /** Minimum consecutive correct streak for Mastered. */
  minStreakForMastered: number;
}

// ============================================================
// ---- Concept ----
// ============================================================
export interface Concept {
  id: string;
  slug: string;
  name: string;
  topic: EconTopic;
  subtopic: string;
  week: number;
  sourceText: string;
  difficulty: 1 | 2 | 3 | 4 | 5;

  /** Conceptual similarity to related concepts — drives interference scheduling. */
  interferenceLevel: 'low' | 'medium' | 'high';

  /** Overall exam importance — drives scheduling priority near exam. */
  assessmentRelevance: 'low' | 'medium' | 'high' | 'critical';

  /** Fine-grained exam section breakdown. */
  examSectionRelevance: ExamSectionRelevance;

  /** Replaces the old `graphRequired: boolean`. */
  graphDetails: GraphRequirementDetail;

  /** Ordered list of retrieval prompt types, most→least important. */
  retrievalPromptTypes: RetrievalPromptType[];

  /** Formulas associated with this concept. */
  formulaRequirements: FormulaRequirement[];

  prerequisiteIds: string[];
  commonConfusions: CommonConfusion[];

  /**
   * Explicit interleaving pairs — curriculum-authored, not inferred.
   * The session generator uses these for Phase 4 question sequencing.
   */
  interleavingPairs: InterleavingPair[];

  /**
   * Concept-specific thresholds for level advancement.
   * Overrides the generic scheduler defaults.
   */
  masteryThresholds: MasteryThresholds;

  /**
   * Global scheduling priority weight (1–10).
   * Applied on top of the computed interval — higher = surface sooner.
   */
  spacedRepetitionPriority: number;

  summary: string;
}

// ============================================================
// ---- Question ----
// ============================================================

/**
 * Skill dimension this question tests.
 * Drives dimensional accuracy tracking in MasteryState.
 */
export type QuestionSkillType = 'recall' | 'application' | 'graph';

export type QuestionType =
  | 'mcq'
  | 'short-answer'
  | 'numerical'
  | 'graph-label'
  | 'graph-draw';

export interface MCQOption {
  id: string;
  text: string;
}

export interface MCQPayload {
  options: MCQOption[];
  correctOptionId: string;
}

export interface ShortAnswerPayload {
  sampleAnswer: string;
  keyPhrases: string[];
  wordLimit?: number;
}

export interface NumericalPayload {
  correctValue: number;
  tolerance: number;
  unit: string;
}

export interface GraphPayload {
  templateId: string;
  task: 'label' | 'shift' | 'identify-area' | 'draw-curve';
  correctState: Record<string, unknown>;
}

export type QuestionPayload =
  | MCQPayload
  | ShortAnswerPayload
  | NumericalPayload
  | GraphPayload;

export interface Question {
  id: string;
  conceptId: string;
  type: QuestionType;
  /** Which mastery dimension this question exercises. */
  skillType: QuestionSkillType;
  stem: string;
  difficulty: 1 | 2 | 3 | 4 | 5;
  examStyle: boolean;
  graphTemplateId?: string;
  payload: QuestionPayload;
  explanation: string;
  commonErrors: string[];
  marks: number;
}

// ============================================================
// ---- Attempt ----
// ============================================================

export type SessionPhase =
  | 'warmup'
  | 'new-concept'
  | 'graph-training'
  | 'interleaved'
  | 'reflection'
  | 'exam';

export interface Attempt {
  id: string;
  userId: string;
  questionId: string;
  conceptId: string;
  skillType: QuestionSkillType;  // Denormalised for fast aggregation
  sessionId?: string;
  answeredAt: string;
  isCorrect: boolean;
  partialScore?: number;
  responsePayload: unknown;
  timeSpentSeconds: number;
  selfConfidence?: 1 | 2 | 3 | 4 | 5; // Collected after answer shown
  phase: SessionPhase;
}

// ============================================================
// ---- Mastery State ----
// ============================================================

/**
 * Ring-buffer accuracy window for one skill dimension.
 * Tracks the last ACCURACY_WINDOW_SIZE attempts with recency weighting.
 * The scheduler uses `weightedAccuracy` as the primary signal; `correct`/`total`
 * are kept for display purposes (e.g., "6 of 8 correct in last window").
 */
export const ACCURACY_WINDOW_SIZE = 8;
export const DISCRIMINATION_WINDOW_SIZE = 10;
const RECENCY_DECAY = 0.85; // Weight of each older attempt relative to newer

export interface AccuracyWindow {
  /** Ring buffer: last ACCURACY_WINDOW_SIZE attempts, oldest first, newest last. */
  attempts: boolean[];
  /** Exponentially recency-weighted accuracy (primary scheduling signal). */
  weightedAccuracy: number;
  /** Count of correct answers in the window (for display). */
  correct: number;
  /** Total attempts in the window (for display). */
  total: number;
}

/** Build an AccuracyWindow from a plain boolean history array. */
export function buildAccuracyWindow(history: boolean[]): AccuracyWindow {
  const attempts = history.slice(-ACCURACY_WINDOW_SIZE);
  const n = attempts.length;
  let weightedSum = 0;
  let totalWeight = 0;
  for (let i = 0; i < n; i++) {
    const age = n - 1 - i; // 0 = newest
    const w = Math.pow(RECENCY_DECAY, age);
    totalWeight += w;
    if (attempts[i]) weightedSum += w;
  }
  return {
    attempts,
    weightedAccuracy: totalWeight > 0 ? Math.round((weightedSum / totalWeight) * 1000) / 1000 : 0,
    correct: attempts.filter(Boolean).length,
    total: n,
  };
}

/** Empty AccuracyWindow for initialisation. */
export function emptyAccuracyWindow(): AccuracyWindow {
  return { attempts: [], weightedAccuracy: 0, correct: 0, total: 0 };
}

/** Per-dimension accuracy tracker using sliding window. */
export interface DimensionalAccuracy {
  recall:      AccuracyWindow;
  application: AccuracyWindow;
  graph:       AccuracyWindow;
}

export interface MasteryState {
  userId: string;
  conceptId: string;

  // ---- Categorical level (derived, not primary) ----
  level: MasteryLevel;

  // ---- SM-2-derived scheduling fields ----
  easeFactor: number;        // 1.3–3.0; starts at 2.5
  intervalDays: number;      // Days until next review (before adjustments)
  nextReviewDate: string;    // ISO date (after all adjustments applied)

  // ---- Dimensional accuracy ----
  accuracy: DimensionalAccuracy;

  // ---- Speed signal ----
  averageTimeSeconds: number;  // Rolling average across last 10 attempts

  // ---- Confidence signal ----
  confidenceScore: number;   // Rolling average of selfConfidence (1–5)
  lastConfidence: number | null;

  // ---- Streak / lapse ----
  streakCount: number;       // Current consecutive correct across any type
  lapseCount: number;        // Total times lapsed (went from ≥3 correct to wrong)
  consecutiveCorrect: number; // Raw consecutive correct (feeds SM-2 interval)

  // ---- Totals ----
  totalAttempts: number;
  lastAttemptDate: string | null;
  firstAttemptDate: string | null; // Anti-gaming: days-since-first-seen

  // ---- Derived composite ----
  weightedMasteryScore: number; // 0–100; primary readout of mastery

  // ---- Flags ----
  prerequisitesMet: boolean;
  graphWeaknessFlag: boolean; // graphAccuracy < threshold AND concept is graph-required
  falseConfidenceFlag: boolean; // High recall, low application — gameable pattern

  /**
   * Per-pair discrimination accuracy history.
   * Key: sorted pair of conceptIds joined by ':', e.g. "absolute-advantage:comparative-advantage".
   * Value: ring buffer of DISCRIMINATION_WINDOW_SIZE booleans (true = correctly discriminated).
   * Used by the adaptive interleaving engine to adjust pairing frequency and interference
   * compression multiplier: poor discrimination → more frequent pairing + stronger compression.
   */
  discriminationHistory: Record<string, boolean[]>;

  updatedAt: string;
}

// ============================================================
// ---- Review Queue ----
// ============================================================

export type ReviewReason =
  | 'srs-due'
  | 'prereq-gap'
  | 'exam-proximity'
  | 'interference-risk'
  | 'graph-weakness'
  | 'false-confidence';

export interface ReviewQueueItem {
  id: string;
  userId: string;
  conceptId: string;
  dueDate: string;
  priority: number;
  reason: ReviewReason;
  createdAt: string;
}

// ============================================================
// ---- User Profile ----
// ============================================================

export interface UserSettings {
  dailyGoalMinutes: number;
  preferredSessionTime?: string;
  examDate?: string;
}

export interface UserProfile {
  id: string;
  displayName: string;
  createdAt: string;
  settings: UserSettings;
}

// ============================================================
// ---- Case Study ----
// ============================================================

export interface CaseStudy {
  id: string;
  title: string;
  context: string;
  conceptIds: string[];
  difficulty: 1 | 2 | 3 | 4 | 5;
  questionIds: string[];
  estimatedMinutes: number;
}

// ============================================================
// ---- Exam Run ----
// ============================================================

export interface ExamConfig {
  topics: EconTopic[];
  timeLimitMinutes: number;
  questionCount: number;
  difficultyDistribution?: Partial<Record<1 | 2 | 3 | 4 | 5, number>>;
}

export interface ExamRun {
  id: string;
  userId: string;
  config: ExamConfig;
  questionIds: string[];
  startedAt: string;
  submittedAt?: string;
  answers?: Record<string, unknown>;
  score?: number;
  maxScore?: number;
  breakdown?: ExamBreakdown;
}

export interface ExamBreakdown {
  byTopic: Record<EconTopic, { correct: number; total: number }>;
  byConcept: Record<string, { correct: number; total: number }>;
  byDifficulty: Record<number, { correct: number; total: number }>;
}
