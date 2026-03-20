// ============================================================
// Mastery Calculator
// Derives signals and readouts from multi-dimensional MasteryState.
// Pure functions — no framework dependencies.
// ============================================================

import type { MasteryState, MasteryLevel, EconTopic, Concept } from '@/types/domain';

// ---- Mastery Signal ----
export interface MasterySignal {
  conceptId: string;
  level: MasteryLevel;
  weightedScore: number;          // 0–100
  recallAccuracy: number;         // 0.0–1.0
  applicationAccuracy: number;    // 0.0–1.0
  graphAccuracy: number;          // 0.0–1.0 (0 if not graph-required)
  trend: 'improving' | 'stable' | 'declining';
  weakestDimension: 'recall' | 'application' | 'graph' | 'none';
  needsReview: boolean;
  flags: {
    graphWeakness: boolean;
    falseConfidence: boolean;
    lapsing: boolean;       // lapseCount > 0
    lowConfidence: boolean; // confidenceScore < 2.5
  };
}

/**
 * Compute a full mastery signal from a state snapshot.
 */
export function computeMasterySignal(state: MasteryState, concept: Concept): MasterySignal {
  // Use recency-weighted accuracy from sliding windows (primary signal)
  const r = state.accuracy.recall.weightedAccuracy;
  const a = state.accuracy.application.weightedAccuracy;
  const g = state.accuracy.graph.weightedAccuracy;

  // Trend: compare recent score (from state) to prior state — we approximate
  // by checking if the weighted score would have been higher at level-1 attempt count.
  // Simplified: use lapseCount as a trend proxy.
  const trend: MasterySignal['trend'] =
    state.lapseCount > 0 && state.streakCount < 2
      ? 'declining'
      : state.streakCount >= 3
      ? 'improving'
      : 'stable';

  // Find the weakest dimension that has data
  const dims: Array<{ name: 'recall' | 'application' | 'graph'; acc: number; total: number }> = [
    { name: 'recall',      acc: r, total: state.accuracy.recall.total },
    { name: 'application', acc: a, total: state.accuracy.application.total },
  ];
  if (concept.graphDetails.required) {
    dims.push({ name: 'graph', acc: g, total: state.accuracy.graph.total });
  }

  const withData = dims.filter((d) => d.total >= 2);
  const weakest =
    withData.length === 0
      ? 'none'
      : withData.reduce((min, d) => (d.acc < min.acc ? d : min), withData[0]).name;

  return {
    conceptId: state.conceptId,
    level: state.level,
    weightedScore: state.weightedMasteryScore,
    recallAccuracy: r,
    applicationAccuracy: a,
    graphAccuracy: concept.graphDetails.required ? g : 0,
    trend,
    weakestDimension: weakest,
    needsReview:
      state.level < 3 ||
      state.graphWeaknessFlag ||
      state.falseConfidenceFlag ||
      trend === 'declining',
    flags: {
      graphWeakness: state.graphWeaknessFlag,
      falseConfidence: state.falseConfidenceFlag,
      lapsing: state.lapseCount > 0,
      lowConfidence: state.confidenceScore > 0 && state.confidenceScore < 2.5,
    },
  };
}

/**
 * Overall mastery percentage across all concepts.
 * Weighted by assessment relevance.
 */
export function computeOverallMastery(
  states: Array<{ weightedMasteryScore: number; assessmentRelevance: string }>
): number {
  if (states.length === 0) return 0;

  const weights: Record<string, number> = {
    critical: 2,
    high: 1.5,
    medium: 1,
    low: 0.5,
  };

  let totalWeight = 0;
  let weightedSum = 0;

  for (const s of states) {
    const w = weights[s.assessmentRelevance] ?? 1;
    totalWeight += w;
    weightedSum += s.weightedMasteryScore * w;
  }

  return Math.round(weightedSum / totalWeight);
}

/**
 * Returns the primary weakness reason for a concept, used to generate
 * targeted reflection prompts in the session reflection phase.
 */
export function primaryWeaknessReason(
  signal: MasterySignal
): string {
  if (signal.flags.graphWeakness)
    return 'graph accuracy below threshold — practice diagram drawing';
  if (signal.flags.falseConfidence)
    return 'can recall definitions but struggles to apply them — needs more problem-solving';
  if (signal.flags.lapsing)
    return 'recent lapse in recall — concept needs reinforcement';
  if (signal.flags.lowConfidence)
    return 'low self-confidence despite some correct answers — needs more exposure';
  if (signal.weakestDimension === 'application')
    return 'application accuracy is the weakest dimension';
  if (signal.weakestDimension === 'graph')
    return 'graph accuracy is the weakest dimension';
  return 'continuing to develop recall accuracy';
}

// Removed: safeAcc replaced by direct .weightedAccuracy access on AccuracyWindow
