// ============================================================
// Graph Template Seed Data — Weeks 1 & 2
// Static template definitions. Runtime state lives in Zustand.
// ============================================================

import type { GraphTemplate } from '@/types/graph';
import { CONCEPT_IDS } from '../concepts';

export const SUPPLY_DEMAND_BASIC: GraphTemplate = {
  id: 'gt-supply-demand-basic',
  slug: 'supply-demand-basic',
  name: 'Supply & Demand (Basic)',
  type: 'supply-demand',
  conceptIds: [
    CONCEPT_IDS.DEMAND,
    CONCEPT_IDS.SUPPLY,
    CONCEPT_IDS.MARKET_EQUILIBRIUM,
  ],
  axes: {
    x: { label: 'Quantity', min: 0, max: 100, unit: 'units' },
    y: { label: 'Price ($)', min: 0, max: 50 },
  },
  defaultCurves: [
    {
      id: 'demand',
      label: 'Demand (D)',
      color: '#3b82f6', // blue-500
      equationLabel: 'P = 40 - 0.4Q',
      parameterRefs: ['demand-intercept', 'demand-slope'],
      style: 'solid',
    },
    {
      id: 'supply',
      label: 'Supply (S)',
      color: '#f97316', // orange-500
      equationLabel: 'P = 4 + 0.36Q',
      parameterRefs: ['supply-intercept', 'supply-slope'],
      style: 'solid',
    },
  ],
  parameters: [
    { id: 'demand-intercept', label: 'Demand intercept (a)', min: 20, max: 60, step: 2, defaultValue: 40 },
    { id: 'demand-slope', label: 'Demand slope (b)', min: 0.1, max: 1.0, step: 0.05, defaultValue: 0.4 },
    { id: 'supply-intercept', label: 'Supply intercept (c)', min: 0, max: 20, step: 1, defaultValue: 4 },
    { id: 'supply-slope', label: 'Supply slope (d)', min: 0.1, max: 1.0, step: 0.05, defaultValue: 0.36 },
  ],
  interactiveFeatures: [
    'mark-equilibrium',
    'drag-curve',
    'shade-surplus',
  ],
  description:
    'Standard supply and demand diagram. Use parameter sliders to shift curves and observe equilibrium changes.',
};

export const ELASTICITY_COMPARISON: GraphTemplate = {
  id: 'gt-elasticity-comparison',
  slug: 'elasticity-comparison',
  name: 'Elasticity Comparison',
  type: 'elasticity',
  conceptIds: [
    CONCEPT_IDS.ELASTICITY_PRICE_DEMAND,
    CONCEPT_IDS.ELASTICITY_PRICE_SUPPLY,
  ],
  axes: {
    x: { label: 'Quantity', min: 0, max: 100, unit: 'units' },
    y: { label: 'Price ($)', min: 0, max: 50 },
  },
  defaultCurves: [
    {
      id: 'elastic-demand',
      label: 'Elastic Demand (|PED|>1)',
      color: '#3b82f6',
      equationLabel: 'Flat slope',
      parameterRefs: ['elastic-slope'],
      style: 'solid',
    },
    {
      id: 'inelastic-demand',
      label: 'Inelastic Demand (|PED|<1)',
      color: '#8b5cf6',
      equationLabel: 'Steep slope',
      parameterRefs: ['inelastic-slope'],
      style: 'dashed',
    },
  ],
  parameters: [
    { id: 'elastic-slope', label: 'Elastic curve slope', min: 0.05, max: 0.3, step: 0.01, defaultValue: 0.1 },
    { id: 'inelastic-slope', label: 'Inelastic curve slope', min: 0.5, max: 2.0, step: 0.1, defaultValue: 1.0 },
  ],
  interactiveFeatures: ['show-elasticity-arc'],
  description:
    'Compare elastic vs inelastic demand curves. A flatter curve indicates more elastic demand.',
};

export const SURPLUS_AREAS: GraphTemplate = {
  id: 'gt-surplus-areas',
  slug: 'surplus-areas',
  name: 'Consumer & Producer Surplus',
  type: 'surplus',
  conceptIds: [
    CONCEPT_IDS.CONSUMER_SURPLUS,
    CONCEPT_IDS.PRODUCER_SURPLUS,
    CONCEPT_IDS.TOTAL_SURPLUS,
  ],
  axes: {
    x: { label: 'Quantity', min: 0, max: 100, unit: 'units' },
    y: { label: 'Price ($)', min: 0, max: 50 },
  },
  defaultCurves: [
    {
      id: 'demand',
      label: 'Demand (D)',
      color: '#3b82f6',
      equationLabel: 'P = 40 - 0.4Q',
      parameterRefs: ['demand-intercept', 'demand-slope'],
      style: 'solid',
    },
    {
      id: 'supply',
      label: 'Supply (S)',
      color: '#f97316',
      equationLabel: 'P = 4 + 0.36Q',
      parameterRefs: ['supply-intercept', 'supply-slope'],
      style: 'solid',
    },
  ],
  parameters: [
    { id: 'demand-intercept', label: 'Demand intercept', min: 20, max: 60, step: 2, defaultValue: 40 },
    { id: 'demand-slope', label: 'Demand slope', min: 0.1, max: 1.0, step: 0.05, defaultValue: 0.4 },
    { id: 'supply-intercept', label: 'Supply intercept', min: 0, max: 20, step: 1, defaultValue: 4 },
    { id: 'supply-slope', label: 'Supply slope', min: 0.1, max: 1.0, step: 0.05, defaultValue: 0.36 },
  ],
  interactiveFeatures: ['mark-equilibrium', 'shade-surplus'],
  description:
    'Shade consumer surplus (CS) and producer surplus (PS) triangles. Observe how price controls create deadweight loss.',
};

export const ALL_GRAPH_TEMPLATES: GraphTemplate[] = [
  SUPPLY_DEMAND_BASIC,
  ELASTICITY_COMPARISON,
  SURPLUS_AREAS,
];
