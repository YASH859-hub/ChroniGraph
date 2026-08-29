import { Rule } from "../../shared/types";

export const DEMO_RULES: Rule[] = [
  // GROUP 1 — BASE CONDITION CONTEXT RULES
  {
    id: "R001",
    name: "Diabetes Context",
    requiredFacts: ["CONDITION:TYPE_2_DIABETES"],
    conclusion: ["INFERENCE:DIABETES_CONTEXT_ACTIVE"],
    category: "BASE_CONTEXT",
    priority: 1,
    explanation: "The demonstration model has activated a diabetes-related context for subsequent reasoning.",
    enabled: true,
    demoOnly: true
  },
  {
    id: "R002",
    name: "Hypertension Context",
    requiredFacts: ["CONDITION:HYPERTENSION"],
    conclusion: ["INFERENCE:HYPERTENSION_CONTEXT_ACTIVE"],
    category: "BASE_CONTEXT",
    priority: 1,
    explanation: "The demonstration model has activated a hypertension-related context.",
    enabled: true,
    demoOnly: true
  },
  {
    id: "R003",
    name: "Chronic Kidney Disease Context",
    requiredFacts: ["CONDITION:CHRONIC_KIDNEY_DISEASE"],
    conclusion: ["INFERENCE:KIDNEY_CONTEXT_ACTIVE"],
    category: "BASE_CONTEXT",
    priority: 1,
    explanation: "The demonstration model has activated a kidney-related context.",
    enabled: true,
    demoOnly: true
  },

  // GROUP 2 — MULTIPLE CONDITION INTERACTION RULES
  {
    id: "R004",
    name: "Diabetes and Kidney Interaction",
    requiredFacts: ["CONDITION:TYPE_2_DIABETES", "CONDITION:CHRONIC_KIDNEY_DISEASE"],
    conclusion: ["INFERENCE:DIABETES_KIDNEY_INTERACTION"],
    category: "CONDITION_INTERACTION",
    priority: 2,
    explanation: "Interaction detected between Diabetes and CKD.",
    enabled: true,
    demoOnly: true
  },
  {
    id: "R005",
    name: "Hypertension and Kidney Interaction",
    requiredFacts: ["CONDITION:HYPERTENSION", "CONDITION:CHRONIC_KIDNEY_DISEASE"],
    conclusion: ["INFERENCE:HYPERTENSION_KIDNEY_INTERACTION"],
    category: "CONDITION_INTERACTION",
    priority: 2,
    explanation: "Interaction detected between Hypertension and CKD.",
    enabled: true,
    demoOnly: true
  },
  {
    id: "R006",
    name: "Diabetes and Hypertension Interaction",
    requiredFacts: ["CONDITION:TYPE_2_DIABETES", "CONDITION:HYPERTENSION"],
    conclusion: ["INFERENCE:METABOLIC_CARDIOVASCULAR_CONTEXT"],
    category: "CONDITION_INTERACTION",
    priority: 2,
    explanation: "Interaction detected forming a metabolic-cardiovascular context.",
    enabled: true,
    demoOnly: true
  },
  {
    id: "R007",
    name: "Full Multimorbidity Context",
    requiredFacts: ["CONDITION:TYPE_2_DIABETES", "CONDITION:HYPERTENSION", "CONDITION:CHRONIC_KIDNEY_DISEASE"],
    conclusion: ["INFERENCE:COMPLEX_MULTIMORBIDITY_CONTEXT"],
    category: "CONDITION_INTERACTION",
    priority: 3,
    explanation: "High-level reasoning context formed by tri-morbidity.",
    enabled: true,
    demoOnly: true
  },

  // GROUP 3 — CONTEXT PROPAGATION RULES
  {
    id: "R008",
    name: "Diabetes + Kidney -> Enhanced Complexity",
    requiredFacts: ["INFERENCE:DIABETES_KIDNEY_INTERACTION", "INFERENCE:KIDNEY_CONTEXT_ACTIVE"],
    conclusion: ["INFERENCE:RENAL_METABOLIC_CONTEXT"],
    category: "CONTEXT_PROPAGATION",
    priority: 3,
    explanation: "Propagating context to a Renal-Metabolic domain.",
    enabled: true,
    demoOnly: true
  },
  {
    id: "R009",
    name: "Hypertension + Kidney -> Enhanced Complexity",
    requiredFacts: ["INFERENCE:HYPERTENSION_KIDNEY_INTERACTION", "INFERENCE:KIDNEY_CONTEXT_ACTIVE"],
    conclusion: ["INFERENCE:CARDIO_RENAL_CONTEXT"],
    category: "CONTEXT_PROPAGATION",
    priority: 3,
    explanation: "Propagating context to a Cardio-Renal domain.",
    enabled: true,
    demoOnly: true
  },
  {
    id: "R010",
    name: "Multiple Interaction Contexts",
    requiredFacts: ["INFERENCE:DIABETES_KIDNEY_INTERACTION", "INFERENCE:HYPERTENSION_KIDNEY_INTERACTION"],
    conclusion: ["INFERENCE:OVERLAPPING_INTERACTION_CONTEXT"],
    category: "CONTEXT_PROPAGATION",
    priority: 4,
    explanation: "Overlapping disease interactions increase reasoning density.",
    enabled: true,
    demoOnly: true
  },
  {
    id: "R011",
    name: "Complex Patient Context",
    requiredFacts: ["INFERENCE:COMPLEX_MULTIMORBIDITY_CONTEXT", "INFERENCE:OVERLAPPING_INTERACTION_CONTEXT"],
    conclusion: ["INFERENCE:HIGH_REASONING_COMPLEXITY"],
    category: "CONTEXT_PROPAGATION",
    priority: 5,
    explanation: "This is a system complexity indicator indicating dense logic paths.",
    enabled: true,
    demoOnly: true
  },

  // GROUP 4 — CREATININE DEMONSTRATION RULES
  {
    id: "R012",
    name: "Kidney Context + High Creatinine",
    requiredFacts: ["INFERENCE:KIDNEY_CONTEXT_ACTIVE", "LAB_HIGH:CREATININE"],
    conclusion: ["INFERENCE:CREATININE_KIDNEY_CONTEXT", "CLASSIFICATION:CONTEXT_DEPENDENT:CREATININE"],
    targetFinding: "CREATININE",
    category: "FINDING_INTERPRETATION",
    priority: 2,
    explanation: "Elevated creatinine is interpreted within the context of active kidney disease.",
    enabled: true,
    demoOnly: true
  },
  {
    id: "R013",
    name: "Diabetes-Kidney Context + High Creatinine",
    requiredFacts: ["INFERENCE:DIABETES_KIDNEY_INTERACTION", "LAB_HIGH:CREATININE"],
    conclusion: ["INFERENCE:CREATININE_MULTIPLE_CONTEXT_PATH"],
    targetFinding: "CREATININE",
    category: "FINDING_INTERPRETATION",
    priority: 3,
    explanation: "Creatinine elevation has a modeled path through diabetic kidney interactions.",
    enabled: true,
    demoOnly: true
  },
  {
    id: "R014",
    name: "Cardio-Renal Context + High Creatinine",
    requiredFacts: ["INFERENCE:CARDIO_RENAL_CONTEXT", "LAB_HIGH:CREATININE"],
    conclusion: ["INFERENCE:CREATININE_CARDIO_RENAL_CONTEXT"],
    targetFinding: "CREATININE",
    category: "FINDING_INTERPRETATION",
    priority: 3,
    explanation: "Creatinine elevation is evaluated within a cardio-renal context.",
    enabled: true,
    demoOnly: true
  },
  {
    id: "R015",
    name: "Creatinine Multiple Paths",
    requiredFacts: ["INFERENCE:CREATININE_MULTIPLE_CONTEXT_PATH", "INFERENCE:CREATININE_CARDIO_RENAL_CONTEXT"],
    conclusion: ["CLASSIFICATION:MULTI_FACTORIAL:CREATININE"],
    targetFinding: "CREATININE",
    category: "AGGREGATION",
    priority: 4,
    explanation: "Multiple converging reasoning paths result in a multi-factorial classification for elevated creatinine.",
    enabled: true,
    demoOnly: true
  },

  // GROUP 5 — POTASSIUM DEMONSTRATION RULES
  {
    id: "R016",
    name: "Kidney Context + High Potassium",
    requiredFacts: ["INFERENCE:KIDNEY_CONTEXT_ACTIVE", "LAB_HIGH:POTASSIUM"],
    conclusion: ["INFERENCE:POTASSIUM_KIDNEY_CONTEXT", "CLASSIFICATION:CONTEXT_DEPENDENT:POTASSIUM"],
    targetFinding: "POTASSIUM",
    category: "FINDING_INTERPRETATION",
    priority: 2,
    explanation: "Potassium interpreted in the context of kidney disease.",
    enabled: true,
    demoOnly: true
  },
  {
    id: "R017",
    name: "Complex Multimorbidity + High Potassium",
    requiredFacts: ["INFERENCE:COMPLEX_MULTIMORBIDITY_CONTEXT", "LAB_HIGH:POTASSIUM"],
    conclusion: ["INFERENCE:POTASSIUM_COMPLEX_CONTEXT"],
    targetFinding: "POTASSIUM",
    category: "FINDING_INTERPRETATION",
    priority: 3,
    explanation: "High potassium has a path through complex multimorbidity.",
    enabled: true,
    demoOnly: true
  },
  {
    id: "R018",
    name: "Cardio-Renal Context + High Potassium",
    requiredFacts: ["INFERENCE:CARDIO_RENAL_CONTEXT", "LAB_HIGH:POTASSIUM"],
    conclusion: ["INFERENCE:POTASSIUM_CARDIO_RENAL_CONTEXT"],
    targetFinding: "POTASSIUM",
    category: "FINDING_INTERPRETATION",
    priority: 3,
    explanation: "High potassium evaluated under cardio-renal context.",
    enabled: true,
    demoOnly: true
  },
  {
    id: "R019",
    name: "Potassium Multi-Factor Classification",
    requiredFacts: ["INFERENCE:POTASSIUM_COMPLEX_CONTEXT", "INFERENCE:POTASSIUM_CARDIO_RENAL_CONTEXT"],
    conclusion: ["CLASSIFICATION:MULTI_FACTORIAL:POTASSIUM"],
    targetFinding: "POTASSIUM",
    category: "AGGREGATION",
    priority: 4,
    explanation: "Multiple converging reasoning paths for hyperkalemia.",
    enabled: true,
    demoOnly: true
  },

  // GROUP 6 — GLUCOSE DEMONSTRATION RULES
  {
    id: "R020",
    name: "Diabetes Context + High Glucose",
    requiredFacts: ["INFERENCE:DIABETES_CONTEXT_ACTIVE", "LAB_HIGH:GLUCOSE"],
    conclusion: ["INFERENCE:GLUCOSE_KNOWN_CONDITION_CONTEXT", "CLASSIFICATION:CONTEXT_DEPENDENT:GLUCOSE"],
    targetFinding: "GLUCOSE",
    category: "FINDING_INTERPRETATION",
    priority: 2,
    explanation: "Elevated glucose interpreted via active diabetes context.",
    enabled: true,
    demoOnly: true
  },
  {
    id: "R021",
    name: "Complex Multimorbidity + High Glucose",
    requiredFacts: ["INFERENCE:COMPLEX_MULTIMORBIDITY_CONTEXT", "LAB_HIGH:GLUCOSE"],
    conclusion: ["INFERENCE:GLUCOSE_COMPLEX_CONTEXT"],
    targetFinding: "GLUCOSE",
    category: "FINDING_INTERPRETATION",
    priority: 3,
    explanation: "Glucose elevation intersects with multimorbidity.",
    enabled: true,
    demoOnly: true
  },
  {
    id: "R022",
    name: "Glucose Multiple Context",
    requiredFacts: ["INFERENCE:GLUCOSE_KNOWN_CONDITION_CONTEXT", "INFERENCE:GLUCOSE_COMPLEX_CONTEXT"],
    conclusion: ["CLASSIFICATION:PARTIALLY_EXPLAINED:GLUCOSE"],
    targetFinding: "GLUCOSE",
    category: "AGGREGATION",
    priority: 4,
    explanation: "Glucose elevation has multiple related contexts.",
    enabled: true,
    demoOnly: true
  },

  // GROUP 7 — MEDICATION CONTEXT RULES
  {
    id: "R023",
    name: "ACE Inhibitor Context",
    requiredFacts: ["INFERENCE:MEDICATION_CLASS:ACE_INHIBITOR"],
    conclusion: ["INFERENCE:RENAL_RELEVANT_MEDICATION_CONTEXT"],
    category: "MEDICATION_CONTEXT",
    priority: 1,
    explanation: "ACE Inhibitors are known to be renally relevant medications.",
    enabled: true,
    demoOnly: true
  },
  {
    id: "R024",
    name: "ARB Context",
    requiredFacts: ["INFERENCE:MEDICATION_CLASS:ARB"],
    conclusion: ["INFERENCE:RENAL_RELEVANT_MEDICATION_CONTEXT"],
    category: "MEDICATION_CONTEXT",
    priority: 1,
    explanation: "ARBs are known to be renally relevant medications.",
    enabled: true,
    demoOnly: true
  },
  {
    id: "R025",
    name: "Diuretic Context",
    requiredFacts: ["INFERENCE:MEDICATION_CLASS:DIURETIC"],
    conclusion: ["INFERENCE:FLUID_ELECTROLYTE_CONTEXT"],
    category: "MEDICATION_CONTEXT",
    priority: 1,
    explanation: "Diuretics introduce a fluid and electrolyte reasoning context.",
    enabled: true,
    demoOnly: true
  },
  {
    id: "R026",
    name: "Medication + Kidney Context",
    requiredFacts: ["INFERENCE:RENAL_RELEVANT_MEDICATION_CONTEXT", "INFERENCE:KIDNEY_CONTEXT_ACTIVE"],
    conclusion: ["INFERENCE:OVERLAPPING_TREATMENT_CONTEXT"],
    category: "MEDICATION_CONTEXT",
    priority: 3,
    explanation: "Treatment overlaps with known active kidney conditions.",
    enabled: true,
    demoOnly: true
  },
  {
    id: "R027",
    name: "Medication Context for Creatinine",
    requiredFacts: ["INFERENCE:OVERLAPPING_TREATMENT_CONTEXT", "LAB_HIGH:CREATININE"],
    conclusion: ["INFERENCE:CREATININE_TREATMENT_CONTEXT"],
    targetFinding: "CREATININE",
    category: "FINDING_INTERPRETATION",
    priority: 4,
    explanation: "Elevated creatinine interpreted alongside an overlapping treatment context.",
    enabled: true,
    demoOnly: true
  },
  {
    id: "R028",
    name: "Medication Context for Potassium",
    requiredFacts: ["INFERENCE:OVERLAPPING_TREATMENT_CONTEXT", "LAB_HIGH:POTASSIUM"],
    conclusion: ["INFERENCE:POTASSIUM_TREATMENT_CONTEXT"],
    targetFinding: "POTASSIUM",
    category: "FINDING_INTERPRETATION",
    priority: 4,
    explanation: "Hyperkalemia has a reasoning path through the current treatment context.",
    enabled: true,
    demoOnly: true
  },

  // GROUP 8 — SYMPTOM CONTEXT RULES
  {
    id: "R029",
    name: "Fatigue Context",
    requiredFacts: ["SYMPTOM:FATIGUE", "INFERENCE:COMPLEX_MULTIMORBIDITY_CONTEXT"],
    conclusion: ["INFERENCE:NON_SPECIFIC_SYMPTOM_CONTEXT"],
    category: "SYMPTOM_CONTEXT",
    priority: 2,
    explanation: "Fatigue is interpreted within the complex multimorbidity context.",
    enabled: true,
    demoOnly: true
  },
  {
    id: "R030",
    name: "Swelling Context",
    requiredFacts: ["SYMPTOM:SWELLING", "INFERENCE:KIDNEY_CONTEXT_ACTIVE"],
    conclusion: ["INFERENCE:RENAL_RELATED_SYMPTOM_CONTEXT"],
    category: "SYMPTOM_CONTEXT",
    priority: 2,
    explanation: "The demonstration model considers swelling connected to the active kidney context.",
    enabled: true,
    demoOnly: true
  },
  {
    id: "R031",
    name: "Multiple Symptom Context",
    requiredFacts: ["SYMPTOM:FATIGUE", "SYMPTOM:SWELLING", "INFERENCE:COMPLEX_MULTIMORBIDITY_CONTEXT"],
    conclusion: ["INFERENCE:MULTI_SOURCE_SYMPTOM_CONTEXT"],
    category: "SYMPTOM_CONTEXT",
    priority: 3,
    explanation: "Multiple symptoms aggregate in the presence of multimorbidity.",
    enabled: true,
    demoOnly: true
  },

  // GROUP 9 — MULTI-STEP REASONING RULES
  {
    id: "R032",
    name: "Overlapping Clinical Context",
    requiredFacts: ["INFERENCE:RENAL_METABOLIC_CONTEXT", "INFERENCE:CARDIO_RENAL_CONTEXT"],
    conclusion: ["INFERENCE:OVERLAPPING_SYSTEM_CONTEXT"],
    category: "CONTEXT_PROPAGATION",
    priority: 4,
    explanation: "Convergence of renal-metabolic and cardio-renal systems.",
    enabled: true,
    demoOnly: true
  },
  {
    id: "R033",
    name: "Complex Finding Environment",
    requiredFacts: ["INFERENCE:OVERLAPPING_SYSTEM_CONTEXT", "INFERENCE:HIGH_REASONING_COMPLEXITY"],
    conclusion: ["INFERENCE:COMPLEX_FINDING_INTERPRETATION_ENVIRONMENT"],
    category: "CONTEXT_PROPAGATION",
    priority: 5,
    explanation: "The simulation detects a highly complex environment for interpreting new findings.",
    enabled: true,
    demoOnly: true
  },
  {
    id: "R034",
    name: "Finding Under Complex Context",
    requiredFacts: ["INFERENCE:COMPLEX_FINDING_INTERPRETATION_ENVIRONMENT", "LAB_HIGH:CREATININE"],
    conclusion: ["CLASSIFICATION:INTERACTION_REQUIRES_REVIEW:CREATININE"],
    targetFinding: "CREATININE",
    category: "AGGREGATION",
    priority: 5,
    explanation: "Multiple modeled relationships converge on this finding, so the simulator should avoid presenting a single simple explanation.",
    enabled: true,
    demoOnly: true
  }
];
