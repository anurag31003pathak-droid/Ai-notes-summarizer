import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  FileText,
  Sparkles,
  Upload,
  Plus,
  Layers,
  CheckSquare,
  Clock,
  ArrowRight,
  BookOpen,
} from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import LoadingState from '../components/LoadingState';
import EmptyState from '../components/EmptyState';

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const data = await api.getProfile();
        setStats(data.stats);
      } catch (error) {
        console.error('Failed to load dashboard:', error);
      } finally {
        setLoading(false);
      }
    };
    loadDashboard();
  }, []);

  if (loading) {
    return <LoadingState message="Loading your study dashboard..." />;
  }

  const statCards = [
    {
      label: 'Total Notes Uploaded',
      value: stats?.totalNotes ?? 0,
      icon: FileText,
      accent: 'from-indigo-600 to-blue-600',
    },
    {
      label: 'Summaries Generated',
      value: stats?.totalSummaries ?? 0,
      icon: Sparkles,
      accent: 'from-violet-600 to-purple-600',
    },
    {
      label: 'Flashcard Decks',
      value: stats?.totalFlashcardSets ?? 0,
      icon: Layers,
      accent: 'from-blue-600 to-cyan-600',
    },
    {
      label: 'Practice Quizzes',
      value: stats?.totalQuizzes ?? 0,
      icon: CheckSquare,
      accent: 'from-emerald-600 to-teal-600',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Welcome Header */}
      <div className="flex flex-col justify-between gap-4 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-soft dark:border-slate-800 dark:bg-slate-900 sm:flex-row sm:items-center sm:p-8">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
            Student Workspace
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">
            Welcome back, {user?.name?.split(' ')[0] || 'Student'}!
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {stats?.totalWordsProcessed
              ? `You've processed ${stats.totalWordsProcessed.toLocaleString()} words across ${stats.totalNotes} study documents.`
              : 'Upload your first lecture PDF, DOCX, or TXT note to start generating smart summaries.'}
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link
            to="/summarizer"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <Upload className="h-4 w-4 text-indigo-600" />
            <span>Quick Upload</span>
          </Link>
          <Link
            to="/summarizer"
            className="gradient-btn inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold"
          >
            <Plus className="h-4 w-4" />
            <span>Create Summary</span>
          </Link>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-soft dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  {card.label}
                </p>
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${card.accent} text-white shadow-sm`}
                >
                  <Icon className="h-5 w-5" />
                </div>
              </div>
              <p className="mt-3 font-display text-3xl font-extrabold text-slate-900 dark:text-white">
                {card.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* Summary Statistics Bar + Recent Summaries & Activity */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Recent Summaries */}
        <div className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-soft dark:border-slate-800 dark:bg-slate-900 lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Recent Summaries
            </h2>
            <Link
              to="/notes"
              className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
            >
              <span>View all notes</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {stats?.recentSummaries?.length ? (
            <div className="space-y-3">
              {stats.recentSummaries.map((s) => (
                <Link
                  key={s._id}
                  to={`/summaries/${s._id}`}
                  className="flex flex-col justify-between gap-2 rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 transition hover:border-indigo-300 hover:bg-white dark:border-slate-800 dark:bg-slate-800/50 dark:hover:border-indigo-700 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="truncate text-sm font-bold text-slate-900 dark:text-white">
                        {s.summaryTitle}
                      </h3>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase ${
                          s.mode === 'gemini'
                            ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300'
                            : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                        }`}
                      >
                        {s.mode === 'gemini' ? 'Gemini AI' : 'Demo Mode'}
                      </span>
                    </div>
                    <p className="mt-1 line-clamp-1 text-xs text-slate-500 dark:text-slate-400">
                      {s.summaryContent?.introduction || s.keyPoints?.[0] || 'Structured summary ready'}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-3 text-xs text-slate-500">
                    <span className="rounded-lg bg-white px-2.5 py-1 font-medium capitalize dark:bg-slate-900">
                      {s.length}
                    </span>
                    <ArrowRight className="h-4 w-4 text-indigo-500" />
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <EmptyState
              icon={BookOpen}
              title="No summaries generated yet"
              description="Upload notes or paste text in the AI Summarizer to generate your first study summary."
              actionLabel="Create First Summary"
              onAction={() => navigate('/summarizer')}
            />
          )}
        </div>

        {/* Recent Activity & Summary Stats */}
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-soft dark:border-slate-800 dark:bg-slate-900">
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Study Tools Quick Access
            </h2>
            <div className="mt-4 grid grid-cols-2 gap-2.5">
              <Link
                to="/assistant"
                className="rounded-xl border border-slate-200 p-3 text-center text-xs font-semibold text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50/50 dark:border-slate-800 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Ask Assistant
              </Link>
              <Link
                to="/flashcards"
                className="rounded-xl border border-slate-200 p-3 text-center text-xs font-semibold text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50/50 dark:border-slate-800 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Flashcards
              </Link>
              <Link
                to="/quiz"
                className="rounded-xl border border-slate-200 p-3 text-center text-xs font-semibold text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50/50 dark:border-slate-800 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Practice Quiz
              </Link>
              <Link
                to="/notes"
                className="rounded-xl border border-slate-200 p-3 text-center text-xs font-semibold text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50/50 dark:border-slate-800 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                My Notes
              </Link>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-soft dark:border-slate-800 dark:bg-slate-900">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-slate-900 dark:text-white">
              <Clock className="h-4 w-4 text-indigo-600" />
              Recent Activity
            </h2>
            {stats?.recentActivity?.length ? (
              <div className="mt-4 space-y-3">
                {stats.recentActivity.slice(0, 5).map((act) => (
                  <div
                    key={`${act.type}-${act.id}`}
                    className="flex items-start gap-3 border-b border-slate-100 pb-3 last:border-0 last:pb-0 dark:border-slate-800"
                  >
                    <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-indigo-500" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold text-slate-900 dark:text-white">
                        {act.title}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        {act.subtitle} • {new Date(act.date).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-3 text-xs text-slate-500">No recent activity recorded yet.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
