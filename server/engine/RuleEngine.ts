import { Fact, FactType, Rule, RuleMatch, Inference } from "../../shared/types";
import { BaseFact } from "./FactGenerator";

export class RuleEngine {
  private rules: Rule[];

  constructor(rules: Rule[]) {
    this.rules = rules.filter(r => r.enabled);
  }

  evaluate(initialFacts: Fact[]): { finalFacts: Fact[], triggeredRules: RuleMatch[], inferences: Inference[] } {
    let facts = [...initialFacts];
    let factStrings = new Set(facts.map(f => f.toString()));
    const triggeredRules: RuleMatch[] = [];
    const inferences: Inference[] = [];
    
    // Convert initial facts to inferences of depth 0
    initialFacts.forEach((f, i) => {
      inferences.push({
        id: `INF-BASE-${i}`,
        fact: f.toString(),
        sourceRuleId: "BASE",
        parentFacts: [],
        parentInferenceIds: [],
        reasoningDepth: 0,
        explanation: "Original patient data"
      });
    });

    let changed = true;
    let iterations = 0;
    const MAX_ITERATIONS = 50;

    while (changed && iterations < MAX_ITERATIONS) {
      changed = false;
      iterations++;

      for (const rule of this.rules) {
        // Check if rule already triggered
        if (triggeredRules.find(r => r.rule.id === rule.id)) continue;

        // Check if all required facts are present
        const hasAllRequired = rule.requiredFacts.every(req => factStrings.has(req));

        if (hasAllRequired) {
          triggeredRules.push({
            rule,
            supportingFacts: [...rule.requiredFacts]
          });
          
          // Calculate max depth of parent facts
          let maxParentDepth = 0;
          const parentInferenceIds: string[] = [];
          for (const req of rule.requiredFacts) {
            const reqInf = inferences.find(inf => inf.fact === req);
            if (reqInf) {
              parentInferenceIds.push(reqInf.id);
              if (reqInf.reasoningDepth > maxParentDepth) {
                maxParentDepth = reqInf.reasoningDepth;
              }
            }
          }
          
          const newDepth = maxParentDepth + 1;

          // Generate inferences for all conclusions
          for (const conclusion of rule.conclusion) {
            const parts = conclusion.split(":");
            const type = parts[0] as FactType;
            const name = parts.slice(1).join(":");
            
            const newFact = new BaseFact(type, name);
            const newFactStr = newFact.toString();
            
            if (!factStrings.has(newFactStr)) {
              facts.push(newFact);
              factStrings.add(newFactStr);
              changed = true;
              
              inferences.push({
                id: `INF-${rule.id}-${inferences.length}`,
                fact: newFactStr,
                sourceRuleId: rule.id,
                parentFacts: [...rule.requiredFacts],
                parentInferenceIds,
                targetFinding: rule.targetFinding,
                reasoningDepth: newDepth,
                explanation: rule.explanation
              });
            }
          }
        }
      }
    }

    // Dynamic Aggregation & Conflict Detection (R035 - R039)
    // Find all abnormal labs
    const abnormalLabs = initialFacts.filter(f => f.type === "LAB_HIGH" || f.type === "LAB_LOW").map(f => f.name);
    
    abnormalLabs.forEach(lab => {
        // Find all inferences that target this lab
        const labInferences = inferences.filter(inf => inf.targetFinding === lab);
        
        // Count independent reasoning paths (heuristically based on specific context inferences)
        const pathInferences = labInferences.filter(inf => inf.fact.startsWith("INFERENCE:") && inf.fact.endsWith("_CONTEXT") && !inf.fact.includes("CLASSIFICATION"));
        const reasoningPathCount = pathInferences.length;
        
        const classifications = labInferences.filter(inf => inf.fact.startsWith("INFERENCE:CLASSIFICATION:")).map(inf => inf.fact.split(":")[2]);
        const uniqueClassifications = new Set(classifications);

        if (reasoningPathCount === 0 && uniqueClassifications.size === 0) {
            // R035: Unresolved
            const id = "R035";
            const factStr = `INFERENCE:CLASSIFICATION:UNRESOLVED:${lab}`;
            if (!factStrings.has(factStr)) {
                facts.push(new BaseFact("INFERENCE", `CLASSIFICATION:UNRESOLVED:${lab}`));
                factStrings.add(factStr);
                
                // create a rule match for R035
                const fakeRule: Rule = {
                    id, name: "No Matching Context", requiredFacts: [`LAB_HIGH:${lab}`], conclusion: [`CLASSIFICATION:UNRESOLVED:${lab}`], targetFinding: lab, category: "AGGREGATION", priority: 1, explanation: "The current demonstration knowledge base does not contain a modeled reasoning path for this observation.", enabled: true, demoOnly: true
                };
                triggeredRules.push({ rule: fakeRule, supportingFacts: [`LAB_HIGH:${lab}`] });
                
                const parentReq = inferences.find(i => i.fact === `LAB_HIGH:${lab}` || i.fact === `LAB_LOW:${lab}`);
                
                inferences.push({
                    id: `INF-${id}-${inferences.length}`, fact: factStr, sourceRuleId: id, parentFacts: parentReq ? [parentReq.fact] : [], parentInferenceIds: parentReq ? [parentReq.id] : [], targetFinding: lab, reasoningDepth: (parentReq?.reasoningDepth || 0) + 1, explanation: fakeRule.explanation
                });
            }
        }

        if (uniqueClassifications.size > 1 && !uniqueClassifications.has("INTERACTION_REQUIRES_REVIEW")) {
            // R036: Conflicting Classifications
            const id = "R036";
            const factStr = `INFERENCE:CLASSIFICATION:INTERACTION_REQUIRES_REVIEW:${lab}`;
            if (!factStrings.has(factStr)) {
                facts.push(new BaseFact("INFERENCE", `CLASSIFICATION:INTERACTION_REQUIRES_REVIEW:${lab}`));
                factStrings.add(factStr);
                
                const fakeRule: Rule = {
                    id, name: "Conflicting Classifications", requiredFacts: [], conclusion: [factStr], targetFinding: lab, category: "CONFLICT_DETECTION", priority: 4, explanation: "Multiple conflicting classifications exist for this finding.", enabled: true, demoOnly: true
                };
                triggeredRules.push({ rule: fakeRule, supportingFacts: labInferences.map(i => i.fact) });
                
                inferences.push({
                    id: `INF-${id}-${inferences.length}`, fact: factStr, sourceRuleId: id, parentFacts: [], parentInferenceIds: labInferences.filter(i => i.fact.includes("CLASSIFICATION")).map(i => i.id), targetFinding: lab, reasoningDepth: Math.max(...labInferences.map(i=>i.reasoningDepth), 0) + 1, explanation: fakeRule.explanation
                });
            }
        }
        
        if (reasoningPathCount >= 2 && !uniqueClassifications.has("MULTI_FACTORIAL") && !uniqueClassifications.has("INTERACTION_REQUIRES_REVIEW")) {
            // R038: Multi-Factor Aggregation
            const id = "R038";
            const factStr = `INFERENCE:CLASSIFICATION:MULTI_FACTORIAL:${lab}`;
            if (!factStrings.has(factStr)) {
                facts.push(new BaseFact("INFERENCE", `CLASSIFICATION:MULTI_FACTORIAL:${lab}`));
                factStrings.add(factStr);
                const fakeRule: Rule = {
                    id, name: "Multi-Factor Aggregation", requiredFacts: [], conclusion: [factStr], targetFinding: lab, category: "AGGREGATION", priority: 3, explanation: `Finding has ${reasoningPathCount} independent reasoning paths.`, enabled: true, demoOnly: true
                };
                triggeredRules.push({ rule: fakeRule, supportingFacts: pathInferences.map(i => i.fact) });
                inferences.push({
                    id: `INF-${id}-${inferences.length}`, fact: factStr, sourceRuleId: id, parentFacts: [], parentInferenceIds: pathInferences.map(i => i.id), targetFinding: lab, reasoningDepth: Math.max(...pathInferences.map(i=>i.reasoningDepth), 0) + 1, explanation: fakeRule.explanation
                });
            }
        }
        
        if (reasoningPathCount >= 3) {
            // R039: High Complexity Aggregation
            const id = "R039";
            const factStr = `INFERENCE:HIGH_INTERACTION_DENSITY`;
            if (!factStrings.has(factStr)) {
                facts.push(new BaseFact("INFERENCE", `HIGH_INTERACTION_DENSITY`));
                factStrings.add(factStr);
                const fakeRule: Rule = {
                    id, name: "High Complexity Aggregation", requiredFacts: [], conclusion: [factStr], category: "AGGREGATION", priority: 5, explanation: `System detected ${reasoningPathCount} intersecting reasoning paths indicating high logical density.`, enabled: true, demoOnly: true
                };
                triggeredRules.push({ rule: fakeRule, supportingFacts: pathInferences.map(i => i.fact) });
                inferences.push({
                    id: `INF-${id}-${inferences.length}`, fact: factStr, sourceRuleId: id, parentFacts: [], parentInferenceIds: pathInferences.map(i => i.id), reasoningDepth: Math.max(...pathInferences.map(i=>i.reasoningDepth), 0) + 1, explanation: fakeRule.explanation
                });
            }
        }
    });

    return { finalFacts: facts, triggeredRules, inferences };
  }
}
