import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, AlertCircle } from 'lucide-react';
import { api } from '../services/api';
import { useToast } from '../hooks/useToast';
import SummaryCard from '../components/SummaryCard';
import LoadingState from '../components/LoadingState';

export default function SummaryDetailsPage() {
  const { id } = useParams();
  const [summary, setSummary] = useState(null);
  const [note, setNote] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { showToast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const data = await api.getSummary(id);
        setSummary(data.summary);
        setNote(data.note);
      } catch (err) {
        setError(err.message || 'Summary not found.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  const handleRename = async (summaryId, summaryTitle) => {
    try {
      const res = await api.updateSummary(summaryId, { summaryTitle });
      setSummary(res.summary);
      showToast('Summary renamed!', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleToggleShare = async (summaryId, isShared) => {
    try {
      const res = await api.updateSummary(summaryId, { isShared });
      setSummary(res.summary);
      if (isShared && res.summary.shareToken) {
        const url =
          import.meta.env.VITE_GITHUB_PAGES === 'true'
            ? `${window.location.origin}${window.location.pathname}#/share/${res.summary.shareToken}`
            : `${window.location.origin}/share/${res.summary.shareToken}`;
        await navigator.clipboard.writeText(url);
        showToast('Shareable link created and copied!', 'success');
      } else {
        showToast('Shareable link disabled.', 'info');
      }
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDelete = async (summaryId) => {
    try {
      await api.deleteSummary(summaryId);
      showToast('Summary deleted.', 'info');
      navigate('/notes');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  if (loading) return <LoadingState message="Loading summary details..." />;

  if (error || !summary) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-8 text-center dark:border-rose-900/60 dark:bg-rose-950/30">
        <AlertCircle className="mx-auto mb-3 h-10 w-10 text-rose-500" />
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">Summary Not Found</h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{error}</p>
        <Link
          to="/notes"
          className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to My Notes
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/notes"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-indigo-600 dark:text-slate-300 dark:hover:text-indigo-400"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to My Notes
        </Link>

        {note && (
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Source: <strong className="text-slate-700 dark:text-slate-200">{note.fileName}</strong> (
            {note.wordCount} words)
          </span>
        )}
      </div>

      <SummaryCard
        summary={summary}
        onRename={handleRename}
        onDelete={handleDelete}
        onToggleShare={handleToggleShare}
        onToast={showToast}
      />
    </div>
  );
}
