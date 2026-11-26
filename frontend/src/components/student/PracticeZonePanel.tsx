import React, { useEffect, useState } from 'react';
import { CheckCircle2, Clock, HelpCircle, Play, XCircle } from 'lucide-react';
import { apiFetch } from '../../lib/api';
import type { ExperimentPractice, Quiz, QuizAttempt, VivaQuestion } from '../../types';

export const PracticeZonePanel: React.FC = () => {
  const [tab, setTab] = useState<'viva' | 'experiments' | 'quiz'>('viva');
  const [vivas, setVivas] = useState<VivaQuestion[]>([]);
  const [experiments, setExperiments] = useState<ExperimentPractice[]>([]);
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [attempts, setAttempts] = useState<QuizAttempt[]>([]);

  const [vivaQuery, setVivaQuery] = useState('');
  const [vivaDiff, setVivaDiff] = useState('all');
  const [openAnswers, setOpenAnswers] = useState<Record<number, boolean>>({});

  // Active Quiz state
  const [activeQuiz, setActiveQuiz] = useState<Quiz | null>(null);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [quizResult, setQuizResult] = useState<any>(null);

  useEffect(() => {
    apiFetch<VivaQuestion[]>('/practice/viva/').then(setVivas).catch(() => {});
    apiFetch<ExperimentPractice[]>('/practice/experiments/').then(setExperiments).catch(() => {});
    apiFetch<Quiz[]>('/practice/quizzes/').then(setQuizzes).catch(() => {});
    apiFetch<QuizAttempt[]>('/practice/attempts/').then(setAttempts).catch(() => {});
  }, []);

  useEffect(() => {
    if (!activeQuiz || quizResult) return;
    if (secondsLeft <= 0) return;
    const timer = setInterval(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearInterval(timer);
  }, [activeQuiz, secondsLeft, quizResult]);

  const startQuiz = (q: Quiz) => {
    setActiveQuiz(q);
    setAnswers({});
    setQuizResult(null);
    setSecondsLeft(q.time_limit_minutes * 60);
  };

  const submitQuiz = async () => {
    if (!activeQuiz) return;
    const elapsed = activeQuiz.time_limit_minutes * 60 - secondsLeft;
    const res = await apiFetch(`/practice/quizzes/${activeQuiz.id}/submit/`, {
      method: 'POST',
      body: JSON.stringify({ answers, time_taken_seconds: elapsed }),
    });
    setQuizResult(res);
    apiFetch<QuizAttempt[]>('/practice/attempts/').then(setAttempts).catch(() => {});
  };

  const filteredVivas = vivas.filter(
    (v) =>
      (vivaDiff === 'all' || v.difficulty === vivaDiff) &&
      (!vivaQuery.trim() ||
        v.question.toLowerCase().includes(vivaQuery.toLowerCase()) ||
        v.subject_name.toLowerCase().includes(vivaQuery.toLowerCase()))
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        {[
          ['viva', 'Viva Questions'],
          ['experiments', 'Experiment Practice'],
          ['quiz', 'Timed Quizzes'],
        ].map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id as any)}
            className={`px-4 py-2 rounded-xl text-sm font-semibold border transition-colors ${
              tab === id
                ? 'bg-[#0B8F68] text-white border-[#0B8F68]'
                : 'bg-white text-[#17212B] border-[#E2EAE5] hover:bg-[#F0FAF4]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'viva' && (
        <div className="space-y-4">
          <div className="aayvagam-card p-4 flex flex-col sm:flex-row gap-3">
            <input
              value={vivaQuery}
              onChange={(e) => setVivaQuery(e.target.value)}
              placeholder="Search viva questions or subject..."
              className="flex-1 px-3.5 py-2 rounded-xl border border-[#E2EAE5] text-sm"
            />
            <select
              value={vivaDiff}
              onChange={(e) => setVivaDiff(e.target.value)}
              className="px-3.5 py-2 rounded-xl border border-[#E2EAE5] bg-white text-sm"
            >
              <option value="all">All Difficulties</option>
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>
          </div>

          <div className="space-y-3">
            {filteredVivas.map((v) => (
              <div key={v.id} className="aayvagam-card p-5 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#0B8F68]">{v.subject_name}</span>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#F0FAF4] border border-[#D9F8E8] text-xs font-semibold capitalize text-[#0B8F68]">
                    {v.difficulty}
                  </span>
                </div>
                <p className="font-heading font-bold text-[#17212B]">{v.question}</p>
                <button
                  type="button"
                  onClick={() => setOpenAnswers((p) => ({ ...p, [v.id]: !p[v.id] }))}
                  className="text-xs font-semibold text-[#0B8F68] hover:underline"
                >
                  {openAnswers[v.id] ? 'Hide Model Answer' : 'Show Model Answer'}
                </button>
                {openAnswers[v.id] && (
                  <div className="p-3.5 rounded-xl bg-[#F0FAF4] border border-[#D9F8E8] text-sm text-[#17212B]">
                    {v.answer}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'experiments' && (
        <div className="space-y-4">
          {experiments.map((exp) => (
            <div key={exp.id} className="aayvagam-card p-6 space-y-4">
              <div>
                <span className="text-xs font-bold text-[#0B8F68]">{exp.subject_name}</span>
                <h3 className="font-heading text-xl font-extrabold text-[#17212B] mt-1">
                  {exp.title}
                </h3>
                <p className="text-sm text-[#64748B] mt-1">{exp.introduction}</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="aayvagam-soft-card p-4">
                  <h4 className="font-heading font-bold text-sm text-[#0B8F68] mb-2">Objectives</h4>
                  <ul className="list-disc list-inside text-sm space-y-1">
                    {exp.objectives.map((o, i) => <li key={i}>{o}</li>)}
                  </ul>
                </div>
                <div className="aayvagam-soft-card p-4">
                  <h4 className="font-heading font-bold text-sm text-[#0B8F68] mb-2">Required Equipment</h4>
                  <ul className="list-disc list-inside text-sm space-y-1">
                    {exp.required_equipment.map((e, i) => <li key={i}>{e}</li>)}
                  </ul>
                </div>
              </div>
              <div>
                <h4 className="font-heading font-bold text-sm text-[#17212B] mb-2">Procedure</h4>
                <ol className="list-decimal list-inside text-sm text-[#64748B] space-y-1.5">
                  {exp.procedure.map((p, i) => <li key={i}>{p}</li>)}
                </ol>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div className="p-3.5 rounded-xl border border-[#E2EAE5]">
                  <strong>Observations:</strong> {exp.observations}
                </div>
                <div className="p-3.5 rounded-xl border border-[#E2EAE5]">
                  <strong>Expected Results:</strong> {exp.expected_results}
                </div>
              </div>
              {exp.practice_exercises.length > 0 && (
                <div className="p-4 rounded-xl bg-[#FEF9EC] border border-[#F4B544]/40 text-sm text-[#78530E]">
                  <strong className="block mb-1">Practice Exercises:</strong>
                  <ul className="list-disc list-inside space-y-1">
                    {exp.practice_exercises.map((ex, i) => <li key={i}>{ex}</li>)}
                  </ul>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {tab === 'quiz' && (
        <div className="space-y-5">
          {activeQuiz ? (
            <div className="aayvagam-card p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2EAE5] pb-4">
                <div>
                  <h3 className="font-heading text-xl font-extrabold text-[#17212B]">
                    {activeQuiz.title}
                  </h3>
                  <p className="text-xs text-[#64748B]">{activeQuiz.subject_name}</p>
                </div>
                {!quizResult && (
                  <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#D9F8E8] text-[#0B8F68] font-bold text-sm">
                    <Clock className="w-4 h-4" />
                    {Math.floor(secondsLeft / 60)}:{String(secondsLeft % 60).padStart(2, '0')}
                  </div>
                )}
              </div>

              {quizResult ? (
                <div className="space-y-4">
                  <div className="aayvagam-soft-card p-5 flex items-center justify-between">
                    <div>
                      <p className="text-xs font-semibold text-[#64748B]">Your Score</p>
                      <p className="font-heading text-3xl font-extrabold text-[#0B8F68]">
                        {quizResult.attempt.score} / {quizResult.attempt.total_questions}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveQuiz(null)}
                      className="btn-primary px-4 py-2 text-sm"
                    >
                      Back to Quizzes
                    </button>
                  </div>

                  {activeQuiz.questions.map((q, idx) => {
                    const detail = quizResult.details.find((d: any) => d.question_id === q.id);
                    return (
                      <div key={q.id} className="p-4 rounded-xl border border-[#E2EAE5] space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <p className="font-semibold text-sm">
                            {idx + 1}. {q.question_text}
                          </p>
                          {detail?.is_correct ? (
                            <CheckCircle2 className="w-5 h-5 text-[#16A36A] shrink-0" />
                          ) : (
                            <XCircle className="w-5 h-5 text-[#EF4444] shrink-0" />
                          )}
                        </div>
                        <p className="text-xs text-[#0B8F68] font-semibold">
                          Correct Answer: {q.options[q.correct_index]}
                        </p>
                        {q.explanation && (
                          <p className="text-xs text-[#64748B]">{q.explanation}</p>
                        )}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="space-y-5">
                  {activeQuiz.questions.map((q, idx) => (
                    <div key={q.id} className="space-y-2">
                      <p className="font-semibold text-sm text-[#17212B]">
                        {idx + 1}. {q.question_text}
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {q.options.map((opt, oIdx) => {
                          const selected = answers[String(q.id)] === oIdx;
                          return (
                            <button
                              key={oIdx}
                              type="button"
                              onClick={() =>
                                setAnswers((p) => ({ ...p, [String(q.id)]: oIdx }))
                              }
                              className={`p-3 rounded-xl border text-left text-sm transition-colors ${
                                selected
                                  ? 'bg-[#D9F8E8] border-[#0B8F68] font-semibold text-[#0B8F68]'
                                  : 'bg-white border-[#E2EAE5] hover:bg-[#F0FAF4]'
                              }`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                  <div className="flex gap-3">
                    <button type="button" onClick={submitQuiz} className="btn-primary px-5 py-2.5 text-sm">
                      Submit Quiz
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveQuiz(null)}
                      className="px-4 py-2.5 rounded-xl border border-[#E2EAE5] text-sm font-medium"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
              <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {quizzes.map((q) => (
                  <div key={q.id} className="aayvagam-card p-5 flex flex-col justify-between gap-4">
                    <div>
                      <span className="text-xs font-bold text-[#0B8F68]">{q.subject_name}</span>
                      <h3 className="font-heading font-bold text-base text-[#17212B] mt-1">
                        {q.title}
                      </h3>
                      <p className="text-xs text-[#64748B] mt-1">{q.description}</p>
                    </div>
                    <div className="flex items-center justify-between pt-3 border-t border-[#E2EAE5]">
                      <span className="text-xs text-[#64748B]">
                        {q.questions.length} Qs • {q.time_limit_minutes} min
                      </span>
                      <button
                        type="button"
                        onClick={() => startQuiz(q)}
                        className="btn-primary px-3.5 py-1.5 text-xs inline-flex items-center gap-1"
                      >
                        <Play className="w-3.5 h-3.5" /> Start
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="aayvagam-card p-5 space-y-3">
                <h3 className="font-heading font-bold text-base text-[#17212B] flex items-center gap-2">
                  <HelpCircle className="w-4 h-4 text-[#0B8F68]" /> Recent Quiz History
                </h3>
                {attempts.length === 0 ? (
                  <p className="text-xs text-[#64748B]">No quiz attempts recorded yet.</p>
                ) : (
                  <div className="space-y-2">
                    {attempts.slice(0, 6).map((a) => (
                      <div key={a.id} className="p-3 rounded-xl bg-[#F0FAF4] flex items-center justify-between text-xs">
                        <span className="font-medium truncate pr-2">{a.quiz_title}</span>
                        <span className="font-bold text-[#0B8F68] shrink-0">
                          {a.score}/{a.total_questions}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
