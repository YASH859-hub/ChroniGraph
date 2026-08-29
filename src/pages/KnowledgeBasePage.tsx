import { useState, useEffect } from "react";
import { Search, BookOpen, Layers, GitMerge, FileText, ArrowRight } from "lucide-react";
import { KNOWLEDGE_BASE } from "../shared/knowledge";

export function KnowledgeBasePage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [activeCategory, setActiveCategory] = useState<string>("All Categories");
  const [selectedRuleId, setSelectedRuleId] = useState<string | null>(null);

  const categories = ["All Categories", ...Array.from(new Set(KNOWLEDGE_BASE.map(r => r.category)))];

  const filteredRules = KNOWLEDGE_BASE.filter(rule => {
    const matchesSearch = rule.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          rule.explanation.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = activeCategory === "All Categories" || rule.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  // Select first rule by default when filters change
  useEffect(() => {
    if (filteredRules.length > 0) {
      if (!selectedRuleId || !filteredRules.find(r => r.id === selectedRuleId)) {
        setSelectedRuleId(filteredRules[0].id);
      }
    } else {
      setSelectedRuleId(null);
    }
  }, [filteredRules, selectedRuleId]);

  const selectedRule = KNOWLEDGE_BASE.find(r => r.id === selectedRuleId);

  return (
    <div className="flex h-full bg-[var(--bg-main)] overflow-hidden">
      
      {/* Left Sidebar - Rule Explorer & Filters */}
      <div className="w-[380px] flex flex-col border-r border-[var(--border-ui)] bg-[var(--bg-surface)] shrink-0 z-10 shadow-[4px_0_24px_rgba(0,0,0,0.02)]">
        
        {/* Sticky Header & Filters */}
        <div className="p-6 border-b border-[var(--border-ui)] bg-[var(--bg-surface)] sticky top-0 z-20">
          <h1 className="text-2xl font-medium font-brand text-[var(--text-primary)] mb-1">Knowledge Base</h1>
          <p className="text-xs text-[var(--text-muted)] mb-6">Explore the inference rules and pathways powering the reasoning engine.</p>
          
          <div className="relative mb-5">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" />
            <input 
              type="text" 
              placeholder="Search rules or context..." 
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 bg-[var(--bg-main)] border border-[var(--border-ui)] rounded-[8px] text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:border-[#3D8B7A] focus:ring-1 focus:ring-[#3D8B7A] outline-none shadow-inner transition-all"
            />
          </div>

          <div className="flex overflow-x-auto pb-2 -mx-2 px-2 scrollbar-hide hide-scrollbar gap-2">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`whitespace-nowrap px-3 py-1.5 rounded-[6px] text-[11px] font-semibold tracking-wider transition-all border ${
                  activeCategory === cat 
                    ? 'bg-[#14201C] text-white border-[#14201C]' 
                    : 'bg-[var(--bg-main)] text-[var(--text-muted)] border-[var(--border-ui)] hover:border-[#3D8B7A] hover:text-[#3D8B7A]'
                }`}
              >
                {cat.toUpperCase()}
              </button>
            ))}
          </div>
        </div>

        {/* Rule List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          {filteredRules.map(rule => {
            const isSelected = selectedRuleId === rule.id;
            return (
              <button 
                key={rule.id}
                onClick={() => setSelectedRuleId(rule.id)}
                className={`w-full text-left p-4 rounded-[8px] border transition-all duration-200 ${
                  isSelected 
                    ? 'bg-[#3D8B7A]/5 border-[#3D8B7A]/30 shadow-sm' 
                    : 'bg-transparent border-transparent hover:bg-[var(--bg-soft)]'
                }`}
              >
                <div className="flex justify-between items-start mb-1">
                  <span className={`text-[10px] font-mono px-2 py-0.5 rounded ${isSelected ? 'text-[#3D8B7A] bg-[#3D8B7A]/10' : 'text-[var(--text-muted)] bg-[var(--bg-main)] border border-[var(--border-ui)]'}`}>
                    {rule.id}
                  </span>
                  <span className="text-[10px] font-semibold uppercase tracking-widest text-[var(--text-muted)]">
                    PR {rule.priority}
                  </span>
                </div>
                <h3 className={`text-sm font-medium leading-tight mt-2 ${isSelected ? 'text-[var(--text-primary)]' : 'text-[var(--text-primary)]/80'}`}>
                  {rule.name}
                </h3>
              </button>
            );
          })}
          
          {filteredRules.length === 0 && (
            <div className="text-center py-10 px-4 text-[var(--text-muted)] text-sm border border-dashed border-[var(--border-ui)] rounded-[8px] bg-[var(--bg-main)]">
              No rules matching your criteria.
            </div>
          )}
        </div>
      </div>

      {/* Right Content - Context Inspector */}
      <div className="flex-1 overflow-auto bg-[var(--bg-main)] relative">
        {/* Subtle biological background mesh */}
        <div className="absolute inset-0 opacity-[0.02] pointer-events-none" style={{ backgroundImage: 'radial-gradient(#14201C 1px, transparent 1px)', backgroundSize: '32px 32px' }} />

        {selectedRule ? (
          <div className="max-w-4xl mx-auto p-8 lg:p-12 animate-in fade-in duration-300">
            <div className="mb-8 inline-flex items-center gap-3 px-3 py-1 bg-[var(--bg-surface)] border border-[var(--border-ui)] rounded-[6px] shadow-sm">
              <span className="text-[11px] font-semibold uppercase tracking-widest text-[var(--text-muted)]">Category</span>
              <span className="w-1 h-1 rounded-full bg-[var(--border-ui)]" />
              <span className="text-[11px] font-semibold uppercase tracking-widest text-[#3D8B7A]">{selectedRule.category}</span>
            </div>

            <h2 className="text-4xl font-medium font-brand text-[var(--text-primary)] mb-6 leading-tight">
              {selectedRule.name}
            </h2>
            
            <div className="bg-[var(--bg-surface)] border border-[var(--border-ui)] rounded-[12px] p-6 lg:p-8 shadow-sm mb-8">
              <h3 className="text-xs font-semibold uppercase tracking-widest text-[var(--text-muted)] mb-3 flex items-center gap-2">
                <FileText className="w-4 h-4" /> Clinical Context
              </h3>
              <p className="text-[var(--text-primary)] text-base leading-relaxed">
                {selectedRule.explanation}
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 relative">
              {/* Central connection line for visual flow on large screens */}
              <div className="hidden lg:block absolute left-1/2 top-8 bottom-8 w-px bg-gradient-to-b from-transparent via-[var(--border-ui)] to-transparent -translate-x-1/2" />
              <div className="hidden lg:flex absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 bg-[var(--bg-main)] border border-[var(--border-ui)] rounded-full items-center justify-center text-[var(--text-muted)] z-10 shadow-sm">
                <ArrowRight className="w-4 h-4" />
              </div>

              {/* Required Facts */}
              <div className="bg-[var(--bg-surface)] border border-[var(--border-ui)] rounded-[12px] p-6 shadow-sm relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-[#D9A441]/5 rounded-bl-[100px] pointer-events-none" />
                <h3 className="text-xs font-semibold uppercase tracking-widest text-[var(--text-muted)] mb-6 flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-[#D9A441]" /> Input Prerequisites
                </h3>
                <ul className="space-y-3">
                  {selectedRule.requiredFacts.map((fact, i) => (
                    <li key={i} className="flex items-start gap-3 text-sm">
                      <span className="mt-1 w-1.5 h-1.5 rounded-full bg-[#D9A441] shrink-0 shadow-[0_0_8px_rgba(217,164,65,0.4)]" />
                      <span className="font-mono text-[var(--text-primary)]">{fact.replace(/_/g, ' ')}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Generated Facts */}
              <div className="bg-[var(--bg-surface)] border border-[var(--border-ui)] rounded-[12px] p-6 shadow-sm relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-[#6C63D9]/5 rounded-bl-[100px] pointer-events-none" />
                <h3 className="text-xs font-semibold uppercase tracking-widest text-[var(--text-muted)] mb-6 flex items-center gap-2">
                  <Layers className="w-4 h-4 text-[#6C63D9]" /> Derived Inferences
                </h3>
                <ul className="space-y-3">
                  {selectedRule.generatedFacts.map((fact, i) => (
                    <li key={i} className="flex items-start gap-3 text-sm">
                      <span className="mt-1 w-1.5 h-1.5 rounded-full bg-[#6C63D9] shrink-0 shadow-[0_0_8px_rgba(108,99,217,0.4)]" />
                      <span className="font-mono text-[var(--text-primary)]">{fact.replace(/_/g, ' ')}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Execution Metadata */}
            <div className="mt-8 flex items-center gap-6 pt-6 border-t border-[var(--border-ui)]">
              <div className="flex items-center gap-2 text-sm text-[var(--text-muted)]">
                <GitMerge className="w-4 h-4" /> Priority Level: <span className="font-mono text-[var(--text-primary)]">{selectedRule.priority}</span>
              </div>
              <div className="text-xs text-[var(--text-muted)] bg-[var(--bg-surface)] border border-[var(--border-ui)] px-3 py-1.5 rounded-[6px]">
                Engine: Forward Chaining
              </div>
            </div>
          </div>
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-[var(--text-muted)]">
            <Layers className="w-12 h-12 mb-4 opacity-20" />
            <p className="text-lg">Select a rule to view details</p>
          </div>
        )}
      </div>
    </div>
  );
}
