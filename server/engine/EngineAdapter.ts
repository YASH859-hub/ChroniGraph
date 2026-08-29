import { Rule } from "../../shared/types";
import { ExplanationEngine } from "./ExplanationEngine";

export interface ReasoningEngineAdapter {
  analyze(patient: any): Promise<any> | any;
}

export function createReasoningEngine(rules: Rule[]): ReasoningEngineAdapter {
  return new ExplanationEngine(rules);
}
