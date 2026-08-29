import { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Activity, Plus, ArrowRight, Clock, ShieldAlert, CheckCircle2, AlertCircle } from "lucide-react";
import { useStore } from "../store/useStore";
import { formatDistanceToNow } from "date-fns";

export function DashboardPage() {
  const { cases, loadDemoCases } = useStore();
  const navigate = useNavigate();

  useEffect(() => {
    loadDemoCases();
  }, [loadDemoCases]);

  const activeCases = cases.length;
  const requiresReview = cases.filter(c => c.status === 'ANALYZED' && c.analysisResult?.findings.some(f => f.status === 'REQUIRES_HUMAN_REVIEW')).length;
  const unresolvedFindings = cases.reduce((acc, c) => acc + (c.analysisResult?.findings.filter(f => f.status === 'INFORMATION_INCOMPLETE' || f.status === 'UNRESOLVED').length || 0), 0);
  const complexCases = cases.filter(c => c.analysisResult?.priority === 'Complex Interaction' || c.analysisResult?.priority === 'Multiple Unresolved Factors').length;

  const primaryCase = cases[0];
  const secondaryCases = cases.slice(1);

  return (
    <div className="flex-1 overflow-auto bg-[var(--bg-main)] p-6 sm:p-10">
      <div className="max-w-7xl mx-auto space-y-12">
        
        {/* Premium Header */}
        <div className="relative rounded-[16px] overflow-hidden bg-[var(--bg-surface)] border border-[var(--border-ui)] shadow-sm">
          <div className="absolute inset-0 right-0 w-1/2 ml-auto living-context-graph opacity-60"></div>
          <div className="relative z-10 p-8 md:p-12 md:w-2/3">
            <h1 className="text-3xl md:text-4xl font-semibold text-[var(--text-primary)] font-brand mb-3 tracking-tight">Good morning</h1>
            <p className="text-[var(--text-muted)] text-base md:text-lg max-w-lg mb-8 leading-relaxed">
              Understand the relationships across your active analyses. Review complex patient interactions and information gaps.
            </p>
            <Link to="/cases/new" className="inline-flex items-center justify-center bg-[#14201C] text-white px-6 py-3 rounded-md text-sm font-medium hover:bg-[#3D8B7A] transition-all duration-300 shadow-[0_2px_10px_rgba(20,32,28,0.1)] group">
              <Plus className="w-4 h-4 mr-2" /> Start New Analysis
              <ArrowRight className="w-4 h-4 ml-2 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300" />
            </Link>
          </div>
        </div>

        {/* Asymmetric Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Main Column: Featured Case */}
          <div className="lg:col-span-8 space-y-6">
            <h2 className="text-[11px] uppercase tracking-widest font-semibold text-[var(--text-muted)] pl-1">Primary Active Analysis</h2>
            
            {primaryCase ? (
              <div className="bg-[var(--bg-surface)] border border-[var(--border-ui)] rounded-[12px] p-8 shadow-sm group">
                <div className="flex items-start justify-between mb-8">
                  <div>
                    <div className="text-xs font-mono text-[var(--text-muted)] mb-2">CASE ID: {primaryCase.id.split('-')[1] || primaryCase.id.substring(0,6)}</div>
                    <h3 className="text-2xl font-brand font-medium text-[var(--text-primary)]">Synthetic Patient</h3>
                  </div>
                  <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#E9E7FF] text-[#6C63D9] text-xs font-medium">
                    <Activity className="w-3.5 h-3.5" />
                    Complex Interaction
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-10">
                  <div>
                    <div className="text-sm font-medium text-[var(--text-muted)] mb-3">Identified Conditions</div>
                    <div className="flex flex-wrap gap-2">
                      {primaryCase.conditions.map(condition => (
                        <span key={condition} className="px-3 py-1 rounded-[6px] bg-[var(--bg-soft)] border border-[var(--border-ui)] text-[var(--text-primary)] text-sm">
                          {condition}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div>
                    <div className="text-sm font-medium text-[var(--text-muted)] mb-3">System Insights</div>
                    <div className="space-y-3">
                      <div className="flex items-center gap-3 text-sm text-[var(--text-primary)]">
                        <div className="w-1.5 h-1.5 rounded-full bg-[#6C63D9]"></div>
                        Interaction pathways: <span className="font-mono ml-auto">03</span>
                      </div>
                      <div className="flex items-center gap-3 text-sm text-[var(--text-primary)]">
                        <div className="w-1.5 h-1.5 rounded-full bg-[#D9A441]"></div>
                        Information gaps: <span className="font-mono ml-auto">01</span>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center justify-between border-t border-[var(--border-ui)] pt-6">
                  <div className="flex items-center text-xs text-[var(--text-muted)]">
                    <Clock className="w-3.5 h-3.5 mr-1.5" /> 
                    Updated {formatDistanceToNow(new Date(primaryCase.updatedAt), { addSuffix: true })}
                  </div>
                  <button 
                    onClick={() => navigate(`/cases/${primaryCase.id}`)}
                    className="flex items-center text-[#3D8B7A] font-medium text-sm hover:text-[#14201C] transition-colors"
                  >
                    Continue Analysis <ArrowRight className="w-4 h-4 ml-1.5" />
                  </button>
                </div>
              </div>
            ) : (
              <div className="bg-[var(--bg-surface)] border border-[var(--border-ui)] rounded-[12px] p-8 text-center text-[var(--text-muted)]">
                No active cases found.
              </div>
            )}

            {/* Other Recent Cases */}
            {secondaryCases.length > 0 && (
              <div className="mt-8">
                <h2 className="text-[11px] uppercase tracking-widest font-semibold text-[var(--text-muted)] pl-1 mb-4">Other Recent Cases</h2>
                <div className="space-y-3">
                  {secondaryCases.map(patientCase => (
                    <button 
                      key={patientCase.id}
                      onClick={() => navigate(`/cases/${patientCase.id}`)}
                      className="w-full text-left bg-[var(--bg-surface)] border border-[var(--border-ui)] rounded-[8px] p-4 flex items-center justify-between hover:bg-[var(--bg-soft)] transition-colors group"
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-2 h-2 rounded-full bg-[#3D8B7A]"></div>
                        <div>
                          <div className="text-sm font-medium text-[var(--text-primary)]">Synthetic Patient</div>
                          <div className="text-xs text-[var(--text-muted)]">{patientCase.conditions.join(', ')}</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="text-xs font-mono text-[var(--text-muted)]">#{patientCase.id.substring(0,6)}</div>
                        <ArrowRight className="w-4 h-4 text-[var(--text-muted)] group-hover:text-[var(--text-primary)] transition-colors" />
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Side Column: Smaller metrics & insights */}
          <div className="lg:col-span-4 space-y-6">
            <h2 className="text-[11px] uppercase tracking-widest font-semibold text-[var(--text-muted)] pl-1">System Overview</h2>
            
            <div className="bg-[var(--bg-surface)] border border-[var(--border-ui)] rounded-[12px] p-6 space-y-6">
              
              <div className="flex items-start justify-between">
                <div>
                  <div className="text-xs font-medium text-[var(--text-muted)] mb-1">Total Active Analyses</div>
                  <div className="text-3xl font-brand font-medium text-[var(--text-primary)]">{activeCases}</div>
                </div>
                <div className="p-2 bg-[var(--bg-soft)] rounded-md"><Activity className="w-4 h-4 text-[var(--text-primary)]" /></div>
              </div>

              <hr className="border-[var(--border-ui)]" />

              <div className="flex items-start justify-between">
                <div>
                  <div className="text-xs font-medium text-[var(--text-muted)] mb-1">Cases Requiring Review</div>
                  <div className="text-xl font-brand font-medium text-[#D9A441]">{requiresReview}</div>
                </div>
                <div className="p-2 bg-[#D9A441]/10 rounded-md"><AlertCircle className="w-4 h-4 text-[#D9A441]" /></div>
              </div>

              <hr className="border-[var(--border-ui)]" />

              <div className="flex items-start justify-between">
                <div>
                  <div className="text-xs font-medium text-[var(--text-muted)] mb-1">Unresolved Findings</div>
                  <div className="text-xl font-brand font-medium text-[#C96778]">{unresolvedFindings}</div>
                </div>
                <div className="p-2 bg-[#C96778]/10 rounded-md"><ShieldAlert className="w-4 h-4 text-[#C96778]" /></div>
              </div>
              
            </div>
            
            <div className="bg-[var(--bg-soft)] border border-[var(--border-ui)] rounded-[12px] p-6 text-sm text-[var(--text-muted)] leading-relaxed">
              <strong className="text-[var(--text-primary)] block mb-1">About the Inference Engine</strong>
              ChroniGraph applies advanced context reasoning across clinical pathways to identify non-obvious relationships. Purple indicators represent confirmed reasoning pathways. Amber represents gaps.
            </div>
          </div>
          
        </div>

      </div>
    </div>
  );
}
