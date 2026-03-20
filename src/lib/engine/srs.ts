// ============================================================
// srs.ts — re-exports from the new economics-aware scheduler.
// Kept for backward compatibility with existing imports.
// New code should import directly from './scheduler'.
// ============================================================
export { computeSchedule, initMasteryState, computeReviewPriority } from './scheduler';
export type { ScheduleInput, ScheduleOutput, PriorityInput } from './scheduler';
