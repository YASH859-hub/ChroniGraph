import { Activity } from "lucide-react";

export function RoutinePage() {
  return (
    <div className="flex-1 overflow-y-auto p-6 md:p-10 bg-[var(--bg-main)]">
      <div className="max-w-4xl mx-auto space-y-12">
        <header className="space-y-4">
          <div className="text-[11px] font-bold uppercase tracking-widest text-[#3D8B7A] flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-[#3D8B7A]"></span>
            Clinical Routines
          </div>
          <h1 className="text-3xl md:text-4xl font-medium text-[var(--text-primary)] font-brand">Care Routines</h1>
          <p className="text-[var(--text-muted)] text-base md:text-lg leading-relaxed max-w-2xl">
            Generate and manage daily clinical routines that map directly back to the active treatment pathways identified by the reasoning engine.
          </p>
        </header>

        <section className="bg-[var(--bg-surface)] border border-[var(--border-ui)] rounded-2xl p-6 md:p-8 space-y-6">
           <div className="flex items-center gap-3 text-[#3D8B7A] mb-2">
              <Activity className="w-5 h-5" />
              <h3 className="font-semibold text-sm uppercase tracking-wider">Automated Routine Synthesis</h3>
           </div>
           <p className="text-[var(--text-muted)] leading-relaxed text-sm">
             Based on the patient's analyzed interaction graph, care routines avoid negative contraindications and emphasize synergistic lifestyle modifications. Check back later for the interactive schedule visualization.
           </p>
        </section>
      </div>
    </div>
  );
}
