import { useEffect, useState } from 'react';
import {
  CheckSquare,
  Sparkles,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Trash2,
  Eye,
} from 'lucide-react';
import { api } from '../services/api';
import { useToast } from '../hooks/useToast';
import LoadingState from '../components/LoadingState';
import EmptyState from '../components/EmptyState';

export default function QuizGeneratorPage() {
  const [notes, setNotes] = useState([]);
  const [quizzes, setQuizzes] = useState([]);
  const [selectedNoteId, setSelectedNoteId] = useState('');
  const [activeQuiz, setActiveQuiz] = useState(null);
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [revealedShort, setRevealedShort] = useState({});
  const [generating, setGenerating] = useState(false);
  const [loading, setLoading] = useState(true);

  const { showToast } = useToast();

  useEffect(() => {
    const load = async () => {
      try {
        const [notesRes, quizzesRes] = await Promise.all([api.getNotes(), api.listQuizzes()]);
        const noteList = notesRes.notes || [];
        const quizList = quizzesRes.quizzes || [];
        setNotes(noteList);
        setQuizzes(quizList);
        if (noteList.length) setSelectedNoteId(noteList[0]._id);
        if (quizList.length) setActiveQuiz(quizList[0]);
      } catch (err) {
        showToast(err.message || 'Failed to load quizzes.', 'error');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [showToast]);

  const handleGenerateQuiz = async () => {
    if (!selectedNoteId) return showToast('Please upload or select a note first.', 'error');
    try {
      setGenerating(true);
      const res = await api.generateQuiz({ noteId: selectedNoteId, count: 5 });
      setQuizzes((prev) => [res.quiz, ...prev]);
      setActiveQuiz(res.quiz);
      setAnswers({});
      setSubmitted(false);
      setRevealedShort({});
      showToast(res.engineNotice || 'Practice quiz generated!', 'success');
    } catch (err) {
      showToast(err.message || 'Failed to generate quiz.', 'error');
    } finally {
      setGenerating(false);
    }
  };

  const handleDeleteQuiz = async (id) => {
    try {
      await api.deleteQuiz(id);
      const remaining = quizzes.filter((q) => q._id !== id);
      setQuizzes(remaining);
      if (activeQuiz?._id === id) {
        setActiveQuiz(remaining[0] || null);
        setAnswers({});
        setSubmitted(false);
      }
      showToast('Quiz deleted.', 'info');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  if (loading) return <LoadingState message="Loading practice quizzes..." />;

  const mcqs = activeQuiz?.questions || [];
  const score = mcqs.reduce(
    (acc, q, idx) => (answers[idx] === q.correctAnswer ? acc + 1 : acc),
    0
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">
            Quiz Generator
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Generate multiple-choice and short-answer questions to test your understanding.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={selectedNoteId}
            onChange={(e) => setSelectedNoteId(e.target.value)}
            className="max-w-xs rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-white sm:text-sm"
          >
            {notes.length === 0 && <option value="">No notes available</option>}
            {notes.map((n) => (
              <option key={n._id} value={n._id}>
                {n.title}
              </option>
            ))}
          </select>
          <button
            onClick={handleGenerateQuiz}
            disabled={generating || notes.length === 0}
            className="gradient-btn inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold disabled:opacity-50 sm:text-sm"
          >
            <Sparkles className="h-4 w-4" />
            <span>{generating ? 'Generating...' : 'Generate Quiz'}</span>
          </button>
        </div>
      </div>

      {generating && <LoadingState message="Building MCQs and short-answer questions..." />}

      {!generating && !activeQuiz ? (
        <EmptyState
          icon={CheckSquare}
          title="No practice quizzes yet"
          description="Choose a note above and click Generate Quiz to start testing yourself."
        />
      ) : (
        !generating &&
        activeQuiz && (
          <div className="grid gap-6 lg:grid-cols-3">
            {/* Saved Quizzes */}
            <div className="space-y-2.5 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-soft dark:border-slate-800 dark:bg-slate-900">
              <h2 className="px-1 text-xs font-bold uppercase tracking-wider text-slate-500">
                Saved Quizzes ({quizzes.length})
              </h2>
              <div className="space-y-2">
                {quizzes.map((qz) => (
                  <div
                    key={qz._id}
                    className={`flex items-center justify-between gap-2 rounded-xl border p-3 transition ${
                      activeQuiz._id === qz._id
                        ? 'border-indigo-400 bg-indigo-50/70 dark:border-indigo-700 dark:bg-indigo-950/50'
                        : 'border-slate-200 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/60'
                    }`}
                  >
                    <button
                      onClick={() => {
                        setActiveQuiz(qz);
                        setAnswers({});
                        setSubmitted(false);
                        setRevealedShort({});
                      }}
                      className="min-w-0 flex-1 text-left"
                    >
                      <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                        {qz.title}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {qz.questions?.length || 0} MCQs •{' '}
                        {qz.mode === 'gemini' ? 'Gemini AI' : 'Demo Mode'}
                      </p>
                    </button>
                    <button
                      onClick={() => handleDeleteQuiz(qz._id)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/50"
                      aria-label="Delete quiz"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Active Quiz Body */}
            <div className="space-y-6 lg:col-span-2">
              <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-soft dark:border-slate-800 dark:bg-slate-900">
                <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
                  <div>
                    <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                      {activeQuiz.title}
                    </h2>
                    <p className="text-xs text-slate-500">
                      {mcqs.length} Multiple Choice • {activeQuiz.shortAnswers?.length || 0} Short Answer
                    </p>
                  </div>
                  {submitted && (
                    <div className="rounded-xl bg-indigo-50 px-4 py-2 text-sm font-bold text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300">
                      Score: {score} / {mcqs.length}
                    </div>
                  )}
                </div>

                {/* MCQs */}
                <div className="space-y-6">
                  {mcqs.map((q, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-4 dark:border-slate-800 dark:bg-slate-800/30"
                    >
                      <p className="text-sm font-semibold text-slate-900 dark:text-white">
                        {idx + 1}. {q.question}
                      </p>

                      <div className="mt-3 grid gap-2 sm:grid-cols-2">
                        {(q.options || []).map((opt) => {
                          const selected = answers[idx] === opt;
                          const isCorrect = opt === q.correctAnswer;
                          let style =
                            'border-slate-200 bg-white text-slate-700 hover:border-indigo-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200';
                          if (submitted) {
                            if (isCorrect) {
                              style =
                                'border-emerald-500 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-200';
                            } else if (selected && !isCorrect) {
                              style =
                                'border-rose-400 bg-rose-50 text-rose-900 dark:bg-rose-950/50 dark:text-rose-200';
                            }
                          } else if (selected) {
                            style =
                              'border-indigo-600 bg-indigo-50 text-indigo-900 dark:border-indigo-500 dark:bg-indigo-950/60 dark:text-indigo-200';
                          }

                          return (
                            <button
                              key={opt}
                              type="button"
                              disabled={submitted}
                              onClick={() => setAnswers((prev) => ({ ...prev, [idx]: opt }))}
                              className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-xs font-medium transition ${style}`}
                            >
                              <span>{opt}</span>
                              {submitted && isCorrect && (
                                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                              )}
                              {submitted && selected && !isCorrect && (
                                <XCircle className="h-4 w-4 shrink-0 text-rose-600" />
                              )}
                            </button>
                          );
                        })}
                      </div>

                      {submitted && q.explanation && (
                        <p className="mt-3 text-xs text-slate-600 dark:text-slate-400">
                          <strong>Explanation:</strong> {q.explanation}
                        </p>
                      )}
                    </div>
                  ))}
                </div>

                <div className="mt-6 flex flex-wrap gap-3">
                  {!submitted ? (
                    <button
                      onClick={() => setSubmitted(true)}
                      className="gradient-btn rounded-xl px-6 py-2.5 text-sm font-semibold"
                    >
                      Submit Answers
                    </button>
                  ) : (
                    <button
                      onClick={() => {
                        setAnswers({});
                        setSubmitted(false);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
                    >
                      <RotateCcw className="h-4 w-4" /> Retake Quiz
                    </button>
                  )}
                </div>
              </div>

              {/* Short Answer Section */}
              {activeQuiz.shortAnswers?.length > 0 && (
                <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-soft dark:border-slate-800 dark:bg-slate-900">
                  <h3 className="mb-4 font-display text-lg font-bold text-slate-900 dark:text-white">
                    Short-Answer Revision Questions
                  </h3>
                  <div className="space-y-4">
                    {activeQuiz.shortAnswers.map((sa, idx) => (
                      <div
                        key={idx}
                        className="rounded-xl border border-slate-200 p-4 dark:border-slate-800"
                      >
                        <p className="text-sm font-semibold text-slate-900 dark:text-white">
                          Q{idx + 1}. {sa.question}
                        </p>
                        <button
                          onClick={() =>
                            setRevealedShort((prev) => ({ ...prev, [idx]: !prev[idx] }))
                          }
                          className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          {revealedShort[idx] ? 'Hide Sample Answer' : 'Show Sample Answer'}
                        </button>
                        {revealedShort[idx] && (
                          <p className="mt-2 rounded-lg bg-indigo-50/60 p-3 text-xs leading-relaxed text-slate-700 dark:bg-indigo-950/30 dark:text-slate-200">
                            {sa.sampleAnswer}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )
      )}
    </div>
  );
}
