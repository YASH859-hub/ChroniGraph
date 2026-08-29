import { AnalysisResult, PatientData, Rule } from "../../shared/types";
import { DependencyGraphGenerator } from "./DependencyGraph";
import { FactGenerator } from "./FactGenerator";
import { InteractionAnalyzer } from "./InteractionAnalyzer";
import { RuleEngine } from "./RuleEngine";

export class ExplanationEngine {
  constructor(private rules: Rule[]) {}

  analyze(patient: PatientData): AnalysisResult {
    const factGen = new FactGenerator();
    const ruleEng = new RuleEngine(this.rules);
    const analyzer = new InteractionAnalyzer();
    const graphGen = new DependencyGraphGenerator();

    const initialFacts = factGen.generateFacts(patient);
    const { finalFacts, triggeredRules, inferences } = ruleEng.evaluate(initialFacts);
    const findings = analyzer.analyze(patient, finalFacts, triggeredRules, inferences);
    
    const graph = graphGen.generate(patient, inferences, findings);

    // Calculate complexity: Number of findings with MULTI_FACTORIAL or REQUIRES_REVIEW + ratio of triggered rules
    let complexity = triggeredRules.length;
    findings.forEach(f => {
      if (f.status === "MULTI_FACTORIAL" || f.status === "INTERACTION_REQUIRES_REVIEW") {
        complexity += 2;
      }
    });

    return {
      analysisId: `ANA-${Math.floor(Math.random() * 10000)}`,
      patientId: patient.patientId,
      findings,
      allGeneratedFacts: finalFacts.map(f => f.toString()),
      allTriggeredRules: triggeredRules.map(rm => rm.rule),
      complexity,
      graph
    };
  }
}
