import { Infinity, Settings, Workflow, Network } from "lucide-react";
import { Link } from "react-router-dom";

export function DiscoverPage() {
  return (
    <div className="flex-1 overflow-y-auto p-6 md:p-10 bg-[var(--bg-main)]">
      <div className="max-w-4xl mx-auto space-y-12 pb-20">
        <header className="space-y-4">
          <div className="text-[11px] font-bold uppercase tracking-widest text-[#3D8B7A] flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-[#3D8B7A]"></span>
            Platform Architecture
          </div>
          <h1 className="text-3xl md:text-4xl font-medium text-[var(--text-primary)] font-brand">How ChroniGraph Works</h1>
          <p className="text-[var(--text-muted)] text-base md:text-lg leading-relaxed max-w-2xl">
            ChroniGraph is a state-of-the-art educational and clinical reasoning platform designed to unravel the complexities of multimorbidity.
          </p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <section className="bg-[var(--bg-surface)] border border-[var(--border-ui)] rounded-2xl p-6 md:p-8 space-y-4">
            <div className="w-10 h-10 rounded-full bg-[#3D8B7A]/10 border border-[#3D8B7A]/20 flex items-center justify-center text-[#3D8B7A]">
              <Settings size={20} />
            </div>
            <h3 className="font-brand font-medium text-lg text-[var(--text-primary)]">High-Performance C++ Engine</h3>
            <p className="text-[var(--text-muted)] leading-relaxed text-sm">
              At its core, the main engine is built in C++, powering the rigorous rule-processing, state hashing, and forward-chaining inference algorithms. This architecture ensures that complex relational graphs and knowledge bases are evaluated with maximum efficiency.
            </p>
          </section>

          <section className="bg-[var(--bg-surface)] border border-[var(--border-ui)] rounded-2xl p-6 md:p-8 space-y-4">
            <div className="w-10 h-10 rounded-full bg-[#6C63D9]/10 border border-[#6C63D9]/20 flex items-center justify-center text-[#6C63D9]">
              <Network size={20} />
            </div>
            <h3 className="font-brand font-medium text-lg text-[var(--text-primary)]">Biological Interaction Maps</h3>
            <p className="text-[var(--text-muted)] leading-relaxed text-sm">
              The engine processes disparate medical contexts—such as chronic conditions, medications, symptoms, and laboratory observations—generating clear, explainable interaction pathways using advanced directed acyclic graphs.
            </p>
          </section>

          <section className="bg-[var(--bg-surface)] border border-[var(--border-ui)] rounded-2xl p-6 md:p-8 space-y-4 md:col-span-2">
            <div className="w-10 h-10 rounded-full bg-[#D9A441]/10 border border-[#D9A441]/20 flex items-center justify-center text-[#D9A441]">
              <Workflow size={20} />
            </div>
            <h3 className="font-brand font-medium text-lg text-[var(--text-primary)]">Forward-Chaining Inference</h3>
            <p className="text-[var(--text-muted)] leading-relaxed text-sm max-w-3xl">
              By applying clinical logic rules recursively, the system discovers hidden medical relationships and identifies critical information gaps before they compound into larger issues. This enables a dynamic, contextual evaluation of patient care scenarios rather than isolated condition analysis.
            </p>
          </section>
        </div>

        <div className="pt-8 border-t border-[var(--border-ui)] flex items-center justify-between">
          <div className="flex items-center gap-2 text-[var(--text-primary)]">
            <Infinity size={24} strokeWidth={1.5} className="text-[#3D8B7A]" />
            <span className="font-medium font-brand">Ready to explore?</span>
          </div>
          <Link to="/cases/new" className="bg-[#3D8B7A] text-white text-sm font-medium px-6 py-2.5 rounded-full hover:bg-[#2c6559] transition-colors">
            Begin Analysis
          </Link>
        </div>
      </div>
    </div>
  );
}
