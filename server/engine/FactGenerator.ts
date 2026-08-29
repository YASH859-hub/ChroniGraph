import { Fact, FactType, PatientData } from "../../shared/types";

export class BaseFact implements Fact {
  type: FactType;
  name: string;
  value?: string | number;

  constructor(type: FactType, name: string, value?: string | number) {
    this.type = type;
    this.name = name;
    this.value = value;
  }

  toString(): string {
    if (this.value !== undefined) {
      return `${this.type}:${this.name}:${this.value}`;
    }
    return `${this.type}:${this.name}`;
  }
}

export class FactGenerator {
  generateFacts(patient: PatientData): Fact[] {
    const facts: Fact[] = [];

    // Conditions
    patient.conditions.forEach(c => {
      facts.push(new BaseFact("CONDITION", c));
    });

  // Medications
    patient.medications.forEach(m => {
      const normalizedMed = m.toUpperCase().replace(/\s+/g, "_");
      facts.push(new BaseFact("MEDICATION", normalizedMed));
      
      // Simple class mapping for demo
      if (["LISINOPRIL", "RAMIPRIL", "ENALAPRIL"].includes(normalizedMed)) {
        facts.push(new BaseFact("INFERENCE", "MEDICATION_CLASS:ACE_INHIBITOR"));
      }
      if (["LOSARTAN", "VALSARTAN"].includes(normalizedMed)) {
        facts.push(new BaseFact("INFERENCE", "MEDICATION_CLASS:ARB"));
      }
      if (["HYDROCHLOROTHIAZIDE", "FUROSEMIDE", "CHLORTHALIDONE"].includes(normalizedMed)) {
        facts.push(new BaseFact("INFERENCE", "MEDICATION_CLASS:DIURETIC"));
      }
    });

    // Symptoms
    patient.symptoms.forEach(s => {
      facts.push(new BaseFact("SYMPTOM", s.toUpperCase().replace(/\s+/g, "_")));
    });

    // Labs
    patient.labValues.forEach(lab => {
      const name = lab.name.toUpperCase().replace(/\s+/g, "_");
      if (lab.value > lab.normalMax) {
        facts.push(new BaseFact("LAB_HIGH", name));
      } else if (lab.value < lab.normalMin) {
        facts.push(new BaseFact("LAB_LOW", name));
      } else {
        facts.push(new BaseFact("LAB_NORMAL", name));
      }
    });

    return facts;
  }
}
