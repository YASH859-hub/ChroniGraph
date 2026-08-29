import { AnalyzedFinding, GraphData, PatientData, Inference } from "../../shared/types";

export class DependencyGraphGenerator {
  generate(patient: PatientData, inferences: Inference[], findings: AnalyzedFinding[]): GraphData {
    const data: GraphData = { nodes: [], edges: [] };
    const nodeIds = new Set<string>();

    const addNode = (id: string, type: any, label: string, extraData?: any) => {
      if (!nodeIds.has(id)) {
        data.nodes.push({ id, type, label, data: extraData });
        nodeIds.add(id);
      }
    };

    const addEdge = (id: string, source: string, target: string, label: string, type: any = "default") => {
      // prevent duplicate edges
      const edgeKey = `${source}->${target}`;
      if (!nodeIds.has(edgeKey)) {
          data.edges.push({ id, source, target, label, type });
          nodeIds.add(edgeKey);
      }
    };

    // Add Patient
    addNode(patient.patientId, "PATIENT", `Patient ${patient.patientId}`);

    // Add Conditions
    patient.conditions.forEach(c => {
      const cId = `CONDITION:${c}`;
      addNode(cId, "CONDITION", c.replace(/_/g, " "));
      addEdge(`edge_pat_${cId}`, patient.patientId, cId, "HAS_CONDITION");
    });

    // Add abnormal labs as nodes
    findings.forEach(finding => {
      const fId = `FINDING:${finding.findingName.toUpperCase()}`;
      addNode(fId, "FINDING", `${finding.findingName} (${finding.observedValue})`, { status: finding.status });
      addEdge(`edge_pat_${fId}`, patient.patientId, fId, "HAS_OBSERVATION");
    });

    // Build the graph from inferences
    inferences.forEach(inf => {
      if (inf.sourceRuleId === "BASE") {
          // It's a base fact. 
          const factStr = inf.fact;
          const [type, name] = factStr.split(":");
          
          if (type === "CONDITION") {
              // already handled
          } else if (type === "LAB_HIGH" || type === "LAB_LOW") {
              // Link base lab fact to patient
              const fId = `FINDING:${name}`;
              addNode(fId, "FINDING", name);
              addEdge(`edge_pat_${fId}`, patient.patientId, fId, "HAS_OBSERVATION");
          } else if (type === "MEDICATION") {
              const mId = `MEDICATION:${name}`;
              addNode(mId, "MEDICATION", name);
              addEdge(`edge_pat_${mId}`, patient.patientId, mId, "HAS_OBSERVATION");
          } else if (type === "SYMPTOM") {
              const sId = `SYMPTOM:${name}`;
              addNode(sId, "SYMPTOM", name);
              addEdge(`edge_pat_${sId}`, patient.patientId, sId, "HAS_OBSERVATION");
          } else {
             // Just add the base fact node
             addNode(inf.id, type || "INFERENCE", name || factStr);
          }
      } else {
          // Inferred fact
          const rId = `RULE:${inf.sourceRuleId}`;
          addNode(rId, "RULE", inf.sourceRuleId, { explanation: inf.explanation });

          // Link parent inferences to rule
          inf.parentInferenceIds.forEach(pId => {
              const parentInf = inferences.find(i => i.id === pId);
              if (parentInf) {
                  let sourceId = parentInf.id;
                  
                  if (parentInf.sourceRuleId === "BASE") {
                      const [type, name] = parentInf.fact.split(":");
                      if (type === "CONDITION") sourceId = parentInf.fact;
                      else if (type === "LAB_HIGH" || type === "LAB_LOW") sourceId = `FINDING:${name}`;
                      else if (type === "MEDICATION") sourceId = `MEDICATION:${name}`;
                      else if (type === "SYMPTOM") sourceId = `SYMPTOM:${name}`;
                  }
                  
                  addEdge(`edge_supp_${sourceId}_${rId}`, sourceId, rId, "SUPPORTS");
              }
          });

          // target inference or finding
          const isClassification = inf.fact.startsWith("INFERENCE:CLASSIFICATION:");
          
          if (isClassification) {
              const parts = inf.fact.split(":");
              const targetFinding = parts.length >= 4 ? parts[3] : undefined;
              const status = parts.length >= 3 ? parts[2] : undefined;
              
              if (targetFinding) {
                  const fId = `FINDING:${targetFinding}`;
                  addNode(fId, "FINDING", targetFinding, { status });
                  addEdge(`edge_rule_${rId}_${fId}`, rId, fId, "CONTRIBUTES_TO", "animated");
              }
          } else {
              const infId = inf.id;
              const label = inf.fact.replace("INFERENCE:", "");
              addNode(infId, "INFERENCE", label, { depth: inf.reasoningDepth });
              addEdge(`edge_rule_inf_${rId}_${infId}`, rId, infId, "TRIGGERS", "animated");
          }
      }
    });

    return data;
  }
}
