// ============================================================
// Date utilities for ECON10004 semester scheduling
// ============================================================

/**
 * Returns today's date as ISO string (YYYY-MM-DD) in local time.
 */
export function todayIso(): string {
  return new Date().toISOString().split('T')[0];
}

/**
 * Adds `days` to a date string and returns the new ISO date string.
 */
export function addDays(isoDate: string, days: number): string {
  const d = new Date(isoDate);
  d.setDate(d.getDate() + days);
  return d.toISOString().split('T')[0];
}

/**
 * Returns the number of calendar days between two ISO dates.
 * Positive if b is after a.
 */
export function daysBetween(isoA: string, isoB: string): number {
  const msPerDay = 1000 * 60 * 60 * 24;
  return Math.round((new Date(isoB).getTime() - new Date(isoA).getTime()) / msPerDay);
}

/**
 * Returns days until exam. Negative if exam has passed.
 */
export function daysUntilExam(examDateIso: string): number {
  return daysBetween(todayIso(), examDateIso);
}

/**
 * Exam proximity boost: 0 when >21 days away, linearly rises to 5.0 on eve.
 */
export function examProximityBoost(examDateIso: string | undefined): number {
  if (!examDateIso) return 0;
  const daysLeft = daysUntilExam(examDateIso);
  if (daysLeft > 21 || daysLeft < 0) return 0;
  return Math.min(5.0, ((21 - daysLeft) / 21) * 5.0);
}

/**
 * Format a date for display: "Monday, 24 Mar"
 */
export function formatDateDisplay(isoDate: string): string {
  return new Date(isoDate).toLocaleDateString('en-AU', {
    weekday: 'long',
    day: 'numeric',
    month: 'short',
  });
}
