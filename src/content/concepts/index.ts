// ============================================================
// Concept Seed Data — Weeks 1 & 2
// ECON10004 Introductory Microeconomics, University of Melbourne
//
// Each concept now carries:
//   - examSectionRelevance   (where it appears in assessment)
//   - graphDetails           (replaces old boolean graphRequired)
//   - retrievalPromptTypes   (ordered by importance)
//   - formulaRequirements    (recall vs recognition)
//   - interleavingPairs      (curriculum-declared interference pairs)
//   - masteryThresholds      (concept-specific advancement gates)
// ============================================================

import type { Concept, MasteryThresholds, ExamSectionRelevance } from '@/types/domain';

export const CONCEPT_IDS = {
  SCARCITY: 'concept-scarcity',
  OPPORTUNITY_COST: 'concept-opportunity-cost',
  ABSOLUTE_ADVANTAGE: 'concept-absolute-advantage',
  COMPARATIVE_ADVANTAGE: 'concept-comparative-advantage',
  GAINS_FROM_TRADE: 'concept-gains-from-trade',
  DEMAND: 'concept-demand',
  SUPPLY: 'concept-supply',
  MARKET_EQUILIBRIUM: 'concept-market-equilibrium',
  ELASTICITY_PRICE_DEMAND: 'concept-elasticity-price-demand',
  ELASTICITY_PRICE_SUPPLY: 'concept-elasticity-price-supply',
  CONSUMER_SURPLUS: 'concept-consumer-surplus',
  PRODUCER_SURPLUS: 'concept-producer-surplus',
  TOTAL_SURPLUS: 'concept-total-surplus',
} as const;

// ---- Default thresholds (relaxed — for foundational/descriptive concepts) ----
const RELAXED_THRESHOLDS: MasteryThresholds = {
  recallForProficient: 0.70,
  applicationForProficient: 0.60,
  graphForProficient: 0.65,
  minAttemptsForProficient: 4,
  minDaysBeforeMastered: 3,
  requiresCrossTypeSuccess: false,
  minStreakForMastered: 4,
};

// ---- Standard thresholds (most concepts) ----
const STANDARD_THRESHOLDS: MasteryThresholds = {
  recallForProficient: 0.80,
  applicationForProficient: 0.70,
  graphForProficient: 0.70,
  minAttemptsForProficient: 6,
  minDaysBeforeMastered: 5,
  requiresCrossTypeSuccess: true,
  minStreakForMastered: 5,
};

// ---- Strict thresholds (critical exam concepts with high interference) ----
const STRICT_THRESHOLDS: MasteryThresholds = {
  recallForProficient: 0.85,
  applicationForProficient: 0.75,
  graphForProficient: 0.75,
  minAttemptsForProficient: 8,
  minDaysBeforeMastered: 7,
  requiresCrossTypeSuccess: true,
  minStreakForMastered: 6,
};

// ---- Never-graph exam section ----
const NO_GRAPH_EXAM: ExamSectionRelevance = {
  mcq: 'frequent',
  shortAnswer: 'occasional',
  graphQuestion: 'never',
  extendedResponse: 'never',
};

// ============================================================
// WEEK 1 — Principles of Economics
// ============================================================

const scarcity: Concept = {
  id: CONCEPT_IDS.SCARCITY,
  slug: 'scarcity',
  name: 'Scarcity & the Economic Problem',
  topic: 'principles',
  subtopic: 'Foundations',
  week: 1,
  sourceText: 'Gans et al., Ch. 1 — Ten Principles of Economics',
  difficulty: 1,
  interferenceLevel: 'low',
  assessmentRelevance: 'medium',
  spacedRepetitionPriority: 4,

  examSectionRelevance: {
    mcq: 'occasional',
    shortAnswer: 'occasional',
    graphQuestion: 'never',
    extendedResponse: 'never',
  },

  graphDetails: {
    required: false,
    templateSlugs: [],
    skillsRequired: [],
    commonDiagramErrors: [],
  },

  retrievalPromptTypes: ['define', 'explain', 'apply-scenario'],

  formulaRequirements: [],

  prerequisiteIds: [],

  commonConfusions: [],

  interleavingPairs: [
    {
      pairConceptId: CONCEPT_IDS.OPPORTUNITY_COST,
      reason: 'Scarcity motivates opportunity cost — students need to link these cleanly',
      discriminatorPrompt: 'Scarcity describes a condition; opportunity cost describes a measurement. Can you define each without using the other?',
    },
  ],

  masteryThresholds: RELAXED_THRESHOLDS,

  summary:
    'Scarcity means society has limited resources but unlimited wants, forcing trade-offs. Economics studies how individuals and societies manage these trade-offs. Every decision involves an opportunity cost.',
};

const opportunityCost: Concept = {
  id: CONCEPT_IDS.OPPORTUNITY_COST,
  slug: 'opportunity-cost',
  name: 'Opportunity Cost',
  topic: 'principles',
  subtopic: 'Decision Making',
  week: 1,
  sourceText: 'Gans et al., Ch. 1 — Ten Principles of Economics',
  difficulty: 2,
  interferenceLevel: 'medium',
  assessmentRelevance: 'critical',
  spacedRepetitionPriority: 9,

  examSectionRelevance: {
    mcq: 'frequent',
    shortAnswer: 'frequent',
    graphQuestion: 'never',
    extendedResponse: 'occasional',
  },

  graphDetails: {
    required: false,
    templateSlugs: [],
    skillsRequired: [],
    commonDiagramErrors: [],
  },

  retrievalPromptTypes: ['define', 'calculate', 'apply-scenario', 'identify-error'],

  formulaRequirements: [
    {
      formula: '\\text{OC of X} = \\text{value of best alternative foregone}',
      mustRecall: true,
      context: 'Whenever asked to compute or compare opportunity costs between producers',
    },
  ],

  prerequisiteIds: [CONCEPT_IDS.SCARCITY],

  commonConfusions: [
    {
      confusedWithConceptId: CONCEPT_IDS.ABSOLUTE_ADVANTAGE,
      description: 'Students confuse "cost in resources" with "opportunity cost (what is given up)"',
      distinguisher: 'Opportunity cost = the value of the best alternative foregone, not the explicit dollar or resource cost',
    },
  ],

  interleavingPairs: [
    {
      pairConceptId: CONCEPT_IDS.COMPARATIVE_ADVANTAGE,
      reason: 'Comparative advantage is literally defined using opportunity cost — pairing forces students to use OC to compute CA, not just state it',
      discriminatorPrompt: 'Given a production table, calculate the opportunity cost for each producer, then use those to determine comparative advantage. What are the two separate steps?',
    },
  ],

  masteryThresholds: STANDARD_THRESHOLDS,

  summary:
    'The opportunity cost of any action is the value of the next-best alternative you give up. It includes both explicit (out-of-pocket) and implicit (foregone) costs. This is the most tested concept in Week 1.',
};

// ============================================================
// WEEK 2 — Trade & Comparative Advantage
// ============================================================

const absoluteAdvantage: Concept = {
  id: CONCEPT_IDS.ABSOLUTE_ADVANTAGE,
  slug: 'absolute-advantage',
  name: 'Absolute Advantage',
  topic: 'trade',
  subtopic: 'Production Possibilities',
  week: 2,
  sourceText: 'Gans et al., Ch. 3 — Interdependence and the Gains from Trade',
  difficulty: 2,
  interferenceLevel: 'high',
  assessmentRelevance: 'medium',
  spacedRepetitionPriority: 7,

  examSectionRelevance: NO_GRAPH_EXAM,

  graphDetails: {
    required: false,
    templateSlugs: [],
    skillsRequired: [],
    commonDiagramErrors: [],
  },

  retrievalPromptTypes: ['define', 'compare-contrast', 'identify-error'],

  formulaRequirements: [
    {
      formula: '\\text{Absolute Advantage: higher output per unit input (or fewer inputs per unit output)}',
      mustRecall: false, // Must recognise but concept is definitional
      context: 'Determining which producer has absolute advantage from a production table',
    },
  ],

  prerequisiteIds: [CONCEPT_IDS.OPPORTUNITY_COST],

  commonConfusions: [
    {
      confusedWithConceptId: CONCEPT_IDS.COMPARATIVE_ADVANTAGE,
      description: 'Students use absolute advantage to determine who should specialise — this is the #1 error in trade questions',
      distinguisher: 'Absolute advantage = who produces MORE per hour. Comparative advantage = who has LOWER opportunity cost. Only CA determines beneficial specialisation.',
    },
  ],

  interleavingPairs: [
    {
      pairConceptId: CONCEPT_IDS.COMPARATIVE_ADVANTAGE,
      reason: 'These concepts are the highest-interference pair in the course — must be discriminated in every session until both are proficient',
      discriminatorPrompt: 'A country produces more of every good than its neighbour. Does that mean it should not trade? Why or why not — be precise about which concept answers this question.',
    },
  ],

  masteryThresholds: {
    ...STANDARD_THRESHOLDS,
    // Absolute advantage needs to be paired with CA — lower solo threshold, but cross-type required
    minAttemptsForProficient: 5,
    requiresCrossTypeSuccess: true,
  },

  summary:
    'A producer has an absolute advantage if they can produce a good using fewer inputs than another producer. Absolute advantage does NOT determine who should specialise in trade — that is determined by comparative advantage.',
};

const comparativeAdvantage: Concept = {
  id: CONCEPT_IDS.COMPARATIVE_ADVANTAGE,
  slug: 'comparative-advantage',
  name: 'Comparative Advantage',
  topic: 'trade',
  subtopic: 'Specialisation & Trade',
  week: 2,
  sourceText: 'Gans et al., Ch. 3 — Interdependence and the Gains from Trade',
  difficulty: 3,
  interferenceLevel: 'high',
  assessmentRelevance: 'critical',
  spacedRepetitionPriority: 10,

  examSectionRelevance: {
    mcq: 'frequent',
    shortAnswer: 'frequent',
    graphQuestion: 'never',
    extendedResponse: 'occasional',
  },

  graphDetails: {
    required: false,
    templateSlugs: [],
    skillsRequired: [],
    commonDiagramErrors: [],
  },

  retrievalPromptTypes: ['define', 'calculate', 'apply-scenario', 'compare-contrast', 'identify-error'],

  formulaRequirements: [
    {
      formula: '\\text{OC}_A(X) = \\frac{\\text{units of Y foregone}}{\\text{units of X produced}}',
      mustRecall: true,
      context: 'Computing opportunity cost for each producer before determining comparative advantage',
    },
    {
      formula: '\\text{CA in X if: } \\text{OC}_A(X) < \\text{OC}_B(X)',
      mustRecall: true,
      context: 'Comparing opportunity costs to determine who has comparative advantage',
    },
  ],

  prerequisiteIds: [CONCEPT_IDS.OPPORTUNITY_COST, CONCEPT_IDS.ABSOLUTE_ADVANTAGE],

  commonConfusions: [
    {
      confusedWithConceptId: CONCEPT_IDS.ABSOLUTE_ADVANTAGE,
      description: 'Students confuse lower opportunity cost with producing more output per hour',
      distinguisher: 'CA is about relative opportunity cost. Even the least productive producer can have CA in one good.',
    },
  ],

  interleavingPairs: [
    {
      pairConceptId: CONCEPT_IDS.ABSOLUTE_ADVANTAGE,
      reason: 'The #1 interference pair in ECON10004 — must be forced into the same session repeatedly',
      discriminatorPrompt: 'Given a production table: (1) who has absolute advantage in each good? (2) who has comparative advantage in each good? Show all calculations and explain why the answers might differ.',
    },
    {
      pairConceptId: CONCEPT_IDS.GAINS_FROM_TRADE,
      reason: 'CA is the reason gains from trade exist — pairing tests whether the student can connect the principle to the outcome',
      discriminatorPrompt: 'If a country has comparative advantage in wheat, at what range of prices would it benefit from trading? Explain using opportunity cost.',
    },
  ],

  masteryThresholds: STRICT_THRESHOLDS,

  summary:
    'A producer has a comparative advantage in a good if their opportunity cost is lower than another producer\'s. Comparative advantage is the only valid basis for specialisation and trade. Even if one party is absolutely more productive at everything, both parties gain from trade when they specialise by comparative advantage.',
};

const gainsFromTrade: Concept = {
  id: CONCEPT_IDS.GAINS_FROM_TRADE,
  slug: 'gains-from-trade',
  name: 'Gains from Trade',
  topic: 'trade',
  subtopic: 'Specialisation & Trade',
  week: 2,
  sourceText: 'Gans et al., Ch. 3 — Interdependence and the Gains from Trade',
  difficulty: 2,
  interferenceLevel: 'low',
  assessmentRelevance: 'high',
  spacedRepetitionPriority: 6,

  examSectionRelevance: {
    mcq: 'occasional',
    shortAnswer: 'frequent',
    graphQuestion: 'never',
    extendedResponse: 'occasional',
  },

  graphDetails: {
    required: false,
    templateSlugs: [],
    skillsRequired: [],
    commonDiagramErrors: [],
  },

  retrievalPromptTypes: ['explain', 'apply-scenario', 'identify-error'],

  formulaRequirements: [],

  prerequisiteIds: [CONCEPT_IDS.COMPARATIVE_ADVANTAGE],

  commonConfusions: [],

  interleavingPairs: [
    {
      pairConceptId: CONCEPT_IDS.COMPARATIVE_ADVANTAGE,
      reason: 'Students must understand CA before gains from trade make sense — pairing tests the logical chain',
      discriminatorPrompt: 'Can a country gain from trade even if it is less productive than its trading partner at everything? Explain the mechanism precisely.',
    },
  ],

  masteryThresholds: RELAXED_THRESHOLDS,

  summary:
    'When each producer specialises by comparative advantage and trades, both can consume beyond their individual production possibility frontier. Trade expands consumption possibilities. The gains from trade are only realised when specialisation follows comparative advantage.',
};

// ============================================================
// WEEK 2 — Supply & Demand
// ============================================================

const demand: Concept = {
  id: CONCEPT_IDS.DEMAND,
  slug: 'demand',
  name: 'Demand',
  topic: 'supply-demand',
  subtopic: 'Market Fundamentals',
  week: 2,
  sourceText: 'Gans et al., Ch. 4 — The Market Forces of Supply and Demand',
  difficulty: 2,
  interferenceLevel: 'medium',
  assessmentRelevance: 'critical',
  spacedRepetitionPriority: 9,

  examSectionRelevance: {
    mcq: 'frequent',
    shortAnswer: 'frequent',
    graphQuestion: 'frequent',
    extendedResponse: 'occasional',
  },

  graphDetails: {
    required: true,
    templateSlugs: ['supply-demand-basic'],
    skillsRequired: ['identify-equilibrium', 'shift-curve', 'label-points'],
    commonDiagramErrors: [
      'Shifting the curve when price changes (should be movement along)',
      'Shifting demand when a supply determinant changes',
      'Drawing demand curve with positive slope',
    ],
  },

  retrievalPromptTypes: ['define', 'explain', 'apply-scenario', 'draw-graph', 'identify-error'],

  formulaRequirements: [],

  prerequisiteIds: [CONCEPT_IDS.SCARCITY, CONCEPT_IDS.OPPORTUNITY_COST],

  commonConfusions: [
    {
      confusedWithConceptId: CONCEPT_IDS.SUPPLY,
      description: 'Students mix up demand and supply shift determinants, especially when the question describes a price change',
      distinguisher: 'Price change → movement ALONG the demand curve. Non-price determinant change → SHIFT of the demand curve.',
    },
  ],

  interleavingPairs: [
    {
      pairConceptId: CONCEPT_IDS.SUPPLY,
      reason: 'Demand and supply are taught together but their shift determinants are completely different — the most common source of errors',
      discriminatorPrompt: 'A new report finds that eating Product X causes illness. What happens to (a) demand, (b) supply? Carefully state which curve shifts and why, and identify any determinant that does NOT cause a shift.',
    },
  ],

  masteryThresholds: STANDARD_THRESHOLDS,

  summary:
    'Demand describes the relationship between price and quantity demanded, holding all else constant. The demand curve slopes downward. A price change causes movement ALONG the curve; a change in any non-price determinant (income, preferences, related prices, expectations, buyers) SHIFTS the curve.',
};

const supply: Concept = {
  id: CONCEPT_IDS.SUPPLY,
  slug: 'supply',
  name: 'Supply',
  topic: 'supply-demand',
  subtopic: 'Market Fundamentals',
  week: 2,
  sourceText: 'Gans et al., Ch. 4 — The Market Forces of Supply and Demand',
  difficulty: 2,
  interferenceLevel: 'medium',
  assessmentRelevance: 'critical',
  spacedRepetitionPriority: 9,

  examSectionRelevance: {
    mcq: 'frequent',
    shortAnswer: 'frequent',
    graphQuestion: 'frequent',
    extendedResponse: 'occasional',
  },

  graphDetails: {
    required: true,
    templateSlugs: ['supply-demand-basic'],
    skillsRequired: ['identify-equilibrium', 'shift-curve', 'label-points'],
    commonDiagramErrors: [
      'Shifting the curve when own-price changes',
      'Drawing supply with a negative slope',
      'Confusing a tax (shifts supply) with a price control (moves price on the diagram)',
    ],
  },

  retrievalPromptTypes: ['define', 'explain', 'apply-scenario', 'draw-graph', 'identify-error'],

  formulaRequirements: [],

  prerequisiteIds: [CONCEPT_IDS.OPPORTUNITY_COST],

  commonConfusions: [
    {
      confusedWithConceptId: CONCEPT_IDS.DEMAND,
      description: 'Students confuse supply and demand shift determinants',
      distinguisher: 'Supply determinants: input costs, technology, sellers, taxes/subsidies, expectations. Distinct from demand determinants.',
    },
  ],

  interleavingPairs: [
    {
      pairConceptId: CONCEPT_IDS.DEMAND,
      reason: 'Supply and demand determinants are the highest-volume confusion source in market analysis questions',
      discriminatorPrompt: 'The minimum wage rises. What happens in the labour market? Identify (a) which curve shifts, (b) the direction of shift, (c) what happens to equilibrium wage and quantity of labour.',
    },
  ],

  masteryThresholds: STANDARD_THRESHOLDS,

  summary:
    'Supply describes the relationship between price and quantity supplied, ceteris paribus. The supply curve slopes upward. Price changes cause movement ALONG the curve. Determinant changes (input prices, technology, number of sellers, taxes/subsidies, expectations) SHIFT the supply curve.',
};

const marketEquilibrium: Concept = {
  id: CONCEPT_IDS.MARKET_EQUILIBRIUM,
  slug: 'market-equilibrium',
  name: 'Market Equilibrium',
  topic: 'supply-demand',
  subtopic: 'Equilibrium Analysis',
  week: 2,
  sourceText: 'Gans et al., Ch. 4 — The Market Forces of Supply and Demand',
  difficulty: 3,
  interferenceLevel: 'medium',
  assessmentRelevance: 'critical',
  spacedRepetitionPriority: 9,

  examSectionRelevance: {
    mcq: 'frequent',
    shortAnswer: 'frequent',
    graphQuestion: 'frequent',
    extendedResponse: 'frequent',
  },

  graphDetails: {
    required: true,
    templateSlugs: ['supply-demand-basic'],
    skillsRequired: ['identify-equilibrium', 'shift-curve', 'compare-scenarios'],
    commonDiagramErrors: [
      'Moving both curves independently without finding the new intersection',
      'Claiming price is ambiguous when it is determinate (or vice versa) after two simultaneous shifts',
      'Confusing a shortage with a surplus',
    ],
  },

  retrievalPromptTypes: ['explain', 'apply-scenario', 'draw-graph', 'identify-error', 'compare-contrast'],

  formulaRequirements: [
    {
      formula: 'Q_d = Q_s \\implies \\text{Market clears}',
      mustRecall: true,
      context: 'Stating the equilibrium condition before analysing what happens when it is disturbed',
    },
  ],

  prerequisiteIds: [CONCEPT_IDS.DEMAND, CONCEPT_IDS.SUPPLY],

  commonConfusions: [
    {
      confusedWithConceptId: CONCEPT_IDS.CONSUMER_SURPLUS,
      description: 'Students conflate "market clears" with "welfare is maximised" — valid only under specific conditions',
      distinguisher: 'Equilibrium = Qd = Qs. Efficiency = total surplus maximised. These coincide in competitive markets without externalities, but not otherwise.',
    },
  ],

  interleavingPairs: [
    {
      pairConceptId: CONCEPT_IDS.CONSUMER_SURPLUS,
      reason: 'The equilibrium diagram must be read correctly before CS/PS can be identified — pairing tests diagram literacy for both concepts',
      discriminatorPrompt: 'Draw a supply and demand diagram. Mark the equilibrium. Now shade consumer surplus and producer surplus. What additional information do you need to calculate deadweight loss?',
    },
  ],

  masteryThresholds: STRICT_THRESHOLDS,

  summary:
    'Market equilibrium is where Qd = Qs. The equilibrium price clears the market — no surplus or shortage. Price above equilibrium → surplus → price falls. Price below equilibrium → shortage → price rises. Both demand and supply shifts move the equilibrium, and dual shifts can make one outcome ambiguous.',
};

// ============================================================
// WEEK 2 — Elasticity
// ============================================================

const elasticityPriceDemand: Concept = {
  id: CONCEPT_IDS.ELASTICITY_PRICE_DEMAND,
  slug: 'price-elasticity-of-demand',
  name: 'Price Elasticity of Demand',
  topic: 'elasticity',
  subtopic: 'Responsiveness',
  week: 2,
  sourceText: 'Gans et al., Ch. 5 — Elasticity and Its Application',
  difficulty: 3,
  interferenceLevel: 'high',
  assessmentRelevance: 'critical',
  spacedRepetitionPriority: 10,

  examSectionRelevance: {
    mcq: 'frequent',
    shortAnswer: 'frequent',
    graphQuestion: 'frequent',
    extendedResponse: 'occasional',
  },

  graphDetails: {
    required: true,
    templateSlugs: ['elasticity-comparison'],
    skillsRequired: ['classify-elasticity', 'identify-equilibrium', 'calculate-from-graph'],
    commonDiagramErrors: [
      'Confusing slope of curve with elasticity (a steep curve is inelastic, but slope ≠ PED)',
      'Using simple percentage change instead of mid-point method',
      'Forgetting that PED is negative for normal goods',
    ],
  },

  retrievalPromptTypes: ['define', 'calculate', 'apply-scenario', 'compare-contrast', 'identify-error'],

  formulaRequirements: [
    {
      formula: 'PED = \\frac{\\% \\Delta Q_d}{\\% \\Delta P}',
      mustRecall: true,
      context: 'Any elasticity calculation question',
    },
    {
      formula: 'PED_{\\text{midpoint}} = \\frac{(Q_2 - Q_1)/[(Q_2+Q_1)/2]}{(P_2 - P_1)/[(P_2+P_1)/2]}',
      mustRecall: true,
      context: 'When computing PED between two price–quantity points',
    },
    {
      formula: '\\text{TR} = P \\times Q; \\quad \\text{elastic} \\Rightarrow P\\uparrow \\Rightarrow TR\\downarrow',
      mustRecall: false,
      context: 'Predicting total revenue effects of price changes',
    },
  ],

  prerequisiteIds: [CONCEPT_IDS.DEMAND, CONCEPT_IDS.MARKET_EQUILIBRIUM],

  commonConfusions: [
    {
      confusedWithConceptId: CONCEPT_IDS.ELASTICITY_PRICE_SUPPLY,
      description: 'Students apply PED determinants (substitutes, necessity, time horizon) to PES and vice versa',
      distinguisher: 'PED: buyer responsiveness; determined by substitute availability, necessity, market breadth, time horizon. PES: seller responsiveness; determined by production flexibility, spare capacity, time horizon.',
    },
  ],

  interleavingPairs: [
    {
      pairConceptId: CONCEPT_IDS.ELASTICITY_PRICE_SUPPLY,
      reason: 'PED and PES share the same formula structure but measure fundamentally different things with different determinants — the most common cross-concept error in elasticity questions',
      discriminatorPrompt: 'A 10% rise in petrol prices leads to a 2% fall in quantity demanded and a 15% rise in quantity supplied. Calculate PED and PES separately, then state which market side is more responsive and why.',
    },
  ],

  masteryThresholds: STRICT_THRESHOLDS,

  summary:
    'PED measures how responsive Qd is to a change in price. |PED| > 1 = elastic; < 1 = inelastic; = 1 = unit elastic. Determinants: substitute availability (main driver), necessity vs luxury, market definition, time horizon. Elastic demand → price cut raises TR; inelastic → price cut lowers TR.',
};

const elasticityPriceSupply: Concept = {
  id: CONCEPT_IDS.ELASTICITY_PRICE_SUPPLY,
  slug: 'price-elasticity-of-supply',
  name: 'Price Elasticity of Supply',
  topic: 'elasticity',
  subtopic: 'Responsiveness',
  week: 2,
  sourceText: 'Gans et al., Ch. 5 — Elasticity and Its Application',
  difficulty: 3,
  interferenceLevel: 'high',
  assessmentRelevance: 'high',
  spacedRepetitionPriority: 8,

  examSectionRelevance: {
    mcq: 'frequent',
    shortAnswer: 'occasional',
    graphQuestion: 'occasional',
    extendedResponse: 'never',
  },

  graphDetails: {
    required: true,
    templateSlugs: ['elasticity-comparison'],
    skillsRequired: ['classify-elasticity', 'identify-equilibrium'],
    commonDiagramErrors: [
      'Drawing PES as a demand curve slope',
      'Confusing PES = 0 (vertical supply) with PED = 0',
    ],
  },

  retrievalPromptTypes: ['define', 'calculate', 'compare-contrast', 'apply-scenario'],

  formulaRequirements: [
    {
      formula: 'PES = \\frac{\\% \\Delta Q_s}{\\% \\Delta P}',
      mustRecall: true,
      context: 'Any supply elasticity calculation',
    },
  ],

  prerequisiteIds: [CONCEPT_IDS.SUPPLY, CONCEPT_IDS.MARKET_EQUILIBRIUM],

  commonConfusions: [
    {
      confusedWithConceptId: CONCEPT_IDS.ELASTICITY_PRICE_DEMAND,
      description: 'Students swap the formula numerators — using Qd instead of Qs',
      distinguisher: 'PES = %ΔQs / %ΔP. PED = %ΔQd / %ΔP. Supply quantity in numerator for PES; demand quantity for PED.',
    },
  ],

  interleavingPairs: [
    {
      pairConceptId: CONCEPT_IDS.ELASTICITY_PRICE_DEMAND,
      reason: 'PED and PES are the primary interference pair in elasticity — must be discriminated repeatedly',
      discriminatorPrompt: 'List the determinants of PED and the determinants of PES side by side. Which determinants appear in BOTH lists and which are unique to each?',
    },
  ],

  masteryThresholds: STANDARD_THRESHOLDS,

  summary:
    'PES measures how responsive Qs is to a price change. PES > 1 = elastic; < 1 = inelastic. Determinants: flexibility of production inputs, spare capacity, time horizon. A steeper supply curve = more inelastic supply (PES closer to 0).',
};

// ============================================================
// WEEK 2 — Surplus
// ============================================================

const consumerSurplus: Concept = {
  id: CONCEPT_IDS.CONSUMER_SURPLUS,
  slug: 'consumer-surplus',
  name: 'Consumer Surplus',
  topic: 'surplus',
  subtopic: 'Welfare Analysis',
  week: 2,
  sourceText: 'Gans et al., Ch. 7 — Consumers, Producers, and the Efficiency of Markets',
  difficulty: 3,
  interferenceLevel: 'high',
  assessmentRelevance: 'critical',
  spacedRepetitionPriority: 10,

  examSectionRelevance: {
    mcq: 'frequent',
    shortAnswer: 'frequent',
    graphQuestion: 'frequent',
    extendedResponse: 'frequent',
  },

  graphDetails: {
    required: true,
    templateSlugs: ['surplus-areas'],
    skillsRequired: ['identify-equilibrium', 'shade-area', 'label-points', 'compare-scenarios'],
    commonDiagramErrors: [
      'Shading below the price line instead of above it (confusing CS and PS)',
      'Shading the full rectangle rather than the triangle',
      'Not adjusting CS correctly after a price control',
    ],
  },

  retrievalPromptTypes: ['define', 'draw-graph', 'calculate', 'apply-scenario', 'compare-contrast'],

  formulaRequirements: [
    {
      formula: 'CS = \\frac{1}{2}(P_{\\max} - P^*)Q^*  \\quad \\text{(triangular case)}',
      mustRecall: true,
      context: 'Calculating CS from a linear demand curve at equilibrium',
    },
    {
      formula: 'CS = \\text{area below demand curve, above price line}',
      mustRecall: true,
      context: 'Identifying and shading CS on any supply-demand diagram',
    },
  ],

  prerequisiteIds: [CONCEPT_IDS.DEMAND, CONCEPT_IDS.MARKET_EQUILIBRIUM],

  commonConfusions: [
    {
      confusedWithConceptId: CONCEPT_IDS.PRODUCER_SURPLUS,
      description: 'Students shade the wrong triangle — CS is above the price line, PS is below it',
      distinguisher: 'CS = BELOW demand curve, ABOVE price line (buyers pay less than WTP). PS = ABOVE supply curve, BELOW price line (sellers receive more than minimum cost).',
    },
  ],

  interleavingPairs: [
    {
      pairConceptId: CONCEPT_IDS.PRODUCER_SURPLUS,
      reason: 'CS and PS involve shading opposite triangles on the same diagram — the most reliably tested graph confusion in the course',
      discriminatorPrompt: 'On the same supply-demand diagram, shade CS in blue and PS in orange. Then introduce a price floor above equilibrium and re-shade both — which area changed and why?',
    },
  ],

  masteryThresholds: STRICT_THRESHOLDS,

  summary:
    'Consumer surplus is the difference between the maximum price consumers are willing to pay and the price they actually pay. Graphically: area below the demand curve and above the equilibrium price line. It measures the net welfare gain to buyers from market participation.',
};

const producerSurplus: Concept = {
  id: CONCEPT_IDS.PRODUCER_SURPLUS,
  slug: 'producer-surplus',
  name: 'Producer Surplus',
  topic: 'surplus',
  subtopic: 'Welfare Analysis',
  week: 2,
  sourceText: 'Gans et al., Ch. 7 — Consumers, Producers, and the Efficiency of Markets',
  difficulty: 3,
  interferenceLevel: 'high',
  assessmentRelevance: 'critical',
  spacedRepetitionPriority: 10,

  examSectionRelevance: {
    mcq: 'frequent',
    shortAnswer: 'frequent',
    graphQuestion: 'frequent',
    extendedResponse: 'frequent',
  },

  graphDetails: {
    required: true,
    templateSlugs: ['surplus-areas'],
    skillsRequired: ['identify-equilibrium', 'shade-area', 'label-points', 'compare-scenarios'],
    commonDiagramErrors: [
      'Shading above the price line instead of below (confusing CS and PS)',
      'Thinking PS increases unambiguously when supply increases (ignoring price fall)',
    ],
  },

  retrievalPromptTypes: ['define', 'draw-graph', 'calculate', 'apply-scenario', 'compare-contrast'],

  formulaRequirements: [
    {
      formula: 'PS = \\frac{1}{2}(P^* - P_{\\min})Q^* \\quad \\text{(triangular case)}',
      mustRecall: true,
      context: 'Calculating PS from a linear supply curve at equilibrium',
    },
    {
      formula: 'PS = \\text{area above supply curve, below price line}',
      mustRecall: true,
      context: 'Identifying and shading PS on any supply-demand diagram',
    },
  ],

  prerequisiteIds: [CONCEPT_IDS.SUPPLY, CONCEPT_IDS.MARKET_EQUILIBRIUM],

  commonConfusions: [
    {
      confusedWithConceptId: CONCEPT_IDS.CONSUMER_SURPLUS,
      description: 'Students shade PS above the price line (treating it like CS)',
      distinguisher: 'PS is BELOW the price line and ABOVE the supply curve. Sellers receive price; PS is what they receive above their minimum cost.',
    },
  ],

  interleavingPairs: [
    {
      pairConceptId: CONCEPT_IDS.CONSUMER_SURPLUS,
      reason: 'Mirror interference — CS and PS are defined by opposite triangles on the same diagram',
      discriminatorPrompt: 'Without looking at any notes, draw both CS and PS on a supply-demand diagram. Now impose a price ceiling below equilibrium. Show exactly what happens to each area and identify any deadweight loss.',
    },
  ],

  masteryThresholds: STRICT_THRESHOLDS,

  summary:
    'Producer surplus is the difference between the price sellers receive and the minimum price they would have accepted. Graphically: area above the supply curve and below the equilibrium price line. It measures the net welfare gain to sellers from market participation.',
};

const totalSurplus: Concept = {
  id: CONCEPT_IDS.TOTAL_SURPLUS,
  slug: 'total-surplus',
  name: 'Total Surplus & Market Efficiency',
  topic: 'surplus',
  subtopic: 'Welfare Analysis',
  week: 2,
  sourceText: 'Gans et al., Ch. 7 — Consumers, Producers, and the Efficiency of Markets',
  difficulty: 4,
  interferenceLevel: 'medium',
  assessmentRelevance: 'critical',
  spacedRepetitionPriority: 10,

  examSectionRelevance: {
    mcq: 'frequent',
    shortAnswer: 'frequent',
    graphQuestion: 'frequent',
    extendedResponse: 'frequent',
  },

  graphDetails: {
    required: true,
    templateSlugs: ['surplus-areas'],
    skillsRequired: ['shade-area', 'compare-scenarios', 'calculate-from-graph', 'label-points'],
    commonDiagramErrors: [
      'Forgetting to identify deadweight loss triangle when a price control is introduced',
      'Claiming TS is unchanged after a price control',
      'Confusing TS with government revenue in a tax question',
    ],
  },

  retrievalPromptTypes: ['define', 'explain', 'draw-graph', 'apply-scenario', 'identify-error'],

  formulaRequirements: [
    {
      formula: 'TS = CS + PS',
      mustRecall: true,
      context: 'Any welfare analysis question',
    },
    {
      formula: 'DWL = TS_{\\text{competitive}} - TS_{\\text{actual}}',
      mustRecall: true,
      context: 'Quantifying the efficiency loss from a price control or tax',
    },
  ],

  prerequisiteIds: [CONCEPT_IDS.CONSUMER_SURPLUS, CONCEPT_IDS.PRODUCER_SURPLUS],

  commonConfusions: [
    {
      confusedWithConceptId: CONCEPT_IDS.MARKET_EQUILIBRIUM,
      description: 'Students assume equilibrium always maximises TS — only true in competitive markets without externalities',
      distinguisher: 'Competitive equilibrium maximises TS (efficiency) IF there are no externalities or market power. These conditions must be stated explicitly.',
    },
  ],

  interleavingPairs: [
    {
      pairConceptId: CONCEPT_IDS.MARKET_EQUILIBRIUM,
      reason: 'Students confuse "the market clearing" with "the market being efficient" — pairing forces explicit reasoning about when these coincide',
      discriminatorPrompt: 'A market is in equilibrium. Does that guarantee TS is maximised? Give one example where it is and one where it is not, and explain what determines the difference.',
    },
  ],

  masteryThresholds: STRICT_THRESHOLDS,

  summary:
    'Total surplus = CS + PS. It measures the total welfare gains from trade. In a perfectly competitive market without externalities, equilibrium maximises TS — this is market efficiency. Any price control or binding quantity restriction reduces traded quantity below the efficient level, creating deadweight loss.',
};

// ============================================================
// Exports
// ============================================================

export const WEEK_1_CONCEPTS: Concept[] = [scarcity, opportunityCost];

export const WEEK_2_CONCEPTS: Concept[] = [
  absoluteAdvantage,
  comparativeAdvantage,
  gainsFromTrade,
  demand,
  supply,
  marketEquilibrium,
  elasticityPriceDemand,
  elasticityPriceSupply,
  consumerSurplus,
  producerSurplus,
  totalSurplus,
];

export const ALL_SEED_CONCEPTS: Concept[] = [...WEEK_1_CONCEPTS, ...WEEK_2_CONCEPTS];
