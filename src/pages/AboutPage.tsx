import { FileText, GitBranch, Cpu, AlertTriangle } from "lucide-react";

export function AboutPage() {
  return (
    <div className="flex-1 overflow-auto bg-[var(--bg-main)]">
      <div className="max-w-4xl mx-auto p-8 lg:p-16 lg:pb-32 animate-in fade-in slide-in-from-bottom-4 duration-500">
        
        <div className="mb-16">
          <div className="text-[11px] font-semibold uppercase tracking-widest text-[#3D8B7A] mb-3">Documentation</div>
          <h1 className="text-4xl font-medium font-brand text-[var(--text-primary)] mb-4">System Architecture & Limitations</h1>
          <p className="text-[var(--text-muted)] text-lg max-w-2xl leading-relaxed">
            Technical documentation for the ChroniGraph explainable multimorbidity interaction analysis platform.
          </p>
        </div>

        <div className="space-y-16">
          <section>
            <div className="flex items-center mb-6">
              <div className="w-10 h-10 rounded-full bg-[#14201C] border border-[var(--border-ui)] flex items-center justify-center mr-4 shadow-sm">
                <Cpu className="w-5 h-5 text-white" />
              </div>
              <h2 className="text-2xl font-medium font-brand text-[var(--text-primary)]">Reasoning Architecture</h2>
            </div>
            <p className="text-[var(--text-muted)] leading-relaxed mb-6">
              ChroniGraph employs a forward-chaining inference engine designed to process disparate medical context (conditions, medications, laboratory values) and generate interaction explanations. 
            </p>
            <div className="bg-[var(--bg-surface)] border border-[var(--border-ui)] rounded-[12px] p-8 shadow-inner overflow-hidden relative">
              {/* Decorative Mesh */}
              <div className="absolute inset-0 opacity-[0.02] pointer-events-none" style={{ backgroundImage: 'radial-gradient(#14201C 1px, transparent 1px)', backgroundSize: '16px 16px' }} />
              
              <div className="font-mono text-sm text-[var(--text-primary)] relative z-10 whitespace-pre-wrap leading-relaxed">
{`Patient Input
      ↓
Patient Data Model
      ↓
Fact Generator       (Converts raw data to base facts)
      ↓
Generated Facts
      ↓
Rule Engine          (Forward chains configured knowledge base)
      ↓
Triggered Rules
      ↓
Interaction Analyzer (Resolves conflicts and multi-factor scenarios)
      ↓
Finding Classification
      ↓
Dependency Graph     (Maps logical dependencies for UI)
      ↓
Explanation Engine
      ↓
Analysis Result`}
              </div>
            </div>
          </section>

          <section>
            <div className="flex items-center mb-6">
              <div className="w-10 h-10 rounded-full bg-[#6C63D9]/10 border border-[#6C63D9]/30 flex items-center justify-center mr-4 shadow-sm">
                <GitBranch className="w-5 h-5 text-[#6C63D9]" />
              </div>
              <h2 className="text-2xl font-medium font-brand text-[var(--text-primary)]">Future C++ Engine Readiness</h2>
            </div>
            <p className="text-[var(--text-muted)] leading-relaxed">
              While the current implementation utilizes a TypeScript-based reasoning engine for immediate execution in browser and Node environments, the architecture abstracts the reasoning pipeline. The system is designed such that the core logic can be swapped with a highly performant C++20 reasoning engine behind the API layer in future iterations without requiring frontend refactoring.
            </p>
          </section>

          <section className="bg-[#D9A441]/5 border border-[#D9A441]/30 rounded-[16px] p-8 lg:p-10 shadow-sm relative overflow-hidden">
            <div className="absolute -top-10 -right-10 w-40 h-40 bg-[#D9A441]/10 rounded-full blur-3xl pointer-events-none" />
            
            <div className="flex items-center mb-6 text-[#D9A441] relative z-10">
              <AlertTriangle className="w-6 h-6 mr-3" />
              <h2 className="text-2xl font-medium font-brand">Safety and Limitations</h2>
            </div>
            <ul className="space-y-4 text-[var(--text-primary)] text-sm list-disc pl-6 relative z-10 leading-relaxed">
              <li><strong>Educational Purpose:</strong> This application is strictly an educational and research-oriented software system.</li>
              <li><strong>Synthetic Data:</strong> The knowledge base and demo patients use synthetic, highly simplified data logic that is not clinically validated.</li>
              <li><strong>No Medical Advice:</strong> ChroniGraph must never be used to diagnose patients, recommend treatments, alter medication regimens, or provide any clinical decision support.</li>
              <li><strong>Knowledge Gap:</strong> Unresolved findings only mean the simulation lacks a modeled rule, not that the finding is benign or clinically inexplicable.</li>
            </ul>
          </section>

          <section>
            <div className="flex items-center mb-6">
              <div className="w-10 h-10 rounded-full bg-[var(--bg-surface)] border border-[var(--border-ui)] flex items-center justify-center mr-4 shadow-sm">
                <FileText className="w-5 h-5 text-[var(--text-primary)]" />
              </div>
              <h2 className="text-2xl font-medium font-brand text-[var(--text-primary)]">Knowledge Representation</h2>
            </div>
            <p className="text-[var(--text-muted)] leading-relaxed">
              Rules are stored as configuration objects that require specific facts (e.g., <code className="text-xs bg-[var(--bg-surface)] px-1.5 py-0.5 rounded border border-[var(--border-ui)] font-mono text-[var(--text-primary)]">CONDITION:CHRONIC_KIDNEY_DISEASE</code> and <code className="text-xs bg-[var(--bg-surface)] px-1.5 py-0.5 rounded border border-[var(--border-ui)] font-mono text-[var(--text-primary)]">LAB_HIGH:CREATININE</code>). The engine evaluates these continuously until no new inferences can be made, preventing infinite loops via state hashing.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
