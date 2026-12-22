import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, AlertCircle } from 'lucide-react';
import { api } from '../services/api';
import SummaryCard from '../components/SummaryCard';
import LoadingState from '../components/LoadingState';
import { useToast } from '../hooks/useToast';

export default function SharedSummaryPage() {
  const { shareToken } = useParams();
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { showToast } = useToast();

  useEffect(() => {
    const load = async () => {
      try {
        const data = await api.getSharedSummary(shareToken);
        setSummary(data.summary);
      } catch (err) {
        setError(err.message || 'Shared summary not found.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [shareToken]);

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <div className="mb-6 flex items-center justify-between">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to AI Notes Summarizer
        </Link>
        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
          Shared Study Summary
        </span>
      </div>

      {loading ? (
        <LoadingState message="Loading shared summary..." />
      ) : error ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-8 text-center dark:border-rose-900/60 dark:bg-rose-950/30">
          <AlertCircle className="mx-auto mb-3 h-10 w-10 text-rose-500" />
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">Link Unavailable</h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{error}</p>
        </div>
      ) : (
        <SummaryCard summary={summary} readOnly onToast={showToast} />
      )}
    </div>
  );
}
