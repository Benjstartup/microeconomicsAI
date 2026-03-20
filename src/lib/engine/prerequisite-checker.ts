// ============================================================
// Prerequisite Checker
// Gates new concept introduction using graded weightedMasteryScore thresholds.
//
// Three exposure levels replace the old binary level ≥ 2 gate:
//
//  'blocked' — weightedMasteryScore < BLOCKED_THRESHOLD (40)
//              Concept not accessible; redirect to the prerequisite.
//
//  'preview' — score ≥ 40 and < READY_THRESHOLD (70)
//              Student can see concept summary and attempt 1–2 low-difficulty
//              recall questions only. Not eligible for graded interleaving.
//              Used to build familiarity near the threshold (near-transfer learning).
//
//  'ready'   — score ≥ READY_THRESHOLD (70)
//              Full access: application and graph questions, interleaving, etc.
//
// Why score-based instead of level-based?
//   Level is a coarse categorical (0–4). Two students can both be "Developing"
//   (level 2) but have very different preparedness. The weightedMasteryScore
//   (0–100) captures dimensional accuracy, lapse history, and confidence, so
//   it's a better readiness signal for unlocking the next concept.
// ============================================================

import type { Concept, MasteryState } from '@/types/domain';

/** Thresholds for graded prerequisite access. */
const BLOCKED_THRESHOLD = 40;  // Below this → blocked entirely
const READY_THRESHOLD = 70;    // At or above this → full access

export type PrereqExposureLevel = 'blocked' | 'preview' | 'ready';

function scoreToExposureLevel(score: number): PrereqExposureLevel {
  if (score >= READY_THRESHOLD) return 'ready';
  if (score >= BLOCKED_THRESHOLD) return 'preview';
  return 'blocked';
}

export interface PrereqStatus {
  conceptId: string;
  /** Lowest access level across all prerequisites (the bottleneck). */
  exposureLevel: PrereqExposureLevel;
  /** Prerequisites that are fully blocking access (score < 40). */
  blockingPrereqIds: string[];
  /** Prerequisites that allow preview-only (40 ≤ score < 70). */
  previewOnlyPrereqIds: string[];
}

/**
 * Determine the access level for a concept based on all its prerequisites.
 * The bottleneck rule: the target concept's access level is the minimum
 * access level across all prerequisites.
 */
export function checkPrerequisites(
  concept: Concept,
  masteryMap: Map<string, MasteryState>,
  _allConcepts: Concept[]
): PrereqStatus {
  const blocking: string[] = [];
  const previewOnly: string[] = [];

  for (const prereqId of concept.prerequisiteIds) {
    const state = masteryMap.get(prereqId);
    const score = state?.weightedMasteryScore ?? 0;
    const level = scoreToExposureLevel(score);

    if (level === 'blocked') blocking.push(prereqId);
    else if (level === 'preview') previewOnly.push(prereqId);
  }

  // Overall exposure: blocked if any prereq is blocked; preview if any is preview-only
  const exposureLevel: PrereqExposureLevel =
    blocking.length > 0
      ? 'blocked'
      : previewOnly.length > 0
      ? 'preview'
      : 'ready';

  return {
    conceptId: concept.id,
    exposureLevel,
    blockingPrereqIds: blocking,
    previewOnlyPrereqIds: previewOnly,
  };
}

/**
 * Returns whether a concept is accessible at all (not fully blocked).
 * Drop-in replacement for the old `met: boolean` check.
 */
export function isPrerequisiteMet(status: PrereqStatus): boolean {
  return status.exposureLevel !== 'blocked';
}

/**
 * Returns whether a concept is fully ready (all prereqs at READY_THRESHOLD+).
 * Use this before including a concept in application/graph questions.
 */
export function isFullyReady(status: PrereqStatus): boolean {
  return status.exposureLevel === 'ready';
}

/**
 * Given a target concept, find the deepest prerequisite to teach first.
 * DFS on the prereq DAG; returns the lowest fully-blocked leaf.
 * If all prereqs are met (or preview-only), returns the target concept itself.
 */
export function findTeachableLeaf(
  targetConcept: Concept,
  masteryMap: Map<string, MasteryState>,
  conceptMap: Map<string, Concept>,
  visited = new Set<string>()
): Concept {
  if (visited.has(targetConcept.id)) return targetConcept;
  visited.add(targetConcept.id);

  const status = checkPrerequisites(targetConcept, masteryMap, Array.from(conceptMap.values()));
  // Only redirect for fully-blocked prerequisites; preview-only prereqs let through
  if (status.blockingPrereqIds.length === 0) return targetConcept;

  const blockingPrereq = conceptMap.get(status.blockingPrereqIds[0]);
  if (!blockingPrereq) return targetConcept;

  return findTeachableLeaf(blockingPrereq, masteryMap, conceptMap, visited);
}

/**
 * Update prerequisitesMet flags across all mastery states.
 * Uses `isPrerequisiteMet` (not blocked) rather than old level check.
 * Call after any mastery state changes.
 */
export function refreshPrerequisiteFlags(
  states: MasteryState[],
  allConcepts: Concept[]
): MasteryState[] {
  const masteryMap = new Map(states.map((s) => [s.conceptId, s]));

  return states.map((state) => {
    const concept = allConcepts.find((c) => c.id === state.conceptId);
    if (!concept) return state;

    const status = checkPrerequisites(concept, masteryMap, allConcepts);
    return { ...state, prerequisitesMet: isPrerequisiteMet(status) };
  });
}
