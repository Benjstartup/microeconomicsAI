// ============================================================
// Session Plan Types — Microeconomics Mastery
// Defines the 5-phase daily session structure and all configs.
// ============================================================

import type { EconTopic, Attempt, SessionPhase } from './domain';

export type { SessionPhase };

// ---- Graph Tasks (used in Graph Training phase) ----
export type GraphTask =
  | 'identify-equilibrium'
  | 'shift-supply'
  | 'shift-demand'
  | 'mark-surplus-areas'
  | 'classify-elasticity'
  | 'identify-cs'
  | 'identify-ps'
  | 'identify-dwl';

// ---- Phase Configuration (discriminated union) ----
export interface WarmupConfig {
  type: 'warmup';
  retrievalCueCount: number;
  sourceWeeks: number[];       // Which semester weeks to draw from
}

export interface NewConceptConfig {
  type: 'new-concept';
  conceptId: string;
  prerequisiteReviewIds: string[]; // Shown as brief recap before new concept
}

export interface GraphTrainingConfig {
  type: 'graph-training';
  templateId: string;
  conceptId: string;
  tasks: GraphTask[];
}

export interface InterleavedConfig {
  type: 'interleaved';
  topicMix: EconTopic[];
  questionCount: number;
  difficultyProgression: 'flat' | 'ascending' | 'descending';
}

export interface ReflectionConfig {
  type: 'reflection';
  selfRatingPrompts: string[];
  scheduledConceptIds: string[]; // Preview of next session concepts
}

export type PhaseConfig =
  | WarmupConfig
  | NewConceptConfig
  | GraphTrainingConfig
  | InterleavedConfig
  | ReflectionConfig;

// ---- Phase Block ----
export interface PhaseBlock {
  phase: SessionPhase;
  estimatedMinutes: number;
  conceptIds: string[];
  questionIds: string[];
  graphTemplateIds?: string[];
  config: PhaseConfig;
}

// ---- Session Plan (the blueprint, generated before session starts) ----
export interface SessionPlan {
  id: string;
  userId: string;
  date: string;               // ISO date (YYYY-MM-DD)
  estimatedMinutes: number;
  phases: PhaseBlock[];
  generatedAt: string;        // ISO timestamp
}

// ---- Phase Result (runtime, persisted on phase completion) ----
export interface PhaseResult {
  phase: SessionPhase;
  completedAt: string;
  attempts: Attempt[];
  selfRating?: 1 | 2 | 3 | 4 | 5; // Reflection phase only
}

// ---- Session Run (the live execution of a plan) ----
export interface SessionRun {
  planId: string;
  userId: string;
  startedAt: string;
  completedAt?: string;
  currentPhaseIndex: number;
  phaseResults: PhaseResult[];
  totalCorrect: number;
  totalAttempts: number;
}

// ---- Generator Input/Output ----
export interface SessionGeneratorInput {
  userId: string;
  date: string;
  dailyGoalMinutes: number;
  examDateIso?: string;
}

export interface SessionGeneratorOutput {
  plan: SessionPlan;
  warnings: string[]; // e.g. "No unseen concepts remain — using review only"
}
