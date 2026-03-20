// ============================================================
// Daily Session Generator — Core Learning Engine
// Builds a 5-phase SessionPlan from multi-dimensional mastery state.
// Pure function: no DB calls, no side effects.
// ============================================================

import type {
  Concept,
  Question,
  MasteryState,
  ReviewQueueItem,
  EconTopic,
  QuestionSkillType,
} from '@/types/domain';
import type {
  SessionPlan,
  PhaseBlock,
  WarmupConfig,
  NewConceptConfig,
  GraphTrainingConfig,
  InterleavedConfig,
  ReflectionConfig,
  GraphTask,
} from '@/types/session';
import type { GraphTemplate } from '@/types/graph';
import { daysBetween, todayIso } from '@/lib/utils/dates';
import { buildInterleavedSequence } from './interleaving';
import { findTeachableLeaf } from './prerequisite-checker';
import { computeMasterySignal, primaryWeaknessReason } from './mastery-calculator';

// ---- Input ----
export interface GeneratorInput {
  userId: string;
  date: string;
  masteryStates: MasteryState[];
  reviewQueue: ReviewQueueItem[];
  allConcepts: Concept[];
  allQuestions: Question[];
  graphTemplates: GraphTemplate[];
  userSettings: {
    dailyGoalMinutes: number;
    examDate?: string;
  };
}

// ---- Output ----
export interface GeneratorResult {
  plan: SessionPlan;
  warnings: string[];
}

export function generateSessionPlan(input: GeneratorInput): GeneratorResult {
  const warnings: string[] = [];
  const { userId, date, masteryStates, reviewQueue, allConcepts, allQuestions, graphTemplates, userSettings } = input;

  const today = date || todayIso();
  const goalMinutes = userSettings.dailyGoalMinutes;
  const masteryMap = new Map(masteryStates.map((s) => [s.conceptId, s]));
  const conceptMap = new Map(allConcepts.map((c) => [c.id, c]));
  const usedQuestionIds = new Set<string>();
  const phases: PhaseBlock[] = [];

  // ================================================================
  // PHASE 1 — Retrieval Warm-up (5 min)
  // Prioritises concepts where:
  //   - Application/graph accuracy lags recall (false confidence)
  //   - Recently lapsed
  //   - High interference that needs frequent contrast
  // ================================================================
  const warmup = buildWarmupPhase(masteryStates, allConcepts, allQuestions, conceptMap, usedQuestionIds, goalMinutes);
  phases.push(warmup);

  // ================================================================
  // PHASE 2 — New Concept or Prerequisite Remediation (10–15 min)
  // ================================================================
  const newConceptTarget = selectNewConceptTarget(
    reviewQueue, masteryStates, allConcepts, conceptMap, masteryMap, warnings
  );

  let newConceptId: string | null = null;
  if (newConceptTarget) {
    newConceptId = newConceptTarget.id;
    const newConceptPhase = buildNewConceptPhase(
      newConceptTarget, masteryMap, conceptMap, allQuestions, usedQuestionIds
    );
    phases.push(newConceptPhase);
  }

  // ================================================================
  // PHASE 3 — Graph / Model Training (10 min)
  // Triggered by:
  //   - New concept has graphDetails.required = true
  //   - Any mastery state has graphWeaknessFlag = true
  //   - High-priority graph concept in review queue
  // ================================================================
  if (goalMinutes >= 30) {
    const graphTarget = selectGraphTarget(newConceptId, reviewQueue, masteryStates, conceptMap);
    if (graphTarget) {
      const template = graphTemplates.find((t) => t.conceptIds.includes(graphTarget.id));
      if (template) {
        const graphPhase = buildGraphPhase(graphTarget, template, masteryMap, allQuestions, usedQuestionIds);
        phases.push(graphPhase);
      }
    }
  }

  // ================================================================
  // PHASE 4 — Interleaved Questions (10 min)
  // Uses curriculum-declared interleavingPairs to force discrimination
  // between high-interference concepts in the same sitting.
  // ================================================================
  const interleavedPhase = buildInterleavedPhase(
    masteryStates, allConcepts, allQuestions, conceptMap, usedQuestionIds, goalMinutes
  );
  phases.push(interleavedPhase);

  // ================================================================
  // PHASE 5 — Reflection + Scheduling (3–5 min)
  // Prompts target the specific weakness dimension (recall/application/graph),
  // not just generic "what did you find hard?".
  // ================================================================
  const reflectionPhase = buildReflectionPhase(
    newConceptId, conceptMap, masteryStates, masteryMap, reviewQueue, allConcepts
  );
  phases.push(reflectionPhase);

  const estimatedMinutes = phases.reduce((s, p) => s + p.estimatedMinutes, 0);

  const plan: SessionPlan = {
    id: `session-${userId}-${today}`,
    userId,
    date: today,
    estimatedMinutes,
    phases,
    generatedAt: new Date().toISOString(),
  };

  return { plan, warnings };
}

// ================================================================
// Phase Builders
// ================================================================

function buildWarmupPhase(
  masteryStates: MasteryState[],
  allConcepts: Concept[],
  allQuestions: Question[],
  conceptMap: Map<string, Concept>,
  usedIds: Set<string>,
  goalMinutes: number
): PhaseBlock {
  const today = todayIso();

  // Score each seen concept for warmup priority
  const scored = masteryStates
    .filter((s) => s.level >= 1 && s.lastAttemptDate !== null)
    .map((s) => {
      const concept = conceptMap.get(s.conceptId);
      if (!concept) return null;

      let score = 0;
      // Recency decay: the older the last attempt, the higher the urgency
      const daysSince = daysBetween(s.lastAttemptDate!, today);
      score += daysSince * 1.2;

      // False confidence — prioritise: high recall, low application
      if (s.falseConfidenceFlag) score += 8;

      // Graph weakness
      if (s.graphWeaknessFlag) score += 6;

      // High interference — needs frequent contrast practice
      if (concept.interferenceLevel === 'high') score += 3;

      // Recent lapse
      if (s.lapseCount > 0 && daysSince <= 7) score += 5;

      // Don't surface very-recently-reviewed concepts (< 2 days)
      if (daysSince < 2) score = 0;

      return { state: s, concept, score };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null && x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, goalMinutes >= 45 ? 6 : 4);

  const conceptIds = scored.map((x) => x.state.conceptId);
  const questionIds: string[] = [];

  for (const { state, concept } of scored) {
    // Target the weakest skill dimension for this concept
    const weakestSkill = getWeakestSkill(state, concept.graphDetails.required);
    const q = allQuestions.find(
      (q) =>
        q.conceptId === concept.id &&
        !usedIds.has(q.id) &&
        q.skillType === weakestSkill &&
        q.difficulty <= 3
    ) ?? allQuestions.find(
      (q) => q.conceptId === concept.id && !usedIds.has(q.id) && q.difficulty <= 3
    );

    if (q) {
      questionIds.push(q.id);
      usedIds.add(q.id);
    }
  }

  const config: WarmupConfig = {
    type: 'warmup',
    retrievalCueCount: questionIds.length,
    sourceWeeks: [...new Set(scored.map((x) => x.concept.week))],
  };

  return {
    phase: 'warmup',
    estimatedMinutes: 5,
    conceptIds,
    questionIds,
    config,
  };
}

function selectNewConceptTarget(
  reviewQueue: ReviewQueueItem[],
  masteryStates: MasteryState[],
  allConcepts: Concept[],
  conceptMap: Map<string, Concept>,
  masteryMap: Map<string, MasteryState>,
  warnings: string[]
): Concept | null {
  // Priority 1: an explicit prereq-gap in the review queue
  const prereqGap = reviewQueue.find((r) => r.reason === 'prereq-gap');
  if (prereqGap) {
    return conceptMap.get(prereqGap.conceptId) ?? null;
  }

  // Priority 2: graph-weakness on an already-exposed concept — treat as "new concept" revision
  const graphWeak = masteryStates
    .filter((s) => s.graphWeaknessFlag && s.level >= 1)
    .map((s) => conceptMap.get(s.conceptId))
    .filter((c): c is Concept => c !== undefined)
    .sort((a, b) => b.spacedRepetitionPriority - a.spacedRepetitionPriority)[0];
  if (graphWeak) return graphWeak;

  // Priority 3: lowest-week unseen concept where prereqs are met
  const unseenReady = masteryStates
    .filter((s) => s.level === 0 && s.prerequisitesMet)
    .map((s) => conceptMap.get(s.conceptId))
    .filter((c): c is Concept => c !== undefined)
    .sort((a, b) => a.week - b.week || a.difficulty - b.difficulty);

  if (unseenReady.length > 0) {
    return findTeachableLeaf(unseenReady[0], masteryMap, conceptMap);
  }

  warnings.push('No unseen concepts with met prerequisites — session is review-only.');
  return null;
}

function buildNewConceptPhase(
  concept: Concept,
  masteryMap: Map<string, MasteryState>,
  conceptMap: Map<string, Concept>,
  allQuestions: Question[],
  usedIds: Set<string>
): PhaseBlock {
  const prereqReviewIds = concept.prerequisiteIds.filter((pid) => {
    const s = masteryMap.get(pid);
    return s && s.level >= 1;
  });

  // Question progression: recall → application → (graph if available)
  const questionIds: string[] = [];
  const skillOrder: QuestionSkillType[] = ['recall', 'application', 'graph'];

  for (const skill of skillOrder) {
    for (const diff of [1, 2, 3, 4, 5] as const) {
      if (questionIds.length >= 3) break;
      const q = allQuestions.find(
        (q) =>
          q.conceptId === concept.id &&
          q.skillType === skill &&
          q.difficulty === diff &&
          !usedIds.has(q.id)
      );
      if (q) {
        questionIds.push(q.id);
        usedIds.add(q.id);
        break;
      }
    }
    if (questionIds.length >= 3) break;
  }

  const config: NewConceptConfig = {
    type: 'new-concept',
    conceptId: concept.id,
    prerequisiteReviewIds: prereqReviewIds,
  };

  return {
    phase: 'new-concept',
    estimatedMinutes: 12,
    conceptIds: [concept.id, ...prereqReviewIds],
    questionIds,
    config,
  };
}

function selectGraphTarget(
  newConceptId: string | null,
  reviewQueue: ReviewQueueItem[],
  masteryStates: MasteryState[],
  conceptMap: Map<string, Concept>
): Concept | null {
  // 1. New concept if it requires a graph
  if (newConceptId) {
    const c = conceptMap.get(newConceptId);
    if (c?.graphDetails.required) return c;
  }

  // 2. Any mastery state with graphWeaknessFlag
  const weakest = masteryStates
    .filter((s) => s.graphWeaknessFlag)
    .map((s) => conceptMap.get(s.conceptId))
    .filter((c): c is Concept => c !== undefined)
    .sort((a, b) => b.spacedRepetitionPriority - a.spacedRepetitionPriority)[0];
  if (weakest) return weakest;

  // 3. Graph-required concept from review queue
  for (const item of reviewQueue) {
    const c = conceptMap.get(item.conceptId);
    if (c?.graphDetails.required) return c;
  }

  return null;
}

function buildGraphPhase(
  concept: Concept,
  template: GraphTemplate,
  masteryMap: Map<string, MasteryState>,
  allQuestions: Question[],
  usedIds: Set<string>
): PhaseBlock {
  // Map concept graph skills → session task types in identification → manipulation → derivation order
  const skillToTask: Partial<Record<string, GraphTask>> = {
    'identify-equilibrium': 'identify-equilibrium',
    'shift-curve':          'shift-demand',
    'shade-area':           'mark-surplus-areas',
    'label-points':         'mark-surplus-areas',
    'classify-elasticity':  'classify-elasticity',
    'calculate-from-graph': 'identify-cs',
  };

  const tasks: GraphTask[] = concept.graphDetails.skillsRequired
    .map((s) => skillToTask[s])
    .filter((t): t is GraphTask => t !== undefined)
    .slice(0, 3);

  // If concept has a graph weakness, prioritise graph questions of the hard variety
  const state = masteryMap.get(concept.id);
  const preferHard = state?.graphWeaknessFlag ?? false;

  const graphQs = allQuestions
    .filter((q) => q.graphTemplateId === template.id && !usedIds.has(q.id))
    .sort((a, b) => preferHard ? b.difficulty - a.difficulty : a.difficulty - b.difficulty)
    .slice(0, 2);

  graphQs.forEach((q) => usedIds.add(q.id));

  const config: GraphTrainingConfig = {
    type: 'graph-training',
    templateId: template.id,
    conceptId: concept.id,
    tasks: tasks.length > 0 ? tasks : ['identify-equilibrium'],
  };

  return {
    phase: 'graph-training',
    estimatedMinutes: 10,
    conceptIds: [concept.id],
    questionIds: graphQs.map((q) => q.id),
    graphTemplateIds: [template.id],
    config,
  };
}

function buildInterleavedPhase(
  masteryStates: MasteryState[],
  allConcepts: Concept[],
  allQuestions: Question[],
  conceptMap: Map<string, Concept>,
  usedIds: Set<string>,
  goalMinutes: number
): PhaseBlock {
  const masteryMap = new Map(masteryStates.map((s) => [s.conceptId, s]));
  const eligibleConceptIds = new Set(
    masteryStates.filter((s) => s.level >= 1).map((s) => s.conceptId)
  );

  const candidates = allQuestions
    .filter((q) => !usedIds.has(q.id) && eligibleConceptIds.has(q.conceptId))
    .map((q) => ({ question: q, concept: conceptMap.get(q.conceptId)! }))
    .filter((c) => c.concept !== undefined);

  const targetCount = goalMinutes >= 45 ? 10 : goalMinutes >= 30 ? 8 : 4;

  const selected = buildInterleavedSequence(candidates, {
    questionCount: targetCount,
    maxConsecutiveSameTopic: 2,
    enforceInterferencePairs: true,
    masteryMap, // Enables adaptive pairing based on discrimination history
  });

  selected.forEach((q) => usedIds.add(q.id));

  const topicMix: EconTopic[] = [
    ...new Set(selected.map((q) => conceptMap.get(q.conceptId)?.topic).filter((t): t is EconTopic => !!t)),
  ];

  const config: InterleavedConfig = {
    type: 'interleaved',
    topicMix,
    questionCount: selected.length,
    difficultyProgression: 'ascending',
  };

  return {
    phase: 'interleaved',
    estimatedMinutes: Math.round(goalMinutes * 0.22),
    conceptIds: [...new Set(selected.map((q) => q.conceptId))],
    questionIds: selected.map((q) => q.id),
    config,
  };
}

function buildReflectionPhase(
  newConceptId: string | null,
  conceptMap: Map<string, Concept>,
  masteryStates: MasteryState[],
  masteryMap: Map<string, MasteryState>,
  reviewQueue: ReviewQueueItem[],
  allConcepts: Concept[]
): PhaseBlock {
  const concept = newConceptId ? conceptMap.get(newConceptId) : null;
  const state = concept ? masteryMap.get(concept.id) : null;

  const prompts: string[] = [];

  if (concept && state) {
    const signal = computeMasterySignal(state, concept);
    const weakness = primaryWeaknessReason(signal);

    // Prompt 1: core insight (always)
    prompts.push(`In your own words, what is the key idea behind "${concept.name}"?`);

    // Prompt 2: target the specific weak dimension
    if (signal.flags.falseConfidence) {
      prompts.push(
        `You can define "${concept.name}" but your problem-solving accuracy is low. ` +
        `Describe a real-world scenario and walk through how to apply this concept step by step.`
      );
    } else if (signal.flags.graphWeakness && concept.graphDetails.required) {
      prompts.push(
        `Without looking at notes, describe what the ${concept.graphDetails.templateSlugs[0] ?? 'relevant'} diagram shows ` +
        `for "${concept.name}" and label all key areas.`
      );
    } else if (concept.commonConfusions.length > 0) {
      const confusion = concept.commonConfusions[0];
      prompts.push(
        `What is the exact distinction between "${concept.name}" and the concept it is most often confused with? ` +
        `(Hint: ${confusion.distinguisher})`
      );
    }

    // Prompt 3: interleaving discriminator from interleavingPairs
    if (concept.interleavingPairs.length > 0) {
      const pair = concept.interleavingPairs[0];
      const pairConcept = conceptMap.get(pair.pairConceptId);
      if (pairConcept) {
        prompts.push(pair.discriminatorPrompt);
      }
    }
  } else {
    prompts.push('What was the most challenging question today and why?');
    prompts.push('Which concept still feels uncertain? What one thing would most clarify it?');
  }

  const scheduledConceptIds = reviewQueue
    .sort((a, b) => b.priority - a.priority)
    .slice(0, 3)
    .map((r) => r.conceptId);

  const config: ReflectionConfig = {
    type: 'reflection',
    selfRatingPrompts: prompts.slice(0, 3),
    scheduledConceptIds,
  };

  return {
    phase: 'reflection',
    estimatedMinutes: 4,
    conceptIds: concept ? [concept.id] : [],
    questionIds: [],
    config,
  };
}

// ---- Helpers ----

function getWeakestSkill(
  state: MasteryState,
  graphRequired: boolean
): QuestionSkillType {
  // Use recency-weighted accuracy from sliding windows
  const dims: Array<{ skill: QuestionSkillType; acc: number; total: number }> = [
    { skill: 'recall',      acc: state.accuracy.recall.weightedAccuracy,      total: state.accuracy.recall.total },
    { skill: 'application', acc: state.accuracy.application.weightedAccuracy, total: state.accuracy.application.total },
  ];

  if (graphRequired) {
    dims.push({ skill: 'graph', acc: state.accuracy.graph.weightedAccuracy, total: state.accuracy.graph.total });
  }

  // Prefer dimensions with data; among those, pick lowest weighted accuracy
  const withData = dims.filter((d) => d.total > 0);
  if (withData.length === 0) return 'recall';

  return withData.reduce((min, d) => (d.acc < min.acc ? d : min), withData[0]).skill;
}
