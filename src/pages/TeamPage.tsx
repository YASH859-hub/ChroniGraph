import { User, GraduationCap } from "lucide-react";

export function TeamPage() {
  return (
    <div className="flex-1 overflow-y-auto p-6 md:p-10 bg-[var(--bg-main)]">
      <div className="max-w-4xl mx-auto space-y-12">
        <header className="space-y-4">
          <div className="text-[11px] font-bold uppercase tracking-widest text-[#3D8B7A] flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-[#3D8B7A]"></span>
            Research & Development
          </div>
          <h1 className="text-3xl md:text-4xl font-medium text-[var(--text-primary)] font-brand">Our Team</h1>
          <p className="text-[var(--text-muted)] text-base md:text-lg leading-relaxed max-w-2xl">
            Meet the researchers and developers dedicated to untangling the complexities of clinical multimorbidity through advanced computational engines.
          </p>
        </header>

        <section className="bg-[var(--bg-surface)] border border-[var(--border-ui)] rounded-2xl p-8 flex flex-col md:flex-row gap-8 items-start">
          <div className="w-24 h-24 rounded-full bg-[var(--bg-soft)] border border-[var(--border-ui)] flex items-center justify-center shrink-0">
             <User size={40} className="text-[#6C63D9]" />
          </div>
          <div className="space-y-4">
            <div>
              <h2 className="text-2xl font-brand font-medium text-[var(--text-primary)]">Purva Kadam</h2>
              <div className="flex items-center gap-2 text-[#3D8B7A] mt-1">
                <GraduationCap size={16} />
                <span className="text-sm font-semibold tracking-wide uppercase">MSc Bioinformatics Student</span>
              </div>
            </div>
            <p className="text-[var(--text-muted)] leading-relaxed text-sm max-w-2xl">
              Purva brings a deep understanding of biological systems and computational algorithms to the ChroniGraph project. Combining bioinformatics methodologies with high-performance software architecture, her work focuses on modeling complex biological interactions and creating explainable AI-driven reasoning pipelines that bridge the gap between raw medical data and actionable clinical insights.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
