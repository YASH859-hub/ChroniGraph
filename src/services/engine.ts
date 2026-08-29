import { v4 as uuidv4 } from 'uuid';
import { Case, Rule, Inference, Finding, InformationGap, CaseAnalysis, FindingStatus } from '../shared/types';
import { KNOWLEDGE_BASE } from '../shared/knowledge';

export class ReasoningEngine {
  private rules: Rule[] = KNOWLEDGE_BASE;
  
  public analyze(patientCase: Case): CaseAnalysis {
    const initialFacts = new Set<string>();
    const inferences: Inference[] = [];
    const gaps: InformationGap[] = [];
    
    // 1. Generate Initial Facts from Case Data
    patientCase.conditions.forEach(c => initialFacts.add(`CONDITION:${c.replace(/\s+/g, '_')}`));
    
    patientCase.medications.forEach(m => {
      initialFacts.add(`MED_CLASS:${m.medClass.replace(/\s+/g, '_')}`);
      if (!m.startDate) {
        initialFacts.add(`GAP:Medication_Start_Date_Missing`);
        gaps.push({
          id: uuidv4(),
          entityType: 'MEDICATION',
          entityId: m.id,
          description: `Missing start date for ${m.name} (${m.medClass})`,
          impact: 'Prevents timeline correlation with laboratory changes.'
        });
      }
    });

    patientCase.symptoms.forEach(s => initialFacts.add(`SYMPTOM:${s.name.replace(/\s+/g, '_')}`));

    patientCase.observations.forEach(o => {
      // Evaluate value against reference ranges
      if (o.referenceMax !== undefined && o.value > o.referenceMax) {
        initialFacts.add(`OBSERVATION:${o.name}:HIGH`);
      } else if (o.referenceMin !== undefined && o.value < o.referenceMin) {
        initialFacts.add(`OBSERVATION:${o.name}:LOW`);
      } else {
        initialFacts.add(`OBSERVATION:${o.name}:NORMAL`);
      }

      // Simple trend analysis if history exists
      if (o.history && o.history.length > 0) {
        const sortedHistory = [...o.history].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
        const oldest = sortedHistory[0];
        if (o.value > oldest.value * 1.1) {
          initialFacts.add(`TREND:${o.name}:INCREASING`);
        } else if (o.value < oldest.value * 0.9) {
          initialFacts.add(`TREND:${o.name}:DECREASING`);
        } else {
          initialFacts.add(`TREND:${o.name}:STABLE`);
        }
      } else {
         initialFacts.add(`GAP:Missing_History_${o.name}`);
         gaps.push({
           id: uuidv4(),
           entityType: 'OBSERVATION',
           entityId: o.id,
           description: `No historical data for ${o.name}`,
           impact: 'Limits ability to determine if finding is acute or chronic.'
         });
      }
    });

    // 2. Forward Chaining Loop
    let facts = new Set(initialFacts);
    let factsAdded = true;
    let iteration = 0;
    
    // Map of fact -> Inference that generated it
    const factSourceMap = new Map<string, Inference>();
    
    while (factsAdded && iteration < 20) { // Safety limit
      factsAdded = false;
      iteration++;
      
      for (const rule of this.rules) {
        // Check if all required facts are present
        const conditionsMet = rule.requiredFacts.every(f => facts.has(f));
        
        if (conditionsMet) {
          // Add generated facts
          for (const generatedFact of rule.generatedFacts) {
            if (!facts.has(generatedFact)) {
              facts.add(generatedFact);
              factsAdded = true;
              
              // Determine depth based on parents
              let maxDepth = 0;
              rule.requiredFacts.forEach(rf => {
                const source = factSourceMap.get(rf);
                if (source && source.reasoningDepth > maxDepth) {
                  maxDepth = source.reasoningDepth;
                }
              });

              const inference: Inference = {
                id: uuidv4(),
                fact: generatedFact,
                sourceRule: rule.id,
                parentFacts: rule.requiredFacts,
                reasoningDepth: maxDepth + 1,
                timestamp: Date.now()
              };
              inferences.push(inference);
              factSourceMap.set(generatedFact, inference);
            }
          }
        }
      }
    }

    // 3. Synthesize Findings
    const findings: Finding[] = [];
    
    patientCase.observations.forEach(obs => {
      // Find all generated facts relating to this observation or general statuses
      const relatedInferences = inferences.filter(inf => 
        inf.parentFacts.some(pf => pf.includes(obs.name)) || 
        inf.fact.includes(obs.name)
      );

      if (relatedInferences.length > 0) {
        const statuses = new Set<FindingStatus>();
        const interpretations = new Set<string>();
        const reasoningPaths: string[][] = [];
        const missingInfo = new Set<string>();

        relatedInferences.forEach(inf => {
          if (inf.fact.startsWith('FINDING_STATUS:')) {
            statuses.add(inf.fact.replace('FINDING_STATUS:', '') as FindingStatus);
          }
          if (inf.fact.startsWith('CONTEXT:')) {
            interpretations.add(inf.fact.replace('CONTEXT:', '').replace(/_/g, ' '));
          }
          // Build a basic path
          reasoningPaths.push([inf.sourceRule, inf.fact]);
          
          const rule = this.rules.find(r => r.id === inf.sourceRule);
          if (rule && rule.category === 'Information Gap Detection') {
             missingInfo.add(rule.explanation);
          }
        });

        // Determine final primary status
        let finalStatus: FindingStatus = 'CONTEXT_IDENTIFIED';
        if (statuses.has('REQUIRES_HUMAN_REVIEW')) finalStatus = 'REQUIRES_HUMAN_REVIEW';
        else if (statuses.has('CONFLICTING_MODEL_PATHS')) finalStatus = 'CONFLICTING_MODEL_PATHS';
        else if (statuses.has('MULTIPLE_INTERACTION_PATHS')) finalStatus = 'MULTIPLE_INTERACTION_PATHS';
        else if (statuses.has('INFORMATION_INCOMPLETE')) finalStatus = 'INFORMATION_INCOMPLETE';
        else if (statuses.has('MEDICATION_CONTEXT_PRESENT')) finalStatus = 'MEDICATION_CONTEXT_PRESENT';
        else if (statuses.has('TREND_REQUIRES_CONTEXT')) finalStatus = 'TREND_REQUIRES_CONTEXT';

        findings.push({
          id: uuidv4(),
          observationId: obs.id,
          title: obs.name,
          status: finalStatus,
          interpretations: Array.from(interpretations),
          reasoningPaths,
          supportingEvidence: relatedInferences.flatMap(i => i.parentFacts),
          missingInformation: Array.from(missingInfo),
          conflicts: statuses.has('CONFLICTING_MODEL_PATHS') ? ['Multiple overlapping contexts found'] : [],
          reviewStatus: 'PENDING'
        });
      }
    });

    // 4. Calculate Priority & Synthesis
    let priority: CaseAnalysis['priority'] = 'Low Complexity';
    if (patientCase.conditions.length > 2) priority = 'Moderate Interaction';
    if (findings.some(f => f.status === 'MULTIPLE_INTERACTION_PATHS' || f.status === 'REQUIRES_HUMAN_REVIEW')) priority = 'Complex Interaction';
    if (gaps.length > 2) priority = 'Multiple Unresolved Factors';

    const synthesis = `This case involves ${patientCase.conditions.length} condition(s) and ${patientCase.medications.length} medication(s). The engine generated ${inferences.length} inference steps across ${iteration} reasoning cycles. ${findings.length} finding(s) require contextual review, with ${gaps.length} information gap(s) identified limiting further interpretation.`;

    return {
      inferences,
      findings,
      gaps,
      synthesis,
      priority,
      timestamp: new Date().toISOString()
    };
  }
}

export const engine = new ReasoningEngine();
