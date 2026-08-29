import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight, Activity, Trash2, Plus, Check } from "lucide-react";
import { v4 as uuidv4 } from "uuid";
import { useStore } from "../store/useStore";
import { Case } from "../shared/types";

export function CaseWorkflowPage() {
  const navigate = useNavigate();
  const { createCase, runAnalysis } = useStore();
  
  const [step, setStep] = useState(1);
  const [patientCase, setPatientCase] = useState<Partial<Case>>({
    demographics: { ageRange: '50-59' },
    conditions: [],
    medications: [],
    symptoms: [],
    observations: []
  });

  const nextStep = () => setStep(s => Math.min(5, s + 1));
  const prevStep = () => setStep(s => Math.max(1, s - 1));

  const handleSaveAndAnalyze = () => {
    const newCase: Case = {
      ...patientCase,
      id: `case-${uuidv4().substring(0, 8)}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      status: 'DRAFT',
      conditions: patientCase.conditions || [],
      medications: patientCase.medications || [],
      symptoms: patientCase.symptoms || [],
      observations: patientCase.observations || [],
      demographics: patientCase.demographics || { ageRange: 'Unknown' }
    };
    
    createCase(newCase);
    runAnalysis(newCase.id);
    navigate(`/cases/${newCase.id}`);
  };

  const stepTitles = ['Patient Context', 'Medications', 'Symptoms', 'Observations', 'Review Analysis'];

  return (
    <div className="flex flex-col h-full bg-[var(--bg-main)]">
      {/* Sticky Workspace Header */}
      <div className="bg-[var(--bg-surface)]/90 backdrop-blur-md border-b border-[var(--border-ui)] px-8 py-5 flex items-center justify-between sticky top-0 z-20">
        <div className="flex items-center gap-6">
          <button onClick={() => navigate('/dashboard')} className="w-10 h-10 flex items-center justify-center rounded-full border border-[var(--border-ui)] text-[var(--text-primary)] hover:bg-[var(--bg-soft)] transition-colors">
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <div className="text-[10px] uppercase tracking-widest font-semibold text-[var(--text-muted)] mb-1">
              New Analysis • Step 0{step} / 05
            </div>
            <h1 className="text-xl font-medium font-brand text-[var(--text-primary)] leading-none">{stepTitles[step - 1]}</h1>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {step > 1 && (
            <button onClick={prevStep} className="px-5 py-2.5 text-sm font-medium text-[var(--text-primary)] border border-[var(--border-ui)] hover:bg-[var(--bg-soft)] rounded-[8px] transition-all">
              Back
            </button>
          )}
          {step < 5 ? (
            <button onClick={nextStep} className="bg-[#14201C] text-white px-5 py-2.5 rounded-[8px] text-sm font-medium hover:bg-[#3D8B7A] transition-all flex items-center shadow-sm">
              Continue <ArrowRight className="w-4 h-4 ml-2" />
            </button>
          ) : (
            <button onClick={handleSaveAndAnalyze} className="bg-[#6C63D9] text-white px-6 py-2.5 rounded-[8px] text-sm font-medium hover:bg-[#5a52ba] transition-all flex items-center shadow-sm">
              <Activity className="w-4 h-4 mr-2" /> Begin Analysis
            </button>
          )}
        </div>
      </div>

      {/* Progress Indicator */}
      <div className="w-full h-1 bg-[var(--bg-soft)]">
        <div className="h-full bg-[#3D8B7A] transition-all duration-500 ease-out" style={{ width: `${(step / 5) * 100}%` }}></div>
      </div>

      {/* Main Workspace Area (No outer card) */}
      <div className="flex-1 overflow-auto p-8 lg:p-16">
        <div className="max-w-4xl mx-auto w-full">
          {step === 1 && <StepOne caseData={patientCase} setCaseData={setPatientCase} />}
          {step === 2 && <StepTwo caseData={patientCase} setCaseData={setPatientCase} />}
          {step === 3 && <StepThree caseData={patientCase} setCaseData={setPatientCase} />}
          {step === 4 && <StepFour caseData={patientCase} setCaseData={setPatientCase} />}
          {step === 5 && <StepFive caseData={patientCase} />}
        </div>
      </div>
    </div>
  );
}

// --- Steps Sub-components ---

function StepOne({ caseData, setCaseData }: any) {
  const [newCondition, setNewCondition] = useState("");
  const commonConditions = ["Type 2 Diabetes", "Hypertension", "Chronic Kidney Disease", "Heart Failure", "COPD", "Liver Disease", "Atrial Fibrillation"];

  const addCondition = (c: string) => {
    if (c && !caseData.conditions.includes(c)) {
      setCaseData({ ...caseData, conditions: [...caseData.conditions, c] });
      setNewCondition("");
    }
  };

  const removeCondition = (c: string) => {
    setCaseData({ ...caseData, conditions: caseData.conditions.filter((cond: string) => cond !== c) });
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-300">
      <h2 className="text-3xl font-medium font-brand text-[var(--text-primary)] mb-4">Define Clinical Context</h2>
      <p className="text-[var(--text-muted)] text-base mb-12 max-w-2xl">
        Establish the foundational biological parameters. The inference engine will weight interactions differently based on age range and primary existing conditions.
      </p>
      
      <div className="space-y-12">
        <div className="bg-[var(--bg-surface)] p-8 rounded-[12px] border border-[var(--border-ui)] shadow-sm">
          <label className="block text-xs font-semibold uppercase tracking-widest text-[var(--text-muted)] mb-4">Patient Age Range</label>
          <select 
            value={caseData.demographics.ageRange}
            onChange={e => setCaseData({ ...caseData, demographics: { ...caseData.demographics, ageRange: e.target.value } })}
            className="w-full max-w-xs border-[var(--border-ui)] bg-[var(--bg-main)] text-[var(--text-primary)] rounded-[8px] shadow-inner text-sm p-3 border outline-none focus:border-[#3D8B7A] focus:ring-1 focus:ring-[#3D8B7A] transition-all"
          >
            <option>Under 40</option>
            <option>40-49</option>
            <option>50-59</option>
            <option>60-69</option>
            <option>70-79</option>
            <option>80+</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-widest text-[var(--text-muted)] mb-4">Known Chronic Conditions</label>
          
          <div className="flex flex-wrap gap-3 mb-8">
            {caseData.conditions.map((c: string) => (
              <div key={c} className="bg-[#14201C] text-white pl-4 pr-1 py-1.5 rounded-[8px] text-sm flex items-center shadow-md animate-in zoom-in-95 duration-200">
                <span className="font-medium">{c}</span>
                <button onClick={() => removeCondition(c)} className="ml-2 w-6 h-6 flex items-center justify-center rounded-[4px] hover:bg-white/20 transition-colors">
                  &times;
                </button>
              </div>
            ))}
            {caseData.conditions.length > 1 && (
              <div className="text-xs text-[#3D8B7A] flex items-center ml-2 bg-[#3D8B7A]/10 px-3 rounded-[8px] font-medium animate-in fade-in">
                <Check className="w-3.5 h-3.5 mr-1" />
                Multiple contexts available for interaction analysis
              </div>
            )}
          </div>

          <div className="flex gap-3 mb-8">
            <input 
              type="text" 
              value={newCondition}
              onChange={e => setNewCondition(e.target.value)}
              placeholder="Search or type specific condition..."
              className="flex-1 max-w-md border-[var(--border-ui)] bg-[var(--bg-surface)] text-[var(--text-primary)] rounded-[8px] shadow-inner text-sm px-4 py-3 border outline-none focus:border-[#3D8B7A] focus:ring-1 focus:ring-[#3D8B7A] transition-all"
              onKeyDown={e => e.key === 'Enter' && addCondition(newCondition)}
            />
            <button onClick={() => addCondition(newCondition)} className="bg-[var(--bg-surface)] border border-[var(--border-ui)] text-[var(--text-primary)] px-6 py-3 rounded-[8px] text-sm font-medium hover:bg-[var(--bg-soft)] transition-all">
              Add
            </button>
          </div>

          <div>
            <div className="text-[11px] font-medium text-[var(--text-muted)] uppercase tracking-wider mb-4">Suggested Contexts</div>
            <div className="flex flex-wrap gap-2">
              {commonConditions.filter(c => !caseData.conditions.includes(c)).map(c => (
                <button key={c} onClick={() => addCondition(c)} className="text-sm border border-[var(--border-ui)] bg-[var(--bg-surface)] text-[var(--text-muted)] px-3 py-1.5 rounded-[8px] hover:border-[#3D8B7A] hover:text-[#3D8B7A] transition-colors flex items-center">
                  <Plus className="w-3.5 h-3.5 mr-1" /> {c}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StepTwo({ caseData, setCaseData }: any) {
  const [med, setMed] = useState({ name: "", class: "", dose: "", freq: "", startDate: "" });

  const addMed = () => {
    if (med.name && med.class) {
      setCaseData({ 
        ...caseData, 
        medications: [...caseData.medications, { 
          id: uuidv4(), name: med.name, medClass: med.class, dose: med.dose, frequency: med.freq, startDate: med.startDate 
        }] 
      });
      setMed({ name: "", class: "", dose: "", freq: "", startDate: "" });
    }
  };

  const removeMed = (id: string) => {
    setCaseData({ ...caseData, medications: caseData.medications.filter((m: any) => m.id !== id) });
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-300">
      <h2 className="text-3xl font-medium font-brand text-[var(--text-primary)] mb-4">Medication Interventions</h2>
      <p className="text-[var(--text-muted)] text-base mb-10 max-w-2xl">
        Add current medications to provide context for symptom and laboratory finding interpretation. Do not use for prescription adjustments.
      </p>
      
      <div className="bg-[var(--bg-surface)] border border-[var(--border-ui)] rounded-[12px] p-6 mb-10 shadow-sm">
        <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-5">Record New Intervention</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-5">
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-widest text-[var(--text-muted)] mb-2">Medication Name</label>
            <input type="text" value={med.name} onChange={e => setMed({...med, name: e.target.value})} placeholder="e.g. Lisinopril" className="w-full text-sm px-4 py-2.5 border rounded-[8px] bg-[var(--bg-main)] border-[var(--border-ui)] shadow-inner outline-none focus:border-[#3D8B7A]" />
          </div>
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-widest text-[var(--text-muted)] mb-2">Pharmacological Class</label>
            <input type="text" value={med.class} onChange={e => setMed({...med, class: e.target.value})} placeholder="e.g. ACE Inhibitor" className="w-full text-sm px-4 py-2.5 border rounded-[8px] bg-[var(--bg-main)] border-[var(--border-ui)] shadow-inner outline-none focus:border-[#3D8B7A]" />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-[11px] font-semibold uppercase tracking-widest text-[var(--text-muted)] mb-2">Initiation Date (Optional)</label>
            <input type="date" value={med.startDate} onChange={e => setMed({...med, startDate: e.target.value})} className="w-full sm:w-1/2 text-sm px-4 py-2.5 border rounded-[8px] bg-[var(--bg-main)] border-[var(--border-ui)] shadow-inner outline-none focus:border-[#3D8B7A]" />
          </div>
        </div>
        <button onClick={addMed} className="bg-[#14201C] text-white px-5 py-2.5 rounded-[8px] text-sm font-medium hover:bg-[#3D8B7A] transition-colors shadow-sm">
          Add Intervention
        </button>
      </div>

      <div className="space-y-4">
        {caseData.medications.map((m: any) => (
          <div key={m.id} className="flex items-center justify-between p-5 border border-[var(--border-ui)] rounded-[12px] bg-[var(--bg-surface)] shadow-sm animate-in zoom-in-95 duration-200">
            <div>
              <div className="font-medium text-[var(--text-primary)] text-lg mb-1">{m.name} <span className="text-[var(--text-muted)] font-normal text-sm ml-2 px-2 py-0.5 bg-[var(--bg-soft)] rounded-[4px]">{m.medClass}</span></div>
              <div className="text-xs text-[var(--text-muted)] flex items-center gap-2">
                Initiated: {m.startDate || 'Unknown'}
              </div>
            </div>
            <button onClick={() => removeMed(m.id)} className="text-[var(--text-muted)] hover:text-[#C96778] p-2 hover:bg-[#C96778]/10 rounded-[8px] transition-colors"><Trash2 className="w-4 h-4" /></button>
          </div>
        ))}
        {caseData.medications.length === 0 && (
          <div className="text-center py-12 text-[var(--text-muted)] text-sm border border-dashed border-[var(--border-ui)] rounded-[12px] bg-[var(--bg-surface)]">
            No interventions recorded.
          </div>
        )}
      </div>
    </div>
  );
}

function StepThree({ caseData, setCaseData }: any) {
  const [sym, setSym] = useState({ name: "", severity: "Moderate", duration: "Recent" });

  const addSym = () => {
    if (sym.name) {
      setCaseData({ 
        ...caseData, 
        symptoms: [...caseData.symptoms, { 
          id: uuidv4(), name: sym.name, severity: sym.severity, duration: sym.duration 
        }] 
      });
      setSym({ name: "", severity: "Moderate", duration: "Recent" });
    }
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-300">
      <h2 className="text-3xl font-medium font-brand text-[var(--text-primary)] mb-4">Symptomatic Signals</h2>
      <p className="text-[var(--text-muted)] text-base mb-10 max-w-2xl">
        Structured symptom entry provides contextual signals for the reasoning engine to identify interactions.
      </p>
      
      <div className="bg-[var(--bg-surface)] border border-[var(--border-ui)] rounded-[12px] p-6 mb-10 shadow-sm">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-5">
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-widest text-[var(--text-muted)] mb-2">Symptom</label>
            <input type="text" value={sym.name} onChange={e => setSym({...sym, name: e.target.value})} placeholder="e.g. Fatigue" className="w-full text-sm px-4 py-2.5 border rounded-[8px] bg-[var(--bg-main)] border-[var(--border-ui)] shadow-inner outline-none focus:border-[#3D8B7A]" />
          </div>
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-widest text-[var(--text-muted)] mb-2">Severity</label>
            <select value={sym.severity} onChange={e => setSym({...sym, severity: e.target.value})} className="w-full text-sm px-4 py-2.5 border rounded-[8px] bg-[var(--bg-main)] border-[var(--border-ui)] shadow-inner outline-none focus:border-[#3D8B7A]">
              <option>Mild</option><option>Moderate</option><option>Significant</option>
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-widest text-[var(--text-muted)] mb-2">Duration</label>
            <select value={sym.duration} onChange={e => setSym({...sym, duration: e.target.value})} className="w-full text-sm px-4 py-2.5 border rounded-[8px] bg-[var(--bg-main)] border-[var(--border-ui)] shadow-inner outline-none focus:border-[#3D8B7A]">
              <option>Recent</option><option>Persistent</option><option>Historical</option>
            </select>
          </div>
        </div>
        <button onClick={addSym} className="bg-[#14201C] text-white px-5 py-2.5 rounded-[8px] text-sm font-medium hover:bg-[#3D8B7A] transition-colors shadow-sm">
          Add Signal
        </button>
      </div>

      <div className="space-y-4">
        {caseData.symptoms.map((s: any) => (
          <div key={s.id} className="flex items-center justify-between p-4 border border-[var(--border-ui)] rounded-[12px] bg-[var(--bg-surface)] shadow-sm">
            <div className="flex flex-wrap items-center gap-4">
              <span className="font-medium text-[var(--text-primary)] min-w-[150px]">{s.name}</span>
              <span className="text-xs font-semibold bg-[var(--bg-soft)] text-[var(--text-primary)] px-3 py-1 rounded-[6px] border border-[var(--border-ui)]">{s.severity}</span>
              <span className="text-xs font-semibold bg-[var(--bg-soft)] text-[var(--text-primary)] px-3 py-1 rounded-[6px] border border-[var(--border-ui)]">{s.duration}</span>
            </div>
            <button onClick={() => setCaseData({ ...caseData, symptoms: caseData.symptoms.filter((x: any) => x.id !== s.id) })} className="text-[var(--text-muted)] hover:text-[#C96778] p-2 hover:bg-[#C96778]/10 rounded-[8px] transition-colors"><Trash2 className="w-4 h-4" /></button>
          </div>
        ))}
      </div>
    </div>
  );
}

function StepFour({ caseData, setCaseData }: any) {
  const [obs, setObs] = useState({ name: "", value: "", unit: "", refMin: "", refMax: "", date: new Date().toISOString().split('T')[0] });

  const addObs = () => {
    if (obs.name && obs.value) {
      setCaseData({ 
        ...caseData, 
        observations: [...caseData.observations, { 
          id: uuidv4(), 
          name: obs.name, 
          value: parseFloat(obs.value), 
          unit: obs.unit, 
          referenceMin: obs.refMin ? parseFloat(obs.refMin) : undefined, 
          referenceMax: obs.refMax ? parseFloat(obs.refMax) : undefined,
          date: obs.date,
          history: []
        }] 
      });
      setObs({ name: "", value: "", unit: "", refMin: "", refMax: "", date: new Date().toISOString().split('T')[0] });
    }
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-300">
      <h2 className="text-3xl font-medium font-brand text-[var(--text-primary)] mb-4">Laboratory Observations</h2>
      <p className="text-[var(--text-muted)] text-base mb-10 max-w-2xl">
        Enter structured laboratory values. The engine will evaluate them against context and reference ranges.
      </p>
      
      <div className="bg-[var(--bg-surface)] border border-[var(--border-ui)] rounded-[12px] p-6 mb-10 shadow-sm">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-5 mb-5">
          <div className="md:col-span-2">
            <label className="block text-[11px] font-semibold uppercase tracking-widest text-[var(--text-muted)] mb-2">Test Name</label>
            <input type="text" value={obs.name} onChange={e => setObs({...obs, name: e.target.value})} placeholder="e.g. Serum Creatinine" className="w-full text-sm px-4 py-2.5 border rounded-[8px] bg-[var(--bg-main)] border-[var(--border-ui)] shadow-inner outline-none focus:border-[#3D8B7A]" />
          </div>
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-widest text-[var(--text-muted)] mb-2">Value</label>
            <input type="number" step="0.1" value={obs.value} onChange={e => setObs({...obs, value: e.target.value})} placeholder="e.g. 2.1" className="w-full text-sm px-4 py-2.5 border rounded-[8px] bg-[var(--bg-main)] border-[var(--border-ui)] shadow-inner outline-none focus:border-[#3D8B7A]" />
          </div>
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-widest text-[var(--text-muted)] mb-2">Unit</label>
            <input type="text" value={obs.unit} onChange={e => setObs({...obs, unit: e.target.value})} placeholder="e.g. mg/dL" className="w-full text-sm px-4 py-2.5 border rounded-[8px] bg-[var(--bg-main)] border-[var(--border-ui)] shadow-inner outline-none focus:border-[#3D8B7A]" />
          </div>
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-widest text-[var(--text-muted)] mb-2">Ref Min</label>
            <input type="number" step="0.1" value={obs.refMin} onChange={e => setObs({...obs, refMin: e.target.value})} placeholder="e.g. 0.7" className="w-full text-sm px-4 py-2.5 border rounded-[8px] bg-[var(--bg-main)] border-[var(--border-ui)] shadow-inner outline-none focus:border-[#3D8B7A]" />
          </div>
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-widest text-[var(--text-muted)] mb-2">Ref Max</label>
            <input type="number" step="0.1" value={obs.refMax} onChange={e => setObs({...obs, refMax: e.target.value})} placeholder="e.g. 1.3" className="w-full text-sm px-4 py-2.5 border rounded-[8px] bg-[var(--bg-main)] border-[var(--border-ui)] shadow-inner outline-none focus:border-[#3D8B7A]" />
          </div>
          <div className="md:col-span-2">
            <label className="block text-[11px] font-semibold uppercase tracking-widest text-[var(--text-muted)] mb-2">Date</label>
            <input type="date" value={obs.date} onChange={e => setObs({...obs, date: e.target.value})} className="w-full text-sm px-4 py-2.5 border rounded-[8px] bg-[var(--bg-main)] border-[var(--border-ui)] shadow-inner outline-none focus:border-[#3D8B7A]" />
          </div>
        </div>
        <button onClick={addObs} className="bg-[#14201C] text-white px-5 py-2.5 rounded-[8px] text-sm font-medium hover:bg-[#3D8B7A] transition-colors shadow-sm">
          Add Observation
        </button>
      </div>

      <div className="space-y-4">
        {caseData.observations.map((o: any) => {
           let indicator = 'neutral';
           if (o.referenceMax !== undefined && o.value > o.referenceMax) indicator = 'rose';
           if (o.referenceMin !== undefined && o.value < o.referenceMin) indicator = 'amber';

           const borderColor = indicator === 'rose' ? 'border-[#C96778]/30' : indicator === 'amber' ? 'border-[#D9A441]/30' : 'border-[var(--border-ui)]';
           const textColor = indicator === 'rose' ? 'text-[#C96778]' : indicator === 'amber' ? 'text-[#D9A441]' : 'text-[var(--text-primary)]';

           return (
            <div key={o.id} className={`flex items-center justify-between p-5 border ${borderColor} rounded-[12px] bg-[var(--bg-surface)] shadow-sm`}>
              <div className="flex-1">
                <div className="flex items-center justify-between mb-3">
                  <span className="font-medium text-[var(--text-primary)]">{o.name}</span>
                  <span className={`text-lg font-mono font-medium ${textColor}`}>
                    {o.value} <span className="text-sm font-sans font-normal text-[var(--text-muted)]">{o.unit}</span>
                  </span>
                </div>
                
                {(o.referenceMin !== undefined && o.referenceMax !== undefined) && (
                  <div className="w-full mt-2 relative h-1.5 bg-[var(--bg-main)] rounded-full overflow-visible">
                    <div className="absolute top-0 bottom-0 left-[20%] right-[20%] bg-[#3D8B7A]/20 rounded-full" />
                    <div className={`absolute top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full ${indicator === 'rose' ? 'bg-[#C96778] right-[10%]' : indicator === 'amber' ? 'bg-[#D9A441] left-[10%]' : 'bg-[#3D8B7A] left-[50%]'}`} />
                  </div>
                )}
              </div>
              <button onClick={() => setCaseData({ ...caseData, observations: caseData.observations.filter((x: any) => x.id !== o.id) })} className="ml-8 text-[var(--text-muted)] hover:text-[#C96778] p-2 hover:bg-[#C96778]/10 rounded-[8px] transition-colors"><Trash2 className="w-4 h-4" /></button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function StepFive({ caseData }: { caseData: Partial<Case> }) {
  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-300">
      <h2 className="text-3xl font-medium font-brand text-[var(--text-primary)] mb-4">Case Synthesis Ready</h2>
      <p className="text-[var(--text-muted)] text-base mb-10 max-w-2xl">
        Review the structured input. The inference engine will process these entities simultaneously to identify cross-domain clinical interactions.
      </p>
      
      <div className="bg-[var(--bg-surface)] border border-[var(--border-ui)] rounded-[12px] overflow-hidden shadow-sm">
        <div className="px-8 py-5 border-b border-[var(--border-ui)] flex items-center justify-between bg-[var(--bg-soft)]">
          <h3 className="font-semibold font-brand text-lg text-[var(--text-primary)]">Data Context Overview</h3>
          <span className="text-xs font-semibold uppercase tracking-widest text-[#3D8B7A] bg-[#3D8B7A]/10 px-3 py-1.5 rounded-[4px] border border-[#3D8B7A]/20">Age: {caseData.demographics?.ageRange}</span>
        </div>
        
        <div className="p-8 space-y-8">
          <div className="grid grid-cols-2 gap-10">
            <div>
              <h4 className="text-[11px] font-semibold text-[var(--text-muted)] uppercase tracking-widest mb-4 border-b border-[var(--border-ui)] pb-2">Conditions ({caseData.conditions?.length || 0})</h4>
              <ul className="space-y-3 text-sm text-[var(--text-primary)]">
                {caseData.conditions?.map((c, i) => (
                  <li key={i} className="flex items-center gap-2 before:content-[''] before:w-1.5 before:h-1.5 before:bg-[#6C63D9] before:rounded-full">{c}</li>
                ))}
                {caseData.conditions?.length === 0 && <li className="text-[var(--text-muted)] italic">None specified</li>}
              </ul>
            </div>
            <div>
              <h4 className="text-[11px] font-semibold text-[var(--text-muted)] uppercase tracking-widest mb-4 border-b border-[var(--border-ui)] pb-2">Medications ({caseData.medications?.length || 0})</h4>
              <ul className="space-y-3 text-sm text-[var(--text-primary)]">
                {caseData.medications?.map((m, i) => (
                  <li key={i} className="flex items-center gap-2 before:content-[''] before:w-1.5 before:h-1.5 before:bg-[#3D8B7A] before:rounded-full">
                    {m.name} <span className="text-[var(--text-muted)] text-xs">({m.medClass})</span>
                  </li>
                ))}
                {caseData.medications?.length === 0 && <li className="text-[var(--text-muted)] italic">None specified</li>}
              </ul>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-10 pt-4">
            <div>
              <h4 className="text-[11px] font-semibold text-[var(--text-muted)] uppercase tracking-widest mb-4 border-b border-[var(--border-ui)] pb-2">Symptoms ({caseData.symptoms?.length || 0})</h4>
              <ul className="space-y-3 text-sm text-[var(--text-primary)]">
                {caseData.symptoms?.map((s, i) => (
                  <li key={i} className="flex justify-between items-center bg-[var(--bg-main)] px-3 py-2 rounded-[6px] border border-[var(--border-ui)]">
                    <span className="font-medium">{s.name}</span>
                    <span className="text-xs text-[var(--text-muted)]">{s.severity}</span>
                  </li>
                ))}
                {caseData.symptoms?.length === 0 && <li className="text-[var(--text-muted)] italic">None specified</li>}
              </ul>
            </div>
            <div>
              <h4 className="text-[11px] font-semibold text-[var(--text-muted)] uppercase tracking-widest mb-4 border-b border-[var(--border-ui)] pb-2">Observations ({caseData.observations?.length || 0})</h4>
              <ul className="space-y-3 text-sm text-[var(--text-primary)]">
                {caseData.observations?.map((o, i) => (
                  <li key={i} className="flex justify-between items-center bg-[var(--bg-main)] px-3 py-2 rounded-[6px] border border-[var(--border-ui)]">
                    <span className="font-medium">{o.name}</span> 
                    <span className="font-mono font-medium">{o.value} <span className="font-sans font-normal text-xs text-[var(--text-muted)]">{o.unit}</span></span>
                  </li>
                ))}
                {caseData.observations?.length === 0 && <li className="text-[var(--text-muted)] italic">None specified</li>}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
