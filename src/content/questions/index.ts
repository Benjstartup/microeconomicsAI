// ============================================================
// Question Seed Data — Weeks 1 & 2
// Each question now declares skillType: 'recall' | 'application' | 'graph'
// This drives dimensional accuracy tracking in the mastery state.
// ============================================================

import type { Question, MCQPayload, ShortAnswerPayload, NumericalPayload } from '@/types/domain';
import { CONCEPT_IDS } from '../concepts';

// ---- Opportunity Cost ----

const q_oc_1: Question = {
  id: 'q-oc-1',
  conceptId: CONCEPT_IDS.OPPORTUNITY_COST,
  type: 'mcq',
  skillType: 'application',   // Applies OC concept to a scenario — not pure definition
  stem: 'You decide to attend university full-time instead of working a job that pays $50,000 per year. You pay $12,000 in tuition. What is the opportunity cost of one year of university?',
  difficulty: 2,
  examStyle: true,
  payload: {
    options: [
      { id: 'a', text: '$12,000 (tuition only)' },
      { id: 'b', text: '$50,000 (foregone wages only)' },
      { id: 'c', text: '$62,000 (tuition + foregone wages)' },
      { id: 'd', text: '$0, because education is an investment' },
    ],
    correctOptionId: 'c',
  } satisfies MCQPayload,
  explanation:
    'Opportunity cost includes ALL costs — explicit (tuition: $12,000) and implicit (foregone wages: $50,000) — giving $62,000. The fact that education may have future returns does not eliminate the opportunity cost of the resources used.',
  commonErrors: [
    'Counting only explicit (tuition) costs',
    'Counting only implicit (foregone wage) costs',
    'Ignoring opportunity cost because education has future returns',
  ],
  marks: 1,
};

const q_oc_2: Question = {
  id: 'q-oc-2',
  conceptId: CONCEPT_IDS.OPPORTUNITY_COST,
  type: 'mcq',
  skillType: 'recall',   // Tests the definition directly
  stem: 'The opportunity cost of a decision is best defined as:',
  difficulty: 1,
  examStyle: false,
  payload: {
    options: [
      { id: 'a', text: 'The total money spent on a choice' },
      { id: 'b', text: 'The value of the next-best alternative foregone' },
      { id: 'c', text: 'The average cost of producing one unit' },
      { id: 'd', text: 'The regret a decision-maker feels after choosing' },
    ],
    correctOptionId: 'b',
  } satisfies MCQPayload,
  explanation:
    'Opportunity cost is the value of the next-best alternative you give up. It is not the explicit dollar cost alone, nor is it a psychological feeling — it is an objective measure of foregone value.',
  commonErrors: [
    'Confusing opportunity cost with accounting cost',
    'Thinking opportunity cost requires an explicit money payment',
  ],
  marks: 1,
};

const q_oc_3: Question = {
  id: 'q-oc-3',
  conceptId: CONCEPT_IDS.OPPORTUNITY_COST,
  type: 'short-answer',
  skillType: 'application',
  stem: 'A farmer can grow wheat or barley. To grow 100 kg of wheat she must give up 150 kg of barley. Express the opportunity cost of 1 kg of wheat in terms of barley, and explain what this means.',
  difficulty: 3,
  examStyle: true,
  payload: {
    sampleAnswer:
      'The opportunity cost of 1 kg of wheat is 1.5 kg of barley. This means that for every kilogram of wheat the farmer produces, she foregoes 1.5 kg of barley she could have grown instead.',
    keyPhrases: ['1.5 kg of barley', 'foregone', 'opportunity cost'],
    wordLimit: 80,
  } satisfies ShortAnswerPayload,
  explanation:
    'OC per unit = total sacrificed / units gained = 150 kg barley / 100 kg wheat = 1.5 kg barley per kg wheat. Always express as "units of the alternative foregone."',
  commonErrors: [
    'Inverting the ratio (writing 0.67 kg wheat per barley)',
    'Omitting units from the answer',
  ],
  marks: 2,
};

// ---- Comparative vs Absolute Advantage ----

const q_ca_1: Question = {
  id: 'q-ca-1',
  conceptId: CONCEPT_IDS.COMPARATIVE_ADVANTAGE,
  type: 'mcq',
  skillType: 'application',
  stem: 'Australia can produce 20 cars or 100 tonnes of wheat per worker-day. Japan can produce 40 cars or 80 tonnes of wheat per worker-day. Which statement is correct?',
  difficulty: 3,
  examStyle: true,
  payload: {
    options: [
      { id: 'a', text: 'Japan has a comparative advantage in both goods because it is more productive' },
      { id: 'b', text: 'Australia has a comparative advantage in wheat; Japan has a comparative advantage in cars' },
      { id: 'c', text: 'Japan has a comparative advantage in wheat; Australia has a comparative advantage in cars' },
      { id: 'd', text: 'No trade can benefit both countries because Japan has an absolute advantage in both goods' },
    ],
    correctOptionId: 'b',
  } satisfies MCQPayload,
  explanation:
    'OC of 1 car: Australia = 100/20 = 5 tonnes wheat; Japan = 80/40 = 2 tonnes wheat. Japan has lower OC in cars → CA in cars. OC of 1 tonne wheat: Australia = 20/100 = 0.2 cars; Japan = 40/80 = 0.5 cars. Australia has lower OC in wheat → CA in wheat. Trade still benefits both despite Japan\'s absolute advantage in both goods.',
  commonErrors: [
    'Using absolute advantage to determine specialisation',
    'Concluding no trade because one country has absolute advantage in both',
  ],
  marks: 1,
};

const q_ca_2: Question = {
  id: 'q-ca-2',
  conceptId: CONCEPT_IDS.COMPARATIVE_ADVANTAGE,
  type: 'numerical',
  skillType: 'application',
  stem: 'Pete can produce 4 loaves of bread or 2 kg of butter per hour. Maria can produce 6 loaves of bread or 4 kg of butter per hour. What is the opportunity cost of 1 loaf of bread for Pete (in kg of butter)?',
  difficulty: 3,
  examStyle: true,
  payload: {
    correctValue: 0.5,
    tolerance: 0.01,
    unit: 'kg of butter',
  } satisfies NumericalPayload,
  explanation:
    'Pete gives up 2 kg of butter to produce 4 loaves → OC of 1 loaf = 2/4 = 0.5 kg of butter. Maria\'s OC = 4/6 = 0.667 kg. Pete has lower OC in bread → comparative advantage in bread.',
  commonErrors: [
    'Computing 4/2 = 2 (inverting the ratio)',
    'Using Maria\'s numbers for Pete\'s OC',
  ],
  marks: 1,
};

const q_abs_1: Question = {
  id: 'q-abs-1',
  conceptId: CONCEPT_IDS.ABSOLUTE_ADVANTAGE,
  type: 'mcq',
  skillType: 'recall',
  stem: 'A producer has an absolute advantage in producing a good if:',
  difficulty: 1,
  examStyle: false,
  payload: {
    options: [
      { id: 'a', text: 'They have a lower opportunity cost than their trading partner' },
      { id: 'b', text: 'They can produce the same good using fewer inputs than their trading partner' },
      { id: 'c', text: 'Their trading partner cannot produce the good at all' },
      { id: 'd', text: 'They benefit more from trade than their trading partner' },
    ],
    correctOptionId: 'b',
  } satisfies MCQPayload,
  explanation:
    'Absolute advantage = producing the same output with fewer resources (or more output with the same resources). It is a productivity comparison, NOT an opportunity cost comparison. Option (a) describes comparative advantage.',
  commonErrors: [
    'Confusing absolute advantage (productivity) with comparative advantage (OC)',
  ],
  marks: 1,
};

// ---- Supply & Demand ----

const q_sd_1: Question = {
  id: 'q-sd-1',
  conceptId: CONCEPT_IDS.DEMAND,
  type: 'mcq',
  skillType: 'recall',
  stem: 'The price of coffee rises by 20%. As a result, the quantity of coffee demanded falls by 15%. Which statement correctly describes what happened to the demand curve?',
  difficulty: 2,
  examStyle: true,
  payload: {
    options: [
      { id: 'a', text: 'The demand curve for coffee shifted left' },
      { id: 'b', text: 'There was a movement along the demand curve for coffee' },
      { id: 'c', text: 'The demand curve for coffee shifted right' },
      { id: 'd', text: 'The demand curve for tea shifted left' },
    ],
    correctOptionId: 'b',
  } satisfies MCQPayload,
  explanation:
    'A change in the good\'s own price causes a movement ALONG the existing demand curve (change in quantity demanded), not a shift. The demand curve shifts only when a non-price determinant changes.',
  commonErrors: [
    'Confusing a price-driven quantity change with a curve shift',
    'Mixing up "demand" (whole curve) and "quantity demanded" (one point on the curve)',
  ],
  marks: 1,
};

const q_sd_2: Question = {
  id: 'q-sd-2',
  conceptId: CONCEPT_IDS.MARKET_EQUILIBRIUM,
  type: 'mcq',
  skillType: 'application',
  stem: 'A drought reduces the supply of wheat AND a new health report increases demand for whole-grain bread (raising demand for wheat). What happens to equilibrium price and quantity?',
  difficulty: 4,
  examStyle: true,
  payload: {
    options: [
      { id: 'a', text: 'Price rises; quantity change is ambiguous' },
      { id: 'b', text: 'Price is ambiguous; quantity rises' },
      { id: 'c', text: 'Price falls; quantity falls' },
      { id: 'd', text: 'Price rises; quantity falls' },
    ],
    correctOptionId: 'a',
  } satisfies MCQPayload,
  explanation:
    'Supply decrease → price↑, quantity↓. Demand increase → price↑, quantity↑. Combined: price definitely rises (both shifts push price up). Quantity effect is ambiguous — depends on the relative magnitudes of the two shifts.',
  commonErrors: [
    'Assuming the larger shift determines both outcomes',
    'Forgetting that dual shifts can make one outcome ambiguous',
  ],
  marks: 2,
};

const q_sd_3: Question = {
  id: 'q-sd-3',
  conceptId: CONCEPT_IDS.SUPPLY,
  type: 'mcq',
  skillType: 'recall',
  stem: 'Which of the following would shift the supply curve for electric vehicles to the RIGHT?',
  difficulty: 2,
  examStyle: false,
  payload: {
    options: [
      { id: 'a', text: 'An increase in the price of electric vehicles' },
      { id: 'b', text: 'A fall in the price of lithium batteries (a key input)' },
      { id: 'c', text: 'An increase in consumer income' },
      { id: 'd', text: 'A rise in the price of petrol cars (a substitute)' },
    ],
    correctOptionId: 'b',
  } satisfies MCQPayload,
  explanation:
    'A fall in input costs reduces production costs → supply increases (shifts right). A rise in the good\'s own price causes movement along supply, not a shift. Income affects demand, not supply. Substitute prices affect demand, not supply.',
  commonErrors: [
    'Confusing a price change (movement along) with a supply shift',
    'Thinking consumer income affects supply',
  ],
  marks: 1,
};

// ---- Elasticity ----

const q_ped_1: Question = {
  id: 'q-ped-1',
  conceptId: CONCEPT_IDS.ELASTICITY_PRICE_DEMAND,
  type: 'numerical',
  skillType: 'application',
  stem: 'When the price of petrol rises from $1.80 to $2.00 per litre, quantity demanded falls from 1,000 to 920 litres per week. Calculate the price elasticity of demand using the mid-point method.',
  difficulty: 4,
  examStyle: true,
  payload: {
    correctValue: -0.79,
    tolerance: 0.06,
    unit: '',
  } satisfies NumericalPayload,
  explanation:
    'Mid-point %ΔQ = (920−1000)/[(920+1000)/2] = −80/960 = −8.33%. Mid-point %ΔP = (2.00−1.80)/[(2.00+1.80)/2] = 0.20/1.90 = 10.53%. PED = −8.33%/10.53% ≈ −0.79. |PED| < 1 → inelastic. Tolerance allows for rounding variation.',
  commonErrors: [
    'Using simple % change instead of mid-point method',
    'Dividing %ΔP by %ΔQ (inverting the ratio)',
    'Reporting a positive number without checking the sign convention',
  ],
  marks: 2,
};

const q_ped_2: Question = {
  id: 'q-ped-2',
  conceptId: CONCEPT_IDS.ELASTICITY_PRICE_DEMAND,
  type: 'mcq',
  skillType: 'application',
  stem: 'A firm sells 500 units at $10 each. It lowers its price to $8, and sales rise to 700 units. Which statement about total revenue is correct?',
  difficulty: 3,
  examStyle: true,
  payload: {
    options: [
      { id: 'a', text: 'Total revenue falls; demand is elastic' },
      { id: 'b', text: 'Total revenue rises; demand is elastic' },
      { id: 'c', text: 'Total revenue rises; demand is inelastic' },
      { id: 'd', text: 'Total revenue falls; demand is inelastic' },
    ],
    correctOptionId: 'b',
  } satisfies MCQPayload,
  explanation:
    'TR before: 500 × $10 = $5,000. TR after: 700 × $8 = $5,600. TR rose when price fell → demand is elastic (|PED| > 1). Rule: price↓ and TR↑ = elastic; price↓ and TR↓ = inelastic.',
  commonErrors: [
    'Computing TR correctly but misidentifying the elasticity implication',
    'Forgetting to check the direction of TR change',
  ],
  marks: 2,
};

const q_ped_3: Question = {
  id: 'q-ped-3',
  conceptId: CONCEPT_IDS.ELASTICITY_PRICE_DEMAND,
  type: 'mcq',
  skillType: 'recall',
  stem: 'Which factor most directly determines the price elasticity of demand for a good?',
  difficulty: 2,
  examStyle: false,
  payload: {
    options: [
      { id: 'a', text: 'The number of firms producing the good' },
      { id: 'b', text: 'The availability of close substitutes' },
      { id: 'c', text: 'The flexibility of production technology' },
      { id: 'd', text: 'The time it takes to produce the good' },
    ],
    correctOptionId: 'b',
  } satisfies MCQPayload,
  explanation:
    'The availability of close substitutes is the primary determinant of PED. If many substitutes exist, consumers switch easily → demand is elastic. Options (c) and (d) are determinants of PES, not PED.',
  commonErrors: [
    'Selecting production flexibility (a PES determinant)',
    'Confusing PED determinants with PES determinants',
  ],
  marks: 1,
};

// ---- Consumer & Producer Surplus ----

const q_cs_1: Question = {
  id: 'q-cs-1',
  conceptId: CONCEPT_IDS.CONSUMER_SURPLUS,
  type: 'mcq',
  skillType: 'recall',
  stem: 'Consumer surplus is the area:',
  difficulty: 2,
  examStyle: true,
  payload: {
    options: [
      { id: 'a', text: 'Above the demand curve and below the supply curve' },
      { id: 'b', text: 'Below the demand curve and above the equilibrium price line' },
      { id: 'c', text: 'Below the equilibrium price line and above the supply curve' },
      { id: 'd', text: 'Between the supply and demand curves at all quantities' },
    ],
    correctOptionId: 'b',
  } satisfies MCQPayload,
  explanation:
    'CS = area BELOW the demand curve (willingness to pay) and ABOVE the price paid. Option (c) describes producer surplus.',
  commonErrors: [
    'Selecting option (c) — which is producer surplus',
    'Confusing the CS and PS triangles',
  ],
  marks: 1,
};

const q_cs_2: Question = {
  id: 'q-cs-2',
  conceptId: CONCEPT_IDS.CONSUMER_SURPLUS,
  type: 'mcq',
  skillType: 'application',
  stem: 'A price ceiling is set below the equilibrium price. What happens to consumer surplus?',
  difficulty: 3,
  examStyle: true,
  payload: {
    options: [
      { id: 'a', text: 'CS unambiguously increases' },
      { id: 'b', text: 'CS unambiguously decreases' },
      { id: 'c', text: 'CS may increase or decrease depending on elasticities' },
      { id: 'd', text: 'CS is unchanged because buyers still value the good' },
    ],
    correctOptionId: 'c',
  } satisfies MCQPayload,
  explanation:
    'A binding price ceiling reduces price (which tends to increase CS) but also reduces quantity traded (which reduces CS). The net effect depends on the relative sizes of these two effects — hence it is ambiguous without knowing elasticities. This is a common exam trap.',
  commonErrors: [
    'Automatically saying CS rises because price falls',
    'Forgetting the quantity reduction reduces CS for buyers who cannot purchase',
  ],
  marks: 2,
};

const q_ps_1: Question = {
  id: 'q-ps-1',
  conceptId: CONCEPT_IDS.PRODUCER_SURPLUS,
  type: 'mcq',
  skillType: 'recall',
  stem: 'Producer surplus is the area:',
  difficulty: 2,
  examStyle: true,
  payload: {
    options: [
      { id: 'a', text: 'Above the supply curve and above the price line' },
      { id: 'b', text: 'Below the demand curve and above the price line' },
      { id: 'c', text: 'Above the supply curve and below the price line' },
      { id: 'd', text: 'Below the supply curve and above the price line' },
    ],
    correctOptionId: 'c',
  } satisfies MCQPayload,
  explanation:
    'PS = area ABOVE the supply curve (minimum acceptable price) and BELOW the price received. Option (b) is consumer surplus.',
  commonErrors: [
    'Selecting option (b) — which is consumer surplus',
    'Placing PS above the price line instead of below it',
  ],
  marks: 1,
};

const q_ps_2: Question = {
  id: 'q-ps-2',
  conceptId: CONCEPT_IDS.PRODUCER_SURPLUS,
  type: 'mcq',
  skillType: 'application',
  stem: 'Producer surplus increases when:',
  difficulty: 3,
  examStyle: true,
  payload: {
    options: [
      { id: 'a', text: 'The equilibrium price falls and supply is inelastic' },
      { id: 'b', text: 'The equilibrium price rises due to an increase in demand' },
      { id: 'c', text: 'Supply increases, causing the equilibrium price to fall' },
      { id: 'd', text: 'A binding price ceiling is set below the equilibrium price' },
    ],
    correctOptionId: 'b',
  } satisfies MCQPayload,
  explanation:
    'When demand increases, equilibrium price rises → the gap between price and supply curve widens → PS increases. A price fall (options a, c) reduces the price-supply gap → PS falls. A price ceiling below equilibrium reduces the effective price → PS falls.',
  commonErrors: [
    'Confusing a price rise with a cost rise',
    'Thinking a supply increase always raises PS (ignoring the price fall it causes)',
  ],
  marks: 1,
};

const q_ts_1: Question = {
  id: 'q-ts-1',
  conceptId: CONCEPT_IDS.TOTAL_SURPLUS,
  type: 'short-answer',
  skillType: 'application',
  stem: 'A government imposes a price floor above the equilibrium price in the wheat market. Explain the effect on consumer surplus, producer surplus, and total surplus. Be specific about the direction of each change.',
  difficulty: 4,
  examStyle: true,
  payload: {
    sampleAnswer:
      'A price floor above equilibrium raises the market price above P*. Consumer surplus falls unambiguously: buyers pay a higher price and fewer units are traded. Producer surplus has two offsetting effects: sellers receive a higher price (increases PS) but sell fewer units (reduces PS); the net effect depends on elasticities and is typically ambiguous. Total surplus falls unambiguously: the units not traded between the old and new quantity would have generated positive surplus, so their exclusion creates a deadweight loss triangle.',
    keyPhrases: ['consumer surplus falls', 'deadweight loss', 'total surplus falls', 'quantity traded falls'],
    wordLimit: 150,
  } satisfies ShortAnswerPayload,
  explanation:
    'Price floors above equilibrium: CS falls (unambiguous). PS is ambiguous (higher price vs lower quantity). TS always falls because Q < Q* → DWL. This tests whether students can decompose welfare effects rather than making blanket claims.',
  commonErrors: [
    'Claiming PS unambiguously rises (ignoring the quantity effect)',
    'Claiming TS is unchanged',
    'Forgetting to identify deadweight loss explicitly',
  ],
  marks: 4,
};

const q_ts_2: Question = {
  id: 'q-ts-2',
  conceptId: CONCEPT_IDS.TOTAL_SURPLUS,
  type: 'mcq',
  skillType: 'recall',
  stem: 'At the competitive equilibrium (in a market with no externalities), total surplus is:',
  difficulty: 2,
  examStyle: false,
  payload: {
    options: [
      { id: 'a', text: 'Minimised, because competition drives prices down' },
      { id: 'b', text: 'Maximised, because all mutually beneficial trades occur' },
      { id: 'c', text: 'Equal to zero, because CS and PS cancel out' },
      { id: 'd', text: 'Determined by government policy' },
    ],
    correctOptionId: 'b',
  } satisfies MCQPayload,
  explanation:
    'In a competitive market without externalities, the equilibrium allocates goods to those who value them most and sources production from the lowest-cost suppliers. All trades where WTP ≥ price ≥ cost occur, leaving no unexploited gains from trade — TS is maximised.',
  commonErrors: [
    'Confusing TS with profit',
    'Thinking government intervention is required to maximise TS',
  ],
  marks: 1,
};

// ---- Collections ----

export const ALL_SEED_QUESTIONS: Question[] = [
  q_oc_1,
  q_oc_2,
  q_oc_3,
  q_abs_1,
  q_ca_1,
  q_ca_2,
  q_sd_1,
  q_sd_2,
  q_sd_3,
  q_ped_1,
  q_ped_2,
  q_ped_3,
  q_cs_1,
  q_cs_2,
  q_ps_1,
  q_ps_2,
  q_ts_1,
  q_ts_2,
];

export const QUESTIONS_BY_CONCEPT: Record<string, Question[]> = ALL_SEED_QUESTIONS.reduce(
  (acc, q) => {
    if (!acc[q.conceptId]) acc[q.conceptId] = [];
    acc[q.conceptId].push(q);
    return acc;
  },
  {} as Record<string, Question[]>
);
