import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Case } from '../shared/types';
import { engine } from '../services/engine';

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
      
      runAnalysis: (id) => {
        const state = get();
        const targetCase = state.cases.find(c => c.id === id);
        if (!targetCase) return;
        
        const result = engine.analyze(targetCase);
        
        set((state) => ({
          cases: state.cases.map(c => 
            c.id === id 
              ? { ...c, status: 'ANALYZED', analysisResult: result, updatedAt: new Date().toISOString() } 
              : c
          )
        }));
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
