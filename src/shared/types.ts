export type FindingStatus = 
  | 'CONTEXT_IDENTIFIED'
  | 'MULTIPLE_INTERACTION_PATHS'
  | 'TREND_REQUIRES_CONTEXT'
  | 'MEDICATION_CONTEXT_PRESENT'
  | 'INFORMATION_INCOMPLETE'
  | 'CONFLICTING_MODEL_PATHS'
  | 'UNRESOLVED'
  | 'REQUIRES_HUMAN_REVIEW';

export interface PatientDemographics {
  ageRange: string;
  sex?: string;
}

export interface Medication {
  id: string;
  name: string;
  medClass: string;
  dose?: string;
  frequency?: string;
  startDate?: string;
  notes?: string;
}

export interface Symptom {
  id: string;
  name: string;
  severity: 'Mild' | 'Moderate' | 'Significant';
  duration: 'Recent' | 'Persistent' | 'Historical';
}

export interface ObservationHistory {
  value: number;
  date: string;
}

export interface Observation {
  id: string;
  name: string;
  value: number;
  unit: string;
  referenceMin?: number;
  referenceMax?: number;
  date: string;
  history: ObservationHistory[];
}

export interface Case {
  id: string;
  createdAt: string;
  updatedAt: string;
  status: 'DRAFT' | 'ANALYZED';
  demographics: PatientDemographics;
  conditions: string[];
  medications: Medication[];
  symptoms: Symptom[];
  observations: Observation[];
  notes?: string;
  analysisResult?: CaseAnalysis;
}

export interface Rule {
  id: string;
  name: string;
  category: string;
  requiredFacts: string[];
  generatedFacts: string[];
  explanation: string;
  dependencies: string[];
  priority: number;
}

export interface Inference {
  id: string;
  fact: string;
  sourceRule: string;
  parentFacts: string[];
  reasoningDepth: number;
  timestamp: number;
}

export interface Finding {
  id: string;
  observationId?: string; // If tied to a specific observation
  title: string;
  status: FindingStatus;
  interpretations: string[];
  reasoningPaths: string[][]; // Arrays of rule/inference IDs
  supportingEvidence: string[]; // Fact IDs
  missingInformation: string[];
  conflicts: string[];
  reviewStatus: 'PENDING' | 'REVIEWED';
}

export interface InformationGap {
  id: string;
  entityType: 'OBSERVATION' | 'MEDICATION' | 'CONDITION' | 'GENERAL';
  entityId?: string;
  description: string;
  impact: string;
}

export interface CaseAnalysis {
  inferences: Inference[];
  findings: Finding[];
  gaps: InformationGap[];
  synthesis: string;
  priority: 'Low Complexity' | 'Moderate Interaction' | 'Complex Interaction' | 'Multiple Unresolved Factors' | 'Review Recommended';
  timestamp: string;
}
