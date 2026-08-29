import { AnalyzedFinding, Fact, FindingClassification, Priority, PatientData, RuleMatch, Inference } from "../../shared/types";

export class InteractionAnalyzer {
  analyze(patient: PatientData, facts: Fact[], ruleMatches: RuleMatch[], inferences: Inference[]): AnalyzedFinding[] {
    const findings: AnalyzedFinding[] = [];

    // Filter to abnormal labs
    const abnormalLabs = patient.labValues.filter(l => l.value > l.normalMax || l.value < l.normalMin);

    for (const lab of abnormalLabs) {
      const labName = lab.name.toUpperCase().replace(/\s+/g, "_");
      
      // Find rules that target this finding
      const relevantMatches = ruleMatches.filter(rm => rm.rule.targetFinding === labName);
      
      // Look for classification facts specific to this lab (e.g. INFERENCE:CLASSIFICATION:MULTI_FACTORIAL:CREATININE)
      const labClassifications = facts
        .map(f => f.toString())
        .filter(fStr => fStr.startsWith("INFERENCE:CLASSIFICATION:") && fStr.endsWith(`:${labName}`));
      
      // Also look for non-specific ones if needed, but our rules will target findings
      const classifications = new Set<string>();
      labClassifications.forEach(lc => {
        const parts = lc.split(":");
        // INFERENCE:CLASSIFICATION:STATUS:LAB
        if (parts.length >= 4) {
          classifications.add(parts[2]);
        }
      });

      let status: FindingClassification = "UNEXPLAINED";
      let reviewPriority: Priority = "LOW";
      const explanations: string[] = [];
      const triggeredRules = relevantMatches.map(rm => rm.rule);
      
      // Gather all supporting facts uniquely
      const supportingFactsSet = new Set<string>();
      relevantMatches.forEach(rm => rm.supportingFacts.forEach(sf => supportingFactsSet.add(sf)));
      const supportingFacts = Array.from(supportingFactsSet);

      if (classifications.size === 0) {
        status = "UNEXPLAINED";
        reviewPriority = "HIGH";
        explanations.push("The current demonstration knowledge base does not contain a modeled reasoning path for this observation.");
      } else if (classifications.size === 1) {
        status = Array.from(classifications)[0] as FindingClassification;
        // Priority could be pulled from highest rule
        const maxPriority = Math.max(...triggeredRules.map(r => r.priority), 0);
        // Map numbers 1-5 to Priority string
        if (maxPriority <= 1) reviewPriority = "LOW";
        else if (maxPriority === 2) reviewPriority = "MODERATE";
        else if (maxPriority <= 4) reviewPriority = "HIGH";
        else reviewPriority = "CRITICAL";
        
        triggeredRules.forEach(r => explanations.push(r.explanation));
      } else {
        // Conflicting
        if (classifications.has("INTERACTION_REQUIRES_REVIEW")) {
            status = "INTERACTION_REQUIRES_REVIEW";
            reviewPriority = "CRITICAL";
        } else {
            status = "INTERACTION_REQUIRES_REVIEW";
            reviewPriority = "CRITICAL";
        }
        explanations.push("Multiple conflicting classifications found. Review reasoning paths.");
        triggeredRules.forEach(r => explanations.push(r.explanation));
      }
      
      // Fallback if there are rules but no classification fact generated:
      if (classifications.size === 0 && relevantMatches.length > 0) {
          status = "PARTIALLY_EXPLAINED";
          triggeredRules.forEach(r => explanations.push(r.explanation));
      }

      findings.push({
        findingName: lab.name,
        observedValue: lab.value,
        status,
        explanations,
        triggeredRules,
        supportingFacts,
        reviewPriority
      });
    }

    return findings;
  }
}
