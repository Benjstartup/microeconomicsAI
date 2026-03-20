// ============================================================
// Graph System Types — Microeconomics Mastery
// Template-instance pattern: templates are static definitions,
// instances are ephemeral user state.
// ============================================================

// ---- Axis ----
export interface AxisDef {
  label: string;
  min: number;
  max: number;
  unit?: string;
}

// ---- Curve ----
export interface CurveDef {
  id: string;
  label: string;
  color: string;
  /**
   * Human-readable equation displayed in UI. Runtime evaluation happens
   * via curve-math.ts using parameterRefs values.
   */
  equationLabel: string;
  parameterRefs: string[];  // IDs of parameters that affect this curve
  style: 'solid' | 'dashed';
}

// ---- Parameter ----
export interface ParameterDef {
  id: string;
  label: string;
  min: number;
  max: number;
  step: number;
  defaultValue: number;
  unit?: string;
}

// ---- Interactive Features ----
export type InteractiveFeature =
  | 'drag-curve'
  | 'mark-equilibrium'
  | 'shade-surplus'
  | 'add-price-floor'
  | 'add-price-ceiling'
  | 'show-elasticity-arc';

// ---- Graph Template ----
export interface GraphTemplate {
  id: string;
  slug: string;
  name: string;
  type: 'supply-demand' | 'elasticity' | 'surplus' | 'ppf' | 'indifference';
  conceptIds: string[];
  axes: { x: AxisDef; y: AxisDef };
  defaultCurves: CurveDef[];
  parameters: ParameterDef[];
  interactiveFeatures: InteractiveFeature[];
  description: string;
}

// ---- Graph Annotation ----
export interface GraphAnnotation {
  id: string;
  type: 'label' | 'arrow' | 'point';
  position: { x: number; y: number }; // Graph-space coordinates
  text?: string;
  color?: string;
}

// ---- Shaded Area ----
export type ShadedAreaLabel = 'CS' | 'PS' | 'DWL' | 'tax-revenue' | 'custom';

export interface ShadedArea {
  id: string;
  label: ShadedAreaLabel;
  color: string;
  polygon: { x: number; y: number }[]; // Graph-space polygon vertices
}

// ---- Graph State (ephemeral, lives in Zustand + optionally DB) ----
export interface GraphState {
  templateId: string;
  parameterValues: Record<string, number>;
  visibleCurveIds: string[];
  annotations: GraphAnnotation[];
  equilibriumPoint?: { x: number; y: number };
  shadedAreas?: ShadedArea[];
}

// ---- Computed Equilibrium ----
export interface Equilibrium {
  price: number;    // Y-axis value
  quantity: number; // X-axis value
  consumerSurplus: number;
  producerSurplus: number;
  totalSurplus: number;
}

// ---- Graph Lab Save ----
export interface GraphLabSave {
  id: string;
  userId: string;
  templateId: string;
  state: GraphState;
  label: string;
  savedAt: string;
}
