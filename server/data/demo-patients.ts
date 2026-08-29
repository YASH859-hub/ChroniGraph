import { PatientData } from "../../shared/types";

export const DEMO_PATIENTS: PatientData[] = [
  {
    patientId: "DEMO-001", // Case 1: Single condition
    conditions: ["TYPE_2_DIABETES"],
    medications: ["Metformin"],
    symptoms: [],
    labValues: [
      { name: "GLUCOSE", value: 160, unit: "mg/dL", normalMin: 70, normalMax: 100 },
      { name: "CREATININE", value: 0.9, unit: "mg/dL", normalMin: 0.6, normalMax: 1.3 }
    ]
  },
  {
    patientId: "DEMO-002", // Case 2: Diabetes + high glucose context
    conditions: ["TYPE_2_DIABETES"],
    medications: ["Glipizide"],
    symptoms: ["Thirst"],
    labValues: [
      { name: "GLUCOSE", value: 180, unit: "mg/dL", normalMin: 70, normalMax: 100 },
    ]
  },
  {
    patientId: "DEMO-003", // Case 3: CKD + elevated creatinine context
    conditions: ["CHRONIC_KIDNEY_DISEASE"],
    medications: ["Lisinopril"],
    symptoms: ["Fatigue"],
    labValues: [
      { name: "CREATININE", value: 2.1, unit: "mg/dL", normalMin: 0.6, normalMax: 1.3 },
      { name: "POTASSIUM", value: 4.5, unit: "mmol/L", normalMin: 3.5, normalMax: 5.0 }
    ]
  },
  {
    patientId: "DEMO-004", // Case 4: Diabetes + hypertension + CKD
    conditions: ["TYPE_2_DIABETES", "HYPERTENSION", "CHRONIC_KIDNEY_DISEASE"],
    medications: ["Lisinopril", "Metformin"],
    symptoms: ["Edema"],
    labValues: [
      { name: "CREATININE", value: 2.4, unit: "mg/dL", normalMin: 0.6, normalMax: 1.3 },
      { name: "POTASSIUM", value: 5.4, unit: "mmol/L", normalMin: 3.5, normalMax: 5.0 },
      { name: "GLUCOSE", value: 145, unit: "mg/dL", normalMin: 70, normalMax: 100 }
    ]
  },
  {
    patientId: "DEMO-005", // Case 5: Unresolved finding
    conditions: ["HYPERTENSION"],
    medications: ["Amlodipine"],
    symptoms: [],
    labValues: [
      { name: "CALCIUM", value: 11.2, unit: "mg/dL", normalMin: 8.5, normalMax: 10.2 } // Unresolved
    ]
  }
];
