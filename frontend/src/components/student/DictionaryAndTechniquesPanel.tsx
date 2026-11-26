import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { BookMarked, Play, Search, Volume2, AlertTriangle } from 'lucide-react';
import { apiFetch } from '../../lib/api';
import type { DictionaryTerm, TechniqueAnimation } from '../../types';

export const DictionaryPanel: React.FC = () => {
  const [terms, setTerms] = useState<DictionaryTerm[]>([]);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [selected, setSelected] = useState<DictionaryTerm | null>(null);

  useEffect(() => {
    apiFetch<DictionaryTerm[]>('/learning/dictionary/').then((data) => {
      setTerms(data);
      if (data.length) setSelected(data[0]);
    }).catch(() => {});
  }, []);

  const filtered = terms.filter(
    (t) =>
      (category === 'all' || t.category === category) &&
      (!query.trim() ||
        t.term.toLowerCase().includes(query.toLowerCase()) ||
        t.definition_en.toLowerCase().includes(query.toLowerCase()) ||
        t.explanation_ta.toLowerCase().includes(query.toLowerCase()))
  );

  const speak = (text: string) => {
    if ('speechSynthesis' in window) {
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'en-US';
      window.speechSynthesis.speak(utter);
    }
  };

  return (
    <div className="space-y-5">
      <div className="aayvagam-card p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search scientific terms (English or Tamil)..."
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-[#E2EAE5] text-sm"
          />
        </div>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="px-3.5 py-2 rounded-xl border border-[#E2EAE5] bg-white text-sm"
        >
          <option value="all">All Categories</option>
          <option value="molecular_biology">Molecular Biology</option>
          <option value="microbiology">Microbiology</option>
          <option value="biochemistry">Biochemistry</option>
          <option value="genetics">Genetics</option>
          <option value="biotechnology">Biotechnology</option>
        </select>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 space-y-2 max-h-[540px] overflow-y-auto pr-1">
          {filtered.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSelected(t)}
              className={`w-full text-left p-4 rounded-xl border transition-colors ${
                selected?.id === t.id
                  ? 'bg-[#D9F8E8] border-[#0B8F68]'
                  : 'bg-white border-[#E2EAE5] hover:bg-[#F0FAF4]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-heading font-bold text-sm text-[#17212B]">{t.term}</span>
                <span className="text-[11px] font-semibold text-[#0B8F68] capitalize">
                  {t.category.replace('_', ' ')}
                </span>
              </div>
              <p className="text-xs text-[#64748B] mt-1 line-clamp-2">{t.definition_en}</p>
            </button>
          ))}
        </div>

        <div className="lg:col-span-7">
          {selected ? (
            <div className="aayvagam-card p-6 space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="text-xs font-bold uppercase text-[#0B8F68]">
                    {selected.category.replace('_', ' ')}
                  </span>
                  <h2 className="font-heading text-2xl font-extrabold text-[#17212B] mt-1">
                    {selected.term}
                  </h2>
                  {selected.pronunciation && (
                    <p className="text-xs text-[#64748B] mt-0.5">/{selected.pronunciation}/</p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => speak(selected.term)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F0FAF4] border border-[#D9F8E8] text-xs font-semibold text-[#0B8F68]"
                >
                  <Volume2 className="w-4 h-4" /> Pronounce
                </button>
              </div>

              <div className="p-4 rounded-xl bg-[#F0FAF4] border border-[#D9F8E8] space-y-2">
                <h3 className="text-xs font-bold uppercase text-[#0B8F68]">English Definition</h3>
                <p className="text-sm text-[#17212B] leading-relaxed">{selected.definition_en}</p>
              </div>

              {selected.explanation_ta && (
                <div className="p-4 rounded-xl bg-white border border-[#E2EAE5] space-y-1.5">
                  <h3 className="text-xs font-bold uppercase text-[#0B8F68]">
                    தமிழ் விளக்கம் (Tamil Explanation)
                  </h3>
                  <p className="text-sm text-[#17212B] leading-relaxed">{selected.explanation_ta}</p>
                </div>
              )}

              {/* Interactive Concept Visual */}
              <div className="p-4 rounded-xl bg-[#0E1A24] text-white flex items-center justify-between gap-4 overflow-hidden">
                <div className="space-y-1">
                  <span className="text-[11px] uppercase tracking-wider text-[#10B981] font-bold">
                    Concept Animation
                  </span>
                  <p className="text-xs text-slate-300">
                    Dynamic molecular representation for {selected.term}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {[0, 1, 2, 3].map((i) => (
                    <motion.div
                      key={i}
                      animate={{ y: [0, -10, 0], scale: [1, 1.15, 1] }}
                      transition={{ duration: 1.6, repeat: Infinity, delay: i * 0.25 }}
                      className="w-4 h-4 rounded-full bg-[#10B981]"
                    />
                  ))}
                </div>
              </div>

              {selected.related_terms?.length > 0 && (
                <div>
                  <h4 className="text-xs font-bold uppercase text-[#64748B] mb-2">Related Terms</h4>
                  <div className="flex flex-wrap gap-2">
                    {selected.related_terms.map((r) => (
                      <span
                        key={r}
                        className="px-3 py-1 rounded-full bg-[#D9F8E8] text-[#0B8F68] text-xs font-semibold"
                      >
                        {r}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="aayvagam-card p-8 text-center text-sm text-[#64748B]">
              <BookMarked className="w-8 h-8 text-[#0B8F68] mx-auto mb-2" />
              Select a term from the list to view its definition and animation.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export const TechniqueAnimationsPanel: React.FC = () => {
  const [techniques, setTechniques] = useState<TechniqueAnimation[]>([]);
  const [selected, setSelected] = useState<TechniqueAnimation | null>(null);
  const [activeStep, setActiveStep] = useState(0);

  useEffect(() => {
    apiFetch<TechniqueAnimation[]>('/learning/techniques/').then((data) => {
      setTechniques(data);
      if (data.length) setSelected(data[0]);
    }).catch(() => {});
  }, []);

  useEffect(() => {
    setActiveStep(0);
  }, [selected]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        {techniques.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setSelected(t)}
            className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition-colors ${
              selected?.id === t.id
                ? 'bg-[#0B8F68] text-white border-[#0B8F68]'
                : 'bg-white text-[#17212B] border-[#E2EAE5] hover:bg-[#F0FAF4]'
            }`}
          >
            {t.title}
          </button>
        ))}
      </div>

      {selected && (
        <div className="aayvagam-card p-6 space-y-5">
          <div>
            <span className="text-xs font-bold uppercase text-[#0B8F68]">{selected.category}</span>
            <h2 className="font-heading text-2xl font-extrabold text-[#17212B] mt-1">
              {selected.title}
            </h2>
            <p className="text-sm text-[#64748B] mt-1">{selected.introduction}</p>
          </div>

          {/* Interactive Step-by-Step Animated Simulator */}
          <div className="rounded-2xl bg-[#0E1A24] p-5 text-white space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[#10B981]">
                Interactive Technique Simulation — Step {activeStep + 1} of {selected.steps.length}
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setActiveStep((s) => Math.max(0, s - 1))}
                  disabled={activeStep === 0}
                  className="px-3 py-1 rounded-lg bg-white/10 text-xs font-semibold disabled:opacity-40"
                >
                  Previous
                </button>
                <button
                  type="button"
                  onClick={() => setActiveStep((s) => (s + 1) % selected.steps.length)}
                  className="px-3 py-1 rounded-lg bg-[#0B8F68] text-xs font-semibold inline-flex items-center gap-1"
                >
                  <Play className="w-3 h-3" /> Next Step
                </button>
              </div>
            </div>

            <motion.div
              key={`${selected.id}-${activeStep}`}
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              className="p-4 rounded-xl bg-white/5 border border-white/10 flex flex-col sm:flex-row items-center gap-4"
            >
              <motion.div
                animate={{ scale: [1, 1.08, 1], rotate: [0, 3, -3, 0] }}
                transition={{ duration: 2.2, repeat: Infinity }}
                className="w-16 h-16 rounded-2xl bg-[#0B8F68] flex items-center justify-center font-heading text-2xl font-extrabold shrink-0"
              >
                {activeStep + 1}
              </motion.div>
              <p className="text-sm text-slate-100 leading-relaxed">
                {selected.steps[activeStep]}
              </p>
            </motion.div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="aayvagam-soft-card p-4">
              <h3 className="font-heading font-bold text-sm text-[#0B8F68] mb-2">
                Required Materials
              </h3>
              <ul className="list-disc list-inside text-sm space-y-1">
                {selected.required_materials.map((m, i) => <li key={i}>{m}</li>)}
              </ul>
            </div>
            <div className="aayvagam-soft-card p-4">
              <h3 className="font-heading font-bold text-sm text-[#0B8F68] mb-2">
                Learning Objectives
              </h3>
              <ul className="list-disc list-inside text-sm space-y-1">
                {selected.learning_objectives.map((o, i) => <li key={i}>{o}</li>)}
              </ul>
            </div>
          </div>

          <div className="flex items-start gap-2.5 p-4 rounded-xl bg-[#FEF9EC] border border-[#F4B544]/40 text-xs text-[#78530E]">
            <AlertTriangle className="w-4 h-4 text-[#F4B544] shrink-0 mt-0.5" />
            <span>
              <strong>Educational Simulation Notice:</strong> {selected.safety_notes}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
