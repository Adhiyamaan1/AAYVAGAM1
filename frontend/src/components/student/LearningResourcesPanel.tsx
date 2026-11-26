import React, { useEffect, useState } from 'react';
import { BookOpen, FileText, Search, CheckCircle2 } from 'lucide-react';
import { apiFetch } from '../../lib/api';
import type { Subject, Topic } from '../../types';

export const LearningResourcesPanel: React.FC = () => {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [selectedSlug, setSelectedSlug] = useState<string>('all');
  const [query, setQuery] = useState('');
  const [selectedTopic, setSelectedTopic] = useState<Topic | null>(null);

  useEffect(() => {
    apiFetch<Subject[]>('/learning/subjects/').then(setSubjects).catch(() => {});
  }, []);

  const filteredSubjects = subjects.filter(
    (s) => selectedSlug === 'all' || s.slug === selectedSlug
  );

  const matchTopic = (t: Topic) =>
    !query.trim() ||
    t.title.toLowerCase().includes(query.toLowerCase()) ||
    t.content.toLowerCase().includes(query.toLowerCase());

  return (
    <div className="space-y-5">
      <div className="aayvagam-card p-4 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search topics, concepts, or practical notes..."
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-[#E2EAE5] text-sm focus:outline-none focus:border-[#0B8F68]"
          />
        </div>
        <select
          value={selectedSlug}
          onChange={(e) => setSelectedSlug(e.target.value)}
          className="px-3.5 py-2 rounded-xl border border-[#E2EAE5] bg-white text-sm font-medium"
        >
          <option value="all">All 6 Subjects</option>
          {subjects.map((s) => (
            <option key={s.id} value={s.slug}>
              {s.name}
            </option>
          ))}
        </select>
      </div>

      {selectedTopic ? (
        <div className="aayvagam-card p-6 space-y-5">
          <button
            type="button"
            onClick={() => setSelectedTopic(null)}
            className="text-xs font-semibold text-[#0B8F68] hover:underline"
          >
            ← Back to Subjects & Modules
          </button>
          <h2 className="font-heading text-2xl font-extrabold text-[#17212B]">
            {selectedTopic.title}
          </h2>

          {selectedTopic.learning_objectives?.length > 0 && (
            <div className="aayvagam-soft-card p-4">
              <h3 className="font-heading font-bold text-sm text-[#0B8F68] mb-2">
                Learning Objectives
              </h3>
              <ul className="space-y-1.5 text-sm text-[#17212B]">
                {selectedTopic.learning_objectives.map((obj, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#16A36A] shrink-0 mt-0.5" />
                    <span>{obj}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="prose prose-sm max-w-none text-[#17212B] leading-relaxed">
            <h3 className="font-heading font-bold text-base mb-1">Study Notes</h3>
            <p>{selectedTopic.content}</p>
          </div>

          {selectedTopic.practical_notes && (
            <div className="p-4 rounded-xl bg-[#FEF9EC] border border-[#F4B544]/40 text-sm text-[#78530E]">
              <strong>Practical Lab Note:</strong> {selectedTopic.practical_notes}
            </div>
          )}

          {selectedTopic.related_experiments?.length > 0 && (
            <div>
              <h4 className="font-heading font-bold text-sm text-[#17212B] mb-2">
                Related Experiments
              </h4>
              <div className="flex flex-wrap gap-2">
                {selectedTopic.related_experiments.map((exp, i) => (
                  <span
                    key={i}
                    className="px-3 py-1 rounded-full bg-[#D9F8E8] text-[#0B8F68] text-xs font-semibold"
                  >
                    {exp}
                  </span>
                ))}
              </div>
            </div>
          )}

          {selectedTopic.materials?.length > 0 && (
            <div>
              <h4 className="font-heading font-bold text-sm text-[#17212B] mb-2">
                Attached Resources & Handouts
              </h4>
              <div className="space-y-2">
                {selectedTopic.materials.map((m) => (
                  <div
                    key={m.id}
                    className="flex items-center justify-between p-3 rounded-xl border border-[#E2EAE5] bg-[#F0FAF4]"
                  >
                    <span className="flex items-center gap-2 text-sm font-medium">
                      <FileText className="w-4 h-4 text-[#0B8F68]" />
                      {m.title}
                    </span>
                    <span className="text-xs uppercase font-bold text-[#0B8F68]">
                      {m.material_type}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredSubjects.map((subj) => (
            <div key={subj.id} className="aayvagam-card p-5 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-heading font-bold text-lg text-[#17212B]">
                    {subj.name}
                  </h3>
                  <p className="text-xs text-[#64748B] mt-1">{subj.description}</p>
                </div>
                <div className="w-10 h-10 rounded-xl bg-[#D9F8E8] text-[#0B8F68] flex items-center justify-center shrink-0">
                  <BookOpen className="w-5 h-5" />
                </div>
              </div>

              <div className="space-y-3">
                {subj.modules.map((mod) => {
                  const topics = mod.topics.filter(matchTopic);
                  if (!topics.length && query.trim()) return null;
                  return (
                    <div key={mod.id} className="aayvagam-soft-card p-3.5 space-y-2">
                      <p className="text-xs font-bold uppercase tracking-wider text-[#0B8F68]">
                        {mod.title}
                      </p>
                      <div className="space-y-1.5">
                        {topics.map((topic) => (
                          <button
                            key={topic.id}
                            type="button"
                            onClick={() => setSelectedTopic(topic)}
                            className="w-full text-left px-3 py-2 rounded-lg bg-white border border-[#E2EAE5] hover:border-[#0B8F68] text-sm font-medium text-[#17212B] flex items-center justify-between transition-colors"
                          >
                            <span className="truncate">{topic.title}</span>
                            <span className="text-xs text-[#0B8F68] font-semibold shrink-0 ml-2">
                              Open →
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
