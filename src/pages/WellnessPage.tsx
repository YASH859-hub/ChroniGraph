import { BookOpen } from "lucide-react";

export function WellnessPage() {
  return (
    <div className="flex-1 overflow-y-auto p-6 md:p-10 bg-[var(--bg-main)]">
      <div className="max-w-4xl mx-auto space-y-12">
        <header className="space-y-4">
          <div className="text-[11px] font-bold uppercase tracking-widest text-[#3D8B7A] flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-[#3D8B7A]"></span>
            Wellness Tracking
          </div>
          <h1 className="text-3xl md:text-4xl font-medium text-[var(--text-primary)] font-brand">Wellness Integration</h1>
          <p className="text-[var(--text-muted)] text-base md:text-lg leading-relaxed max-w-2xl">
            Monitor holistic health metrics aligned with your clinical data. Wellness paths are dynamically evaluated to observe changes in multimorbidity state over time.
          </p>
        </header>

        <section className="bg-[var(--bg-surface)] border border-[var(--border-ui)] rounded-2xl p-6 md:p-8 space-y-6">
           <div className="flex items-center gap-3 text-[#D9A441] mb-2">
              <BookOpen className="w-5 h-5" />
              <h3 className="font-semibold text-sm uppercase tracking-wider">Module Under Construction</h3>
           </div>
           <p className="text-[var(--text-muted)] leading-relaxed text-sm">
             The wellness module leverages the core C++ reasoning engine to combine qualitative patient-reported outcomes with quantitative clinical inputs. This area will soon house the temporal tracking charts and lifestyle intervention graphs.
           </p>
        </section>
      </div>
    </div>
  );
}
