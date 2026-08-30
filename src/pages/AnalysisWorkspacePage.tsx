import { useState, ReactNode } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, ChevronDown, ChevronRight, Activity, AlertTriangle, Info, Clock, CheckCircle2, MoreHorizontal, FileText, Layers } from "lucide-react";
import { useStore } from "../store/useStore";
import { Finding, FindingStatus } from "../shared/types";
import { KNOWLEDGE_BASE } from "../shared/knowledge";

export function AnalysisWorkspacePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { cases } = useStore();
  const patientCase = cases.find(c => c.id === id);

  const [selectedFindingId, setSelectedFindingId] = useState<string | null>(null);

  if (!patientCase) {
    return <div className="p-8 text-center text-[var(--text-muted)]">Case not found.</div>;
  }

  const analysis = patientCase.analysisResult;
  if (!analysis) {
    return <div className="p-8 text-center text-[var(--text-muted)]">Analysis not run yet.</div>;
  }

  const selectedFinding = analysis.findings.find(f => f.id === selectedFindingId);

  return (
    <div className="flex flex-col h-full bg-[var(--bg-main)] font-sans overflow-hidden">
      {/* Workspace Toolbar */}
      <div className="bg-[var(--bg-surface)]/90 backdrop-blur-md border-b border-[var(--border-ui)] px-6 py-4 flex items-center justify-between shadow-sm z-10 shrink-0">
        <div className="flex items-center">
          <button onClick={() => navigate('/dashboard')} className="text-[var(--text-muted)] hover:text-[var(--text-primary)] mr-4 transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <div className="text-[10px] uppercase tracking-widest font-semibold text-[#3D8B7A] mb-0.5">
              CASE #{patientCase.id.split('-')[1]}
            </div>
            <h1 className="text-lg font-medium font-brand text-[var(--text-primary)] leading-none">Synthesis Workspace</h1>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={() => navigate(`/graph/${patientCase.id}`)} className="bg-[var(--bg-surface)] border border-[var(--border-ui)] text-[var(--text-primary)] px-4 py-2 rounded-[8px] text-xs font-medium flex items-center hover:bg-[var(--bg-soft)] transition-colors">
            <Activity className="w-4 h-4 mr-2 text-[#6C63D9]" /> Biological Pathway Map
          </button>
          <button onClick={() => window.print()} className="bg-[#14201C] text-white px-4 py-2 rounded-[8px] text-xs font-medium flex items-center hover:bg-[#3D8B7A] transition-colors shadow-sm">
            <FileText className="w-4 h-4 mr-2" /> Export Report
          </button>
        </div>
      </div>

      {/* 3-Column Layout */}
      <div className="flex flex-1 overflow-hidden relative">
        {/* Subtle background mesh for the entire workspace */}
        <div className="absolute inset-0 opacity-[0.02] pointer-events-none z-0" style={{ backgroundImage: 'radial-gradient(circle at center, #14201C 1px, transparent 1px)', backgroundSize: '32px 32px' }} />

        {/* Left Column: Context */}
        <div className="w-[300px] bg-[var(--bg-surface)] border-r border-[var(--border-ui)] overflow-y-auto shrink-0 z-10 relative">
          <div className="p-6 border-b border-[var(--border-ui)] bg-[var(--bg-main)]">
            <h2 className="text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-widest mb-1.5">Baseline Context</h2>
            <div className="text-base font-medium font-brand text-[var(--text-primary)]">{patientCase.demographics?.ageRange} • {patientCase.demographics?.sex || 'Unknown'}</div>
          </div>
          
          <ContextSection title={`Conditions (${patientCase.conditions.length})`} defaultOpen>
            <ul className="space-y-2">
              {patientCase.conditions.map((c, i) => <li key={i} className="text-sm font-medium text-[var(--text-primary)] bg-[var(--bg-main)] border border-[var(--border-ui)] px-3 py-2 rounded-[6px]">{c}</li>)}
            </ul>
          </ContextSection>

          <ContextSection title={`Medications (${patientCase.medications.length})`} defaultOpen>
            <ul className="space-y-2">
              {patientCase.medications.map((m, i) => (
                <li key={i} className="bg-[var(--bg-main)] border border-[var(--border-ui)] p-3 rounded-[6px]">
                  <div className="text-sm font-medium text-[var(--text-primary)] mb-1">{m.name}</div>
                  <div className="text-[10px] text-[var(--text-muted)] font-semibold uppercase tracking-widest">{m.medClass}</div>
                </li>
              ))}
            </ul>
          </ContextSection>

          <ContextSection title={`Observations (${patientCase.observations.length})`} defaultOpen>
            <ul className="space-y-2">
              {patientCase.observations.map((o, i) => (
                <li key={i} className="flex justify-between items-center bg-[var(--bg-main)] border border-[var(--border-ui)] px-3 py-2 rounded-[6px]">
                  <span className="text-sm font-medium text-[var(--text-primary)]">{o.name}</span>
                  <span className="text-sm font-mono font-medium text-[var(--text-primary)]">{o.value} <span className="text-[10px] text-[var(--text-muted)] font-sans font-normal ml-0.5">{o.unit}</span></span>
                </li>
              ))}
            </ul>
          </ContextSection>
        </div>

        {/* Center Column: Analysis & Findings */}
        <div className="flex-1 overflow-y-auto p-6 lg:p-12 z-10 relative">
          <div className="max-w-3xl mx-auto space-y-10">
            
            {/* Synthesis */}
            <div className="bg-[var(--bg-surface)] p-8 rounded-[16px] border border-[var(--border-ui)] shadow-sm">
              <h2 className="text-[11px] font-bold text-[var(--text-muted)] uppercase tracking-widest mb-4 flex items-center">
                <Layers className="w-4 h-4 mr-2" /> Global Synthesis
              </h2>
              <p className="text-[var(--text-primary)] text-base leading-relaxed">{analysis.synthesis}</p>
              
              <div className="mt-8 flex flex-wrap gap-4">
                <div className="bg-[var(--bg-main)] border border-[var(--border-ui)] px-4 py-3 rounded-[8px] flex-1 min-w-[120px]">
                  <div className="text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-widest mb-1">Reasoning Depth</div>
                  <div className="text-lg font-medium font-mono text-[#6C63D9]">{Math.max(...analysis.inferences.map(i => i.reasoningDepth), 0)} levels</div>
                </div>
                <div className="bg-[var(--bg-main)] border border-[var(--border-ui)] px-4 py-3 rounded-[8px] flex-1 min-w-[120px]">
                  <div className="text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-widest mb-1">Information Gaps</div>
                  <div className="text-lg font-medium font-mono text-[#C96778]">{analysis.gaps.length} detected</div>
                </div>
                <div className="bg-[var(--bg-main)] border border-[var(--border-ui)] px-4 py-3 rounded-[8px] flex-1 min-w-[120px]">
                  <div className="text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-widest mb-1">Priority Target</div>
                  <div className="text-lg font-medium font-mono text-[#D9A441]">{analysis.priority}</div>
                </div>
              </div>
            </div>

            {/* Findings */}
            <div>
              <h2 className="text-2xl font-medium font-brand text-[var(--text-primary)] mb-6 flex items-center">
                Interaction Findings <span className="ml-3 bg-[var(--bg-soft)] border border-[var(--border-ui)] text-[var(--text-primary)] text-xs font-mono font-medium py-1 px-3 rounded-full">{analysis.findings.length}</span>
              </h2>
              
              <div className="space-y-4">
                {analysis.findings.map(finding => (
                  <div 
                    key={finding.id} 
                    onClick={() => setSelectedFindingId(finding.id)}
                    className={`bg-[var(--bg-surface)] border rounded-[12px] p-6 cursor-pointer transition-all duration-200 ${selectedFindingId === finding.id ? 'border-[#3D8B7A] shadow-[0_4px_16px_rgba(61,139,122,0.15)] ring-1 ring-[#3D8B7A]' : 'border-[var(--border-ui)] shadow-sm hover:border-[#3D8B7A]/50 hover:shadow-md'}`}
                  >
                    <div className="flex justify-between items-start mb-4">
                      <h3 className="font-medium text-lg font-brand text-[var(--text-primary)]">{finding.title}</h3>
                      <StatusBadge status={finding.status} />
                    </div>
                    
                    <div className="space-y-4">
                      {finding.interpretations.length > 0 && (
                        <div>
                          <div className="text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-widest mb-2">Derived Contexts</div>
                          <div className="flex flex-wrap gap-2">
                            {finding.interpretations.map((interp, i) => (
                              <span key={i} className="text-xs font-medium bg-[#6C63D9]/10 text-[#6C63D9] border border-[#6C63D9]/20 px-2.5 py-1 rounded-[6px]">{interp}</span>
                            ))}
                          </div>
                        </div>
                      )}
                      
                      <div className="flex items-center text-xs font-medium text-[var(--text-muted)]">
                        <Activity className="w-4 h-4 mr-1.5" /> {finding.reasoningPaths.length} overlapping biological paths analyzed.
                      </div>
                    </div>
                  </div>
                ))}
                
                {analysis.findings.length === 0 && (
                  <div className="text-center py-16 text-[var(--text-muted)] text-sm border border-dashed border-[var(--border-ui)] bg-[var(--bg-surface)] rounded-[12px]">
                    No significant interactions or contextual findings identified in this case.
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Inspector */}
        <div className="w-[360px] bg-[var(--bg-surface)] border-l border-[var(--border-ui)] overflow-y-auto shrink-0 flex flex-col shadow-[-8px_0_24px_rgba(0,0,0,0.02)] z-20 relative">
          {!selectedFinding ? (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-[var(--text-muted)] opacity-50">
              <Info className="w-10 h-10 mb-4" />
              <p className="text-sm font-medium">Select a finding to inspect biological reasoning logic and supporting evidence.</p>
            </div>
          ) : (
            <div className="p-0 animate-in fade-in slide-in-from-right-4 duration-300">
              <div className="bg-[#14201C] text-white p-6 sticky top-0 z-20">
                <div className="text-[10px] uppercase font-bold tracking-widest text-white/50 mb-2">Finding Inspector</div>
                <h3 className="text-xl font-medium font-brand mb-4">{selectedFinding.title}</h3>
                <div>
                  <StatusBadge status={selectedFinding.status} />
                </div>
              </div>
              
              <div className="p-6 space-y-8">
                
                {/* Missing Info / Conflicts */}
                {selectedFinding.missingInformation.length > 0 && (
                  <div className="bg-[#C96778]/5 border border-[#C96778]/30 rounded-[12px] p-5">
                    <h4 className="text-[10px] font-bold text-[#C96778] uppercase tracking-widest mb-3 flex items-center"><AlertTriangle className="w-4 h-4 mr-2" /> Information Gap</h4>
                    <ul className="space-y-2 text-sm text-[var(--text-primary)]">
                      {selectedFinding.missingInformation.map((info, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="w-1.5 h-1.5 bg-[#C96778] rounded-full mt-1.5 shrink-0" /> {info}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                
                {/* Reasoning Paths / Timeline */}
                <div>
                  <h4 className="text-[11px] font-bold text-[var(--text-muted)] uppercase tracking-widest mb-6 flex items-center">
                    <Clock className="w-4 h-4 mr-2" /> Reasoning Timeline
                  </h4>
                  
                  <div className="relative pl-3.5 border-l-2 border-[var(--border-ui)] space-y-8">
                    {/* Input Fact */}
                    <div className="relative">
                      <div className="absolute -left-[19px] top-1 w-3 h-3 bg-[var(--border-ui)] rounded-full border-2 border-[var(--bg-surface)]" />
                      <div className="text-[10px] font-bold text-[var(--text-muted)] tracking-widest mb-2">STEP 1: CLINICAL INPUT</div>
                      <div className="bg-[var(--bg-main)] border border-[var(--border-ui)] p-3 rounded-[8px] shadow-sm">
                        <ul className="space-y-1.5">
                          {selectedFinding.supportingEvidence.filter(e => !e.startsWith('CONTEXT:') && !e.startsWith('FINDING')).map((e, i) => (
                            <li key={i} className="text-xs font-mono font-medium text-[var(--text-primary)]">{e.replace(/_/g, ' ')}</li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    {/* Rule Triggers */}
                    {selectedFinding.reasoningPaths.map((path, index) => {
                      const rule = KNOWLEDGE_BASE.find(r => r.id === path[0]);
                      if (!rule) return null;
                      return (
                        <div key={index} className="relative animate-in slide-in-from-left-2 duration-300" style={{ animationDelay: `${index * 100}ms` }}>
                          <div className="absolute -left-[19px] top-1 w-3 h-3 bg-[#6C63D9] rounded-full border-2 border-[var(--bg-surface)] shadow-[0_0_8px_rgba(108,99,217,0.4)]" />
                          <div className="text-[10px] font-bold text-[#6C63D9] tracking-widest mb-2">STEP {index + 2}: KNOWLEDGE MATCH</div>
                          <div className="bg-[#6C63D9]/5 border border-[#6C63D9]/20 p-4 rounded-[8px] shadow-sm">
                            <div className="text-sm font-medium font-brand text-[#6C63D9] mb-1">{rule.name}</div>
                            <div className="text-xs text-[var(--text-primary)] leading-relaxed mb-3">{rule.explanation}</div>
                            <div className="text-[10px] font-mono font-medium text-[#6C63D9] pt-2 border-t border-[#6C63D9]/20">
                              Infer: {path[1].replace(/_/g, ' ')}
                            </div>
                          </div>
                        </div>
                      )
                    })}
                    
                    {/* Final Conclusion */}
                    <div className="relative">
                      <div className="absolute -left-[19px] top-1 w-3 h-3 bg-[#3D8B7A] rounded-full border-2 border-[var(--bg-surface)] shadow-[0_0_8px_rgba(61,139,122,0.4)]" />
                      <div className="text-[10px] font-bold text-[#3D8B7A] tracking-widest mb-2">FINAL SYNTHESIS</div>
                      <div className="text-sm font-medium text-[var(--text-primary)] p-3 bg-[var(--bg-main)] border border-[var(--border-ui)] rounded-[8px]">
                        {selectedFinding.interpretations.length > 0 
                          ? selectedFinding.interpretations.join(', ')
                          : "Requires contextual review."}
                      </div>
                    </div>
                  </div>
                </div>
                
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}

// --- Helper Components ---

function ContextSection({ title, children, defaultOpen = false }: { title: string, children: ReactNode, defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-b border-[var(--border-ui)]">
      <button onClick={() => setOpen(!open)} className="w-full flex items-center justify-between p-4 hover:bg-[var(--bg-main)] transition-colors">
        <span className="text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-widest">{title}</span>
        {open ? <ChevronDown className="w-4 h-4 text-[var(--text-muted)]" /> : <ChevronRight className="w-4 h-4 text-[var(--text-muted)]" />}
      </button>
      {open && <div className="px-4 pb-4">{children}</div>}
    </div>
  );
}

function StatusBadge({ status }: { status: FindingStatus | string }) {
  const map: Record<string, { label: string, classes: string, icon: any }> = {
    'CONTEXT_IDENTIFIED': { label: 'Context Identified', classes: 'bg-[#3D8B7A]/10 text-[#3D8B7A] border-[#3D8B7A]/30', icon: CheckCircle2 },
    'MULTIPLE_INTERACTION_PATHS': { label: 'Multiple Contexts', classes: 'bg-[#D9A441]/10 text-[#D9A441] border-[#D9A441]/30', icon: Activity },
    'TREND_REQUIRES_CONTEXT': { label: 'Context Required', classes: 'bg-[#D9A441]/10 text-[#D9A441] border-[#D9A441]/30', icon: Activity },
    'MEDICATION_CONTEXT_PRESENT': { label: 'Medication Context', classes: 'bg-[#6C63D9]/10 text-[#6C63D9] border-[#6C63D9]/30', icon: CheckCircle2 },
    'INFORMATION_INCOMPLETE': { label: 'Incomplete Info', classes: 'bg-[#C96778]/10 text-[#C96778] border-[#C96778]/30', icon: AlertTriangle },
    'CONFLICTING_MODEL_PATHS': { label: 'Conflicting Paths', classes: 'bg-[#C96778]/10 text-[#C96778] border-[#C96778]/30', icon: AlertTriangle },
    'REQUIRES_HUMAN_REVIEW': { label: 'Human Review', classes: 'bg-[var(--bg-main)] text-[var(--text-primary)] border-[var(--border-ui)]', icon: MoreHorizontal },
    'UNRESOLVED': { label: 'Unresolved', classes: 'bg-[var(--bg-main)] text-[var(--text-muted)] border-[var(--border-ui)]', icon: Info },
    'PARTIALLY_EXPLAINED': { label: 'Context Identified', classes: 'bg-[#3D8B7A]/10 text-[#3D8B7A] border-[#3D8B7A]/30', icon: CheckCircle2 },
    'MULTI_FACTORIAL': { label: 'Multiple Contexts', classes: 'bg-[#D9A441]/10 text-[#D9A441] border-[#D9A441]/30', icon: Activity },
    'INTERACTION_REQUIRES_REVIEW': { label: 'Human Review', classes: 'bg-[var(--bg-main)] text-[var(--text-primary)] border-[var(--border-ui)]', icon: MoreHorizontal },
    'CONTEXT_DEPENDENT': { label: 'Context Identified', classes: 'bg-[#3D8B7A]/10 text-[#3D8B7A] border-[#3D8B7A]/30', icon: CheckCircle2 },
    'POSSIBLE_TREATMENT_CONTEXT': { label: 'Medication Context', classes: 'bg-[#6C63D9]/10 text-[#6C63D9] border-[#6C63D9]/30', icon: CheckCircle2 },
    'UNEXPLAINED': { label: 'Incomplete Info', classes: 'bg-[#C96778]/10 text-[#C96778] border-[#C96778]/30', icon: AlertTriangle },
  };

  const config = map[status] ?? { label: 'Unresolved', classes: 'bg-[var(--bg-main)] text-[var(--text-muted)] border-[var(--border-ui)]', icon: Info };
  const Icon = config.icon;

  return (
    <div className={`flex items-center text-[9px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-[6px] border ${config.classes}`}>
      <Icon className="w-3 h-3 mr-1.5 shrink-0" />
      {config.label}
    </div>
  );
}
