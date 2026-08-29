export type Condition = "TYPE_2_DIABETES" | "HYPERTENSION" | "CHRONIC_KIDNEY_DISEASE";

export interface LabValue {
  name: string;
  value: number;
  unit: string;
  normalMin: number;
  normalMax: number;
}

export interface PatientData {
  patientId: string;
  conditions: Condition[];
  medications: string[];
  labValues: LabValue[];
  symptoms: string[];
}

export type FactType = "CONDITION" | "LAB_HIGH" | "LAB_LOW" | "LAB_NORMAL" | "MEDICATION" | "SYMPTOM" | "INFERENCE";

export interface Fact {
  type: FactType;
  name: string;
  value?: string | number;
  originalSource?: string;
  toString(): string;
}

export type Priority = "LOW" | "MODERATE" | "HIGH" | "CRITICAL";

export interface Rule {
  id: string;
  name: string;
  requiredFacts: string[];
  conclusion: string[];
  targetFinding?: string;
  category:
    | "BASE_CONTEXT"
    | "CONDITION_INTERACTION"
    | "CONTEXT_PROPAGATION"
    | "FINDING_INTERPRETATION"
    | "MEDICATION_CONTEXT"
    | "SYMPTOM_CONTEXT"
    | "AGGREGATION"
    | "CONFLICT_DETECTION";
  priority: number;
  explanation: string;
  enabled: boolean;
  demoOnly: boolean;
}

export interface Inference {
  id: string;
  fact: string;
  sourceRuleId: string;
  parentFacts: string[];
  parentInferenceIds: string[];
  targetFinding?: string;
  reasoningDepth: number;
  explanation: string;
}

export type FindingClassification = 
  | "NORMAL" 
  | "UNEXPLAINED" 
  | "CONTEXT_DEPENDENT" 
  | "PARTIALLY_EXPLAINED" 
  | "MULTI_FACTORIAL" 
  | "POSSIBLE_TREATMENT_CONTEXT" 
  | "INTERACTION_REQUIRES_REVIEW";

export interface RuleMatch {
  rule: Rule;
  supportingFacts: string[];
}

export interface AnalyzedFinding {
  findingName: string;
  observedValue?: number;
  status: FindingClassification;
  explanations: string[];
  triggeredRules: Rule[];
  supportingFacts: string[];
  reviewPriority: Priority;
}

export interface AnalysisResult {
  analysisId: string;
  patientId: string;
  findings: AnalyzedFinding[];
  allGeneratedFacts: string[];
  allTriggeredRules: Rule[];
  complexity: number; // calculated complexity
  graph: GraphData;
}

export interface GraphNode {
  id: string;
  type: "PATIENT" | "CONDITION" | "LAB" | "MEDICATION" | "SYMPTOM" | "RULE" | "INFERENCE" | "FINDING";
  label: string;
  data?: any;
}

export interface GraphEdge {
  id: string;
  source: string;
  target: string;
  label: string;
  type: "HAS_CONDITION" | "HAS_OBSERVATION" | "TRIGGERS" | "SUPPORTS" | "MAY_EXPLAIN" | "CONTEXT_FOR" | "CONTRIBUTES_TO" | "REQUIRES_REVIEW";
}

export interface GraphData {
  nodes: GraphNode[];
  edges: GraphEdge[];
}
