# ChroniGraph Demo Patient Cases

This document provides 10 distinct patient scenarios designed to test the limits and capabilities of the ChroniGraph forward-chaining reasoning engine. You can copy these objects directly into `server/data/demo-patients.ts` or use them as JSON payloads for the `/api/analyze` endpoint.

## 1. Single Condition Baseline (Uncomplicated)
**Focus**: Basic interpretation of a single disease context.
**Expected Engine Behavior**: Links elevated glucose directly to the Type 2 Diabetes context.
```json
{
  "patientId": "DEMO-001",
  "conditions": ["TYPE_2_DIABETES"],
  "medications": ["Metformin"],
  "symptoms": ["Thirst"],
  "labValues": [
    { "name": "GLUCOSE", "value": 160, "unit": "mg/dL", "normalMin": 70, "normalMax": 100 }
  ]
}
```

## 2. Dual Morbidity (Cardio-Metabolic)
**Focus**: Simple interaction between two common chronic conditions without severe end-organ damage.
**Expected Engine Behavior**: Triggers metabolic-cardiovascular context rules.
```json
{
  "patientId": "DEMO-002",
  "conditions": ["TYPE_2_DIABETES", "HYPERTENSION"],
  "medications": ["Metformin", "Amlodipine"],
  "symptoms": [],
  "labValues": [
    { "name": "GLUCOSE", "value": 145, "unit": "mg/dL", "normalMin": 70, "normalMax": 100 },
    { "name": "CREATININE", "value": 0.9, "unit": "mg/dL", "normalMin": 0.6, "normalMax": 1.3 }
  ]
}
```

## 3. Cardio-Renal Interaction (Complex Interaction)
**Focus**: Advanced context mapping where medications (ACE Inhibitors) and conditions overlap.
**Expected Engine Behavior**: Identifies Lisinopril as a renally relevant medication and maps elevated potassium and creatinine to the cardio-renal context.
```json
{
  "patientId": "DEMO-003",
  "conditions": ["HYPERTENSION", "CHRONIC_KIDNEY_DISEASE"],
  "medications": ["Lisinopril"],
  "symptoms": ["Fatigue", "Swelling"],
  "labValues": [
    { "name": "CREATININE", "value": 2.1, "unit": "mg/dL", "normalMin": 0.6, "normalMax": 1.3 },
    { "name": "POTASSIUM", "value": 5.2, "unit": "mmol/L", "normalMin": 3.5, "normalMax": 5.0 }
  ]
}
```

## 4. Tri-Morbidity / High Logic Density
**Focus**: Testing the `MULTI_FACTORIAL` and `HIGH_INTERACTION_DENSITY` aggregation rules.
**Expected Engine Behavior**: Multiple rules fire simultaneously. Laboratory abnormalities are classified as multi-factorial due to converging physiological pathways.
```json
{
  "patientId": "DEMO-004",
  "conditions": ["TYPE_2_DIABETES", "HYPERTENSION", "CHRONIC_KIDNEY_DISEASE"],
  "medications": ["Lisinopril", "Metformin", "Furosemide"],
  "symptoms": ["Edema"],
  "labValues": [
    { "name": "CREATININE", "value": 2.4, "unit": "mg/dL", "normalMin": 0.6, "normalMax": 1.3 },
    { "name": "POTASSIUM", "value": 5.4, "unit": "mmol/L", "normalMin": 3.5, "normalMax": 5.0 },
    { "name": "GLUCOSE", "value": 155, "unit": "mg/dL", "normalMin": 70, "normalMax": 100 }
  ]
}
```

## 5. Unresolved Finding (Out of Bounds)
**Focus**: Testing the engine's failure-to-resolve fallback rules.
**Expected Engine Behavior**: The engine should flag high calcium as `UNRESOLVED` because there are no matching rules connecting hypertension to hypercalcemia.
```json
{
  "patientId": "DEMO-005",
  "conditions": ["HYPERTENSION"],
  "medications": ["Amlodipine"],
  "symptoms": [],
  "labValues": [
    { "name": "CALCIUM", "value": 11.2, "unit": "mg/dL", "normalMin": 8.5, "normalMax": 10.2 }
  ]
}
```

## 6. Diuretic-Induced Imbalance
**Focus**: Medication as a primary context generator.
**Expected Engine Behavior**: Hydrochlorothiazide triggers the fluid/electrolyte context. Low potassium should be linked to the diuretic medication class.
```json
{
  "patientId": "DEMO-006",
  "conditions": ["HYPERTENSION"],
  "medications": ["Hydrochlorothiazide"],
  "symptoms": ["Muscle Cramps"],
  "labValues": [
    { "name": "POTASSIUM", "value": 3.1, "unit": "mmol/L", "normalMin": 3.5, "normalMax": 5.0 }
  ]
}
```

## 7. ARB Medication Context with Subclinical Organ Stress
**Focus**: Using an ARB instead of an ACE Inhibitor to verify medication class grouping.
**Expected Engine Behavior**: Losartan triggers the renally-relevant medication rules exactly like an ACE inhibitor.
```json
{
  "patientId": "DEMO-007",
  "conditions": ["TYPE_2_DIABETES"],
  "medications": ["Losartan"],
  "symptoms": ["Fatigue"],
  "labValues": [
    { "name": "CREATININE", "value": 1.4, "unit": "mg/dL", "normalMin": 0.6, "normalMax": 1.3 },
    { "name": "GLUCOSE", "value": 150, "unit": "mg/dL", "normalMin": 70, "normalMax": 100 }
  ]
}
```

## 8. Multi-Source Symptom Aggregation
**Focus**: Verifying that multiple symptoms interacting with a multimorbidity state yield the `MULTI_SOURCE_SYMPTOM_CONTEXT`.
**Expected Engine Behavior**: The engine should aggregate "Fatigue" and "Swelling" under a complex multimorbidity inference rather than treating them as isolated issues.
```json
{
  "patientId": "DEMO-008",
  "conditions": ["TYPE_2_DIABETES", "HYPERTENSION"],
  "medications": ["Ramipril"],
  "symptoms": ["Fatigue", "Swelling", "Dizziness"],
  "labValues": [
    { "name": "POTASSIUM", "value": 4.8, "unit": "mmol/L", "normalMin": 3.5, "normalMax": 5.0 }
  ]
}
```

## 9. Hypoglycemic Event (Low Lab Value)
**Focus**: Testing the `LAB_LOW` fact generation rather than `LAB_HIGH`.
**Expected Engine Behavior**: Glipizide and Diabetes context should attempt to evaluate the low glucose reading. 
```json
{
  "patientId": "DEMO-009",
  "conditions": ["TYPE_2_DIABETES"],
  "medications": ["Glipizide"],
  "symptoms": ["Sweating", "Tremors"],
  "labValues": [
    { "name": "GLUCOSE", "value": 55, "unit": "mg/dL", "normalMin": 70, "normalMax": 100 }
  ]
}
```

## 10. Heavy Symptom Burden, Normal Labs
**Focus**: Ensuring the graph renders beautifully when there are no laboratory inferences, relying purely on condition and symptom overlaps.
**Expected Engine Behavior**: Creates a clean dependency graph connecting the conditions directly to the symptom presentation without laboratory mediation.
```json
{
  "patientId": "DEMO-010",
  "conditions": ["CHRONIC_KIDNEY_DISEASE"],
  "medications": [],
  "symptoms": ["Fatigue", "Nausea", "Swelling"],
  "labValues": [
    { "name": "CREATININE", "value": 1.2, "unit": "mg/dL", "normalMin": 0.6, "normalMax": 1.3 },
    { "name": "POTASSIUM", "value": 4.2, "unit": "mmol/L", "normalMin": 3.5, "normalMax": 5.0 }
  ]
}
```
