// ============================================================
// API Request / Response Types — Microeconomics Mastery
// Shapes for all /api/* route handlers.
// ============================================================

import type { SessionPlan, SessionRun } from './session';
import type { MasteryState, Attempt, ReviewQueueItem, ExamRun, ExamConfig } from './domain';

// ---- Session ----
export interface GenerateSessionRequest {
  date?: string; // ISO date; defaults to today
}

export interface GenerateSessionResponse {
  plan: SessionPlan;
  warnings: string[];
}

export interface CompleteSessionRequest {
  planId: string;
  run: SessionRun;
}

export interface CompleteSessionResponse {
  updatedMasteryStates: MasteryState[];
  nextReviewQueue: ReviewQueueItem[];
}

// ---- Attempt ----
export interface RecordAttemptRequest {
  questionId: string;
  conceptId: string;
  sessionId?: string;
  phase: Attempt['phase'];
  responsePayload: unknown;
  timeSpentSeconds: number;
}

export interface RecordAttemptResponse {
  attempt: Attempt;
  isCorrect: boolean;
  partialScore?: number;
  updatedMastery: MasteryState;
}

// ---- Mastery ----
export interface MasteryQueryResponse {
  states: MasteryState[];
  overallLevel: number; // Average mastery across all concepts 0–4
}

// ---- Review Queue ----
export interface ReviewQueueResponse {
  items: ReviewQueueItem[];
  totalDue: number;
  urgentCount: number; // Priority > 5
}

// ---- Exam ----
export interface GenerateExamRequest {
  config: ExamConfig;
}

export interface GenerateExamResponse {
  run: ExamRun;
}

export interface SubmitExamRequest {
  runId: string;
  answers: Record<string, unknown>; // questionId → response
}

export interface SubmitExamResponse {
  score: number;
  maxScore: number;
  percentage: number;
  run: ExamRun;
}

// ---- Generic API Error ----
export interface ApiError {
  error: string;
  code?: string;
  details?: unknown;
}
