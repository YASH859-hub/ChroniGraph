import { PatientData, AnalysisResult, Rule } from "../../shared/types";

const API_URL = "/api";

export async function checkHealth() {
  const res = await fetch(`${API_URL}/health`);
  return res.json();
}

export async function getDemoPatients(): Promise<PatientData[]> {
  const res = await fetch(`${API_URL}/demo-patients`);
  return res.json();
}

export async function getRules(): Promise<Rule[]> {
  const res = await fetch(`${API_URL}/rules`);
  return res.json();
}

export async function analyzePatient(data: PatientData): Promise<AnalysisResult> {
  const res = await fetch(`${API_URL}/analyze`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data)
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error || "Failed to analyze patient");
  }
  return res.json();
}
