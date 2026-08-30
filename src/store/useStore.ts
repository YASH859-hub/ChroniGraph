import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Case, CaseAnalysis } from '../shared/types';
import { analyzePatient } from '../services/api';

const mapConditionName = (condition: string): string => {
  const normalized = condition.trim().toLowerCase();

  if (normalized.includes('type 2 diabetes') || normalized.includes('diabetes')) return 'TYPE_2_DIABETES';
  if (normalized.includes('hypertension')) return 'HYPERTENSION';
  if (normalized.includes('kidney') || normalized.includes('ckd')) return 'CHRONIC_KIDNEY_DISEASE';

  return condition.trim();
};

const normalizeFindingStatus = (status: string): string => {
  switch (status) {
    case 'PARTIALLY_EXPLAINED':
      return 'CONTEXT_IDENTIFIED';
    case 'MULTI_FACTORIAL':
      return 'MULTIPLE_INTERACTION_PATHS';
    case 'INTERACTION_REQUIRES_REVIEW':
      return 'REQUIRES_HUMAN_REVIEW';
    case 'CONTEXT_DEPENDENT':
      return 'CONTEXT_IDENTIFIED';
    case 'POSSIBLE_TREATMENT_CONTEXT':
      return 'MEDICATION_CONTEXT_PRESENT';
    case 'NORMAL':
      return 'CONTEXT_IDENTIFIED';
    case 'UNEXPLAINED':
      return 'INFORMATION_INCOMPLETE';
    default:
      return status || 'UNRESOLVED';
  }
};

const mapBackendAnalysisToFrontend = (analysis: any, patientCase: Case): CaseAnalysis => {
  const findings = (analysis?.findings ?? []).map((finding: any, idx: number) => ({
    id: `finding-${idx}`,
    observationId: finding.findingName,
    title: finding.findingName,
    status: normalizeFindingStatus(finding.status) as any,
    interpretations: finding.explanations ?? [],
    reasoningPaths: finding.triggeredRules?.map((rule: any) => [rule.id ?? rule.name ?? 'RULE', finding.findingName]) ?? [],
    supportingEvidence: finding.supportingFacts ?? [],
    missingInformation: finding.status === 'UNRESOLVED' || finding.status === 'UNEXPLAINED' ? ['Missing disease-specific reasoning path for this observation.'] : [],
    conflicts: finding.status === 'MULTI_FACTORIAL' || finding.status === 'INTERACTION_REQUIRES_REVIEW' ? ['Multiple reasoning paths converge on this finding.'] : [],
    reviewStatus: 'PENDING'
  }));

  const priority = analysis?.complexity >= 20
    ? 'Multiple Unresolved Factors'
    : analysis?.complexity >= 10 || findings.some(f => f.status === 'MULTI_FACTORIAL' || f.status === 'INTERACTION_REQUIRES_REVIEW')
      ? 'Complex Interaction'
      : findings.some(f => f.status === 'PARTIALLY_EXPLAINED')
        ? 'Moderate Interaction'
        : 'Low Complexity';

  const inferences = (analysis?.allGeneratedFacts ?? []).map((fact: string, idx: number) => ({
    id: `inference-${idx}`,
    fact,
    sourceRule: 'BACKEND_ANALYSIS',
    parentFacts: [],
    reasoningDepth: 1,
    timestamp: Date.now()
  }));

  const gaps = findings.filter((finding: any) => finding.status === 'UNRESOLVED' || finding.status === 'PARTIALLY_EXPLAINED').map((finding: any, idx: number) => ({
    id: `gap-${idx}`,
    entityType: 'OBSERVATION' as const,
    entityId: finding.observationId,
    description: `Finding ${finding.title} requires additional context or a modeled reasoning path.`,
    impact: 'Limits interpretation of this finding in context.'
  }));

  const synthesisText = findings.length > 0
    ? findings.map((finding: any) => `${finding.title}: ${finding.interpretations.join(' ')}`).join(' ')
    : `No significant interactions were identified for ${patientCase.demographics?.ageRange ?? 'this case'}.`;

  return {
    inferences,
    findings,
    gaps,
    synthesis: synthesisText,
    priority,
    timestamp: new Date().toISOString()
  } as CaseAnalysis;
};

interface AppState {
  cases: Case[];
  activeCaseId: string | null;
  
  // Actions
  createCase: (newCase: Case) => void;
  updateCase: (id: string, updates: Partial<Case>) => void;
  deleteCase: (id: string) => void;
  setActiveCase: (id: string | null) => void;
  runAnalysis: (id: string) => void;
  loadDemoCases: () => void;
}

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      cases: [],
      activeCaseId: null,

      createCase: (newCase) => set((state) => ({ cases: [...state.cases, newCase], activeCaseId: newCase.id })),
      
      updateCase: (id, updates) => set((state) => ({
        cases: state.cases.map(c => c.id === id ? { ...c, ...updates, updatedAt: new Date().toISOString() } : c)
      })),
      
      deleteCase: (id) => set((state) => ({
        cases: state.cases.filter(c => c.id !== id),
        activeCaseId: state.activeCaseId === id ? null : state.activeCaseId
      })),
      
      setActiveCase: (id) => set({ activeCaseId: id }),
      
      runAnalysis: async (id) => {
        const state = get();
        const targetCase = state.cases.find(c => c.id === id);
        if (!targetCase) return;

        try {
          const patientData = {
            patientId: targetCase.id,
            conditions: targetCase.conditions.map(mapConditionName),
            medications: targetCase.medications.map((med) => med.name),
            symptoms: targetCase.symptoms.map((symptom) => symptom.name),
            labValues: targetCase.observations.map((observation) => ({
              name: observation.name,
              value: observation.value,
              unit: observation.unit,
              normalMin: observation.referenceMin ?? 0,
              normalMax: observation.referenceMax ?? Number.MAX_SAFE_INTEGER
            }))
          };

          const result = await analyzePatient(patientData as any);
          const mappedResult = mapBackendAnalysisToFrontend(result, targetCase);

          set((state) => ({
            cases: state.cases.map(c =>
              c.id === id
                ? { ...c, status: 'ANALYZED', analysisResult: mappedResult, updatedAt: new Date().toISOString() }
                : c
            )
          }));
        } catch (error) {
          console.error('Patient analysis failed:', error);
          set((state) => ({
            cases: state.cases.map(c =>
              c.id === id
                ? { ...c, status: 'ANALYZED', analysisResult: { inferences: [], findings: [], gaps: [], synthesis: 'Analysis failed. Please retry.', priority: 'Low Complexity', timestamp: new Date().toISOString() }, updatedAt: new Date().toISOString() }
                : c
            )
          }));
        }
      },
      
      loadDemoCases: () => {
        const demoCase1: Case = {
          id: 'demo-1024',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          status: 'DRAFT',
          demographics: { ageRange: '60-69', sex: 'Male' },
          conditions: ['Type 2 Diabetes', 'Hypertension', 'Chronic Kidney Disease'],
          medications: [
            { id: 'm1', name: 'Lisinopril', medClass: 'ACE Inhibitor' },
            { id: 'm2', name: 'Metformin', medClass: 'Biguanide', startDate: '2020-01-01' }
          ],
          symptoms: [
            { id: 's1', name: 'Fatigue', severity: 'Moderate', duration: 'Persistent' }
          ],
          observations: [
            { 
              id: 'o1', name: 'Creatinine', value: 2.1, unit: 'mg/dL', referenceMin: 0.7, referenceMax: 1.3, date: new Date().toISOString(),
              history: [ { value: 1.5, date: '2023-01-01' }, { value: 1.8, date: '2023-06-01' } ] 
            }
          ]
        };
        
        set((state) => {
           // Prevent duplicates
           if (state.cases.some(c => c.id === 'demo-1024')) return state;
           return { cases: [...state.cases, demoCase1] };
        });
      }
    }),
    {
      name: 'chronigraph-storage'
    }
  )
);
