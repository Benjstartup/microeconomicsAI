// ============================================================
// Mock Session Generator
// Builds a complete demo SessionPlan using seed content only.
// Used for development before Supabase is connected.
// ============================================================

import type { MasteryState, ReviewQueueItem } from '@/types/domain';
import { buildAccuracyWindow, emptyAccuracyWindow } from '@/types/domain';
import { ALL_SEED_CONCEPTS, CONCEPT_IDS } from '@/content/concepts';
import { ALL_SEED_QUESTIONS } from '@/content/questions';
import { ALL_GRAPH_TEMPLATES } from '@/content/graph-templates';
import { generateSessionPlan } from '@/lib/engine/session-generator';
import { todayIso, addDays } from '@/lib/utils/dates';

const MOCK_USER_ID = 'mock-user-001';

// Shorthand: builds an AccuracyWindow from a boolean history array
// Histories are oldest-first, newest-last (false = wrong, true = correct)
function acc(history: boolean[]) {
  return buildAccuracyWindow(history);
}

/**
 * Simulates a student who has been studying for ~2 weeks:
 * - Week 1 concepts: seen multiple times, partially proficient
 * - Supply & demand: seen but has graph weakness on demand
 * - Elasticity: just starting — exposed but low confidence
 * - Surplus concepts: unseen
 */
function buildMockMasteryStates(): MasteryState[] {
  const now = new Date().toISOString();
  const today = todayIso();

  return ALL_SEED_CONCEPTS.map((concept): MasteryState => {
    const id = concept.id;

    const base: MasteryState = {
      userId: MOCK_USER_ID,
      conceptId: id,
      level: 0,
      easeFactor: 2.5,
      intervalDays: 1,
      nextReviewDate: today,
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
      prerequisitesMet: concept.prerequisiteIds.length === 0,
      updatedAt: now,
    };

    // ---- Week 1: Scarcity — Proficient, reviewed 5 days ago ----
    // Errors are older (position 1 and 3), recent attempts all correct — improving trend
    if (id === CONCEPT_IDS.SCARCITY) {
      return {
        ...base,
        level: 3,
        easeFactor: 2.7,
        intervalDays: 10,
        nextReviewDate: addDays(today, 5),
        accuracy: {
          recall:      acc([true, false, true, true, true, true, true]),  // 6/7 weighted ~90%
          application: acc([true, false, true, true, true, true]),        // 5/6 weighted ~88%
          graph:       emptyAccuracyWindow(),
        },
        averageTimeSeconds: 18,
        confidenceScore: 4.1,
        lastConfidence: 4,
        streakCount: 5,
        lapseCount: 0,
        consecutiveCorrect: 5,
        totalAttempts: 13,
        lastAttemptDate: addDays(today, -5),
        firstAttemptDate: addDays(today, -14),
        weightedMasteryScore: 83,
        prerequisitesMet: true,
        updatedAt: now,
      };
    }

    // ---- Opportunity Cost — Developing (false confidence: good recall, weak application) ----
    // Recall window: 5/6 (83%) — mostly correct; recent all true
    // Application window: 2/5 (40%) — recent attempts failing → false confidence pattern
    if (id === CONCEPT_IDS.OPPORTUNITY_COST) {
      return {
        ...base,
        level: 2,
        easeFactor: 2.3,
        intervalDays: 3,
        nextReviewDate: today, // Due today
        accuracy: {
          recall:      acc([true, false, true, true, true, true]),    // 5/6 ≈ 83%
          application: acc([true, false, false, true, false]),         // 2/5 = 40%; recent failures
          graph:       emptyAccuracyWindow(),
        },
        averageTimeSeconds: 32,
        confidenceScore: 3.2,
        lastConfidence: 3,
        streakCount: 2,
        lapseCount: 1,
        consecutiveCorrect: 2,
        totalAttempts: 11,
        lastAttemptDate: addDays(today, -3),
        firstAttemptDate: addDays(today, -12),
        weightedMasteryScore: 54,
        falseConfidenceFlag: true,
        prerequisitesMet: true,
        updatedAt: now,
      };
    }

    // ---- Absolute Advantage — Exposed, confused with Comparative Advantage ----
    // discrimination history: 3 attempts at the AA/CA pair — 1 correct → urgency 'high'
    if (id === CONCEPT_IDS.ABSOLUTE_ADVANTAGE) {
      return {
        ...base,
        level: 1,
        easeFactor: 2.1,
        intervalDays: 1,
        nextReviewDate: today,
        accuracy: {
          recall:      acc([false, true, false, true]),        // 2/4 = 50%
          application: acc([false, false, true, false]),        // 1/4 = 25%
          graph:       emptyAccuracyWindow(),
        },
        averageTimeSeconds: 45,
        confidenceScore: 2.1,
        lastConfidence: 2,
        streakCount: 1,
        lapseCount: 2,
        consecutiveCorrect: 1,
        totalAttempts: 8,
        lastAttemptDate: addDays(today, -1),
        firstAttemptDate: addDays(today, -7),
        weightedMasteryScore: 33,
        discriminationHistory: {
          // 33% discrimination accuracy → 'high' urgency → inject at positions [1, 4]
          'absolute-advantage:comparative-advantage': [false, false, true],
        },
        prerequisitesMet: true,
        updatedAt: now,
      };
    }

    // ---- Comparative Advantage — just seen, poor accuracy ----
    if (id === CONCEPT_IDS.COMPARATIVE_ADVANTAGE) {
      return {
        ...base,
        level: 1,
        easeFactor: 2.2,
        intervalDays: 1,
        nextReviewDate: today,
        accuracy: {
          recall:      acc([false, false, true]),    // 1/3 = 33%
          application: acc([false, false, false]),    // 0/3 = 0%
          graph:       emptyAccuracyWindow(),
        },
        averageTimeSeconds: 60,
        confidenceScore: 1.8,
        lastConfidence: 2,
        streakCount: 0,
        lapseCount: 1,
        consecutiveCorrect: 0,
        totalAttempts: 6,
        lastAttemptDate: addDays(today, -1),
        firstAttemptDate: addDays(today, -6),
        weightedMasteryScore: 21,
        discriminationHistory: {
          'absolute-advantage:comparative-advantage': [false, false, true],
        },
        prerequisitesMet: true,
        updatedAt: now,
      };
    }

    // ---- Demand — graph weakness (knows theory, can't draw diagrams) ----
    // Recall and application are reasonable, graph is 25% — well below 50% threshold
    if (id === CONCEPT_IDS.DEMAND) {
      return {
        ...base,
        level: 2,
        easeFactor: 2.4,
        intervalDays: 2,
        nextReviewDate: addDays(today, 1),
        accuracy: {
          recall:      acc([false, true, true, true, true]),           // 4/5 = 80%
          application: acc([true, false, true, false, true]),          // 3/5 = 60%
          graph:       acc([false, false, true, false]),               // 1/4 = 25% — graph weak
        },
        averageTimeSeconds: 40,
        confidenceScore: 2.8,
        lastConfidence: 3,
        streakCount: 3,
        lapseCount: 0,
        consecutiveCorrect: 3,
        totalAttempts: 14,
        lastAttemptDate: addDays(today, -2),
        firstAttemptDate: addDays(today, -9),
        weightedMasteryScore: 52,
        graphWeaknessFlag: true, // graphAcc 25% < graphForProficient(0.70) - 0.20 = 0.50
        prerequisitesMet: true,
        updatedAt: now,
      };
    }

    // ---- Gains from Trade, Supply — unseen but prereqs met ----
    if (id === CONCEPT_IDS.GAINS_FROM_TRADE || id === CONCEPT_IDS.SUPPLY) {
      return { ...base, prerequisitesMet: true };
    }

    // ---- All other concepts (market eq, elasticity, surplus) — unseen ----
    return base;
  });
}

function buildMockReviewQueue(): ReviewQueueItem[] {
  const today = todayIso();
  const now = new Date().toISOString();

  return [
    {
      id: 'rq-oc',
      userId: MOCK_USER_ID,
      conceptId: CONCEPT_IDS.OPPORTUNITY_COST,
      dueDate: today,
      priority: 9.5,
      reason: 'false-confidence',
      createdAt: now,
    },
    {
      id: 'rq-abs',
      userId: MOCK_USER_ID,
      conceptId: CONCEPT_IDS.ABSOLUTE_ADVANTAGE,
      dueDate: today,
      priority: 7.0,
      reason: 'srs-due',
      createdAt: now,
    },
    {
      id: 'rq-ca',
      userId: MOCK_USER_ID,
      conceptId: CONCEPT_IDS.COMPARATIVE_ADVANTAGE,
      dueDate: today,
      priority: 7.5,
      reason: 'interference-risk',
      createdAt: now,
    },
    {
      id: 'rq-demand',
      userId: MOCK_USER_ID,
      conceptId: CONCEPT_IDS.DEMAND,
      dueDate: today,
      priority: 8.0,
      reason: 'graph-weakness',
      createdAt: now,
    },
  ];
}

/**
 * Generate a demo session plan using mock data.
 * Call this during development to preview the session without a DB.
 */
export function generateMockSessionPlan(goalMinutes = 45) {
  const masteryStates = buildMockMasteryStates();
  const reviewQueue = buildMockReviewQueue();

  return generateSessionPlan({
    userId: MOCK_USER_ID,
    date: todayIso(),
    masteryStates,
    reviewQueue,
    allConcepts: ALL_SEED_CONCEPTS,
    allQuestions: ALL_SEED_QUESTIONS,
    graphTemplates: ALL_GRAPH_TEMPLATES,
    userSettings: {
      dailyGoalMinutes: goalMinutes,
      examDate: '2026-06-05',
    },
  });
}
