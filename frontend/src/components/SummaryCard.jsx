import { useState } from 'react';
import {
  Copy,
  Check,
  Download,
  FileText,
  Printer,
  Share2,
  Trash2,
  Edit3,
  BookOpen,
  Sparkles,
  Lightbulb,
  Tag,
  ListChecks,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import {
  downloadSummaryAsPdf,
  downloadSummaryAsTxt,
  formatSummaryAsText,
} from '../utils/exportSummary';

export default function SummaryCard({
  summary,
  onRename,
  onDelete,
  onToggleShare,
  onToast,
  readOnly = false,
}) {
  const [copied, setCopied] = useState(false);
  const [editingTitle, setEditingTitle] = useState(false);
  const [draftTitle, setDraftTitle] = useState(summary?.summaryTitle || '');
  const [expandedChapter, setExpandedChapter] = useState(0);

  if (!summary) return null;

  const sc = summary.summaryContent || {};
  const points = sc.importantPoints?.length ? sc.importantPoints : summary.keyPoints || [];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(formatSummaryAsText(summary));
      setCopied(true);
      onToast?.('Summary copied to clipboard!', 'success');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      onToast?.('Could not copy to clipboard.', 'error');
    }
  };

  const handleSaveRename = async (e) => {
    e.preventDefault();
    if (!draftTitle.trim()) return;
    await onRename?.(summary._id, draftTitle.trim());
    setEditingTitle(false);
  };

  const shareUrl = summary.shareToken
    ? import.meta.env.VITE_GITHUB_PAGES === 'true'
      ? `${window.location.origin}${window.location.pathname}#/share/${summary.shareToken}`
      : `${window.location.origin}/share/${summary.shareToken}`
    : '';

  const handleCopyShareLink = async () => {
    if (!summary.isShared && onToggleShare) {
      await onToggleShare(summary._id, true);
      return;
    }
    if (shareUrl) {
      await navigator.clipboard.writeText(shareUrl);
      onToast?.('Shareable link copied to clipboard!', 'success');
    }
  };

  return (
    <div className="print-container rounded-2xl border border-slate-200/90 bg-white p-6 shadow-soft dark:border-slate-800 dark:bg-slate-900 sm:p-8">
      {/* Header & Mode Badge */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-5 dark:border-slate-800">
        <div className="min-w-0 flex-1">
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                summary.mode === 'gemini'
                  ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300'
                  : 'bg-amber-50 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
              }`}
            >
              <Sparkles className="h-3 w-3" />
              {summary.mode === 'gemini' ? 'Google Gemini AI' : 'Demo Mode (Extractive Engine)'}
            </span>
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium uppercase text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              {summary.length || 'medium'} length
            </span>
            {summary.createdDate && (
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {new Date(summary.createdDate).toLocaleDateString(undefined, {
                  year: 'numeric',
                  month: 'short',
                  day: 'numeric',
                })}
              </span>
            )}
          </div>

          {editingTitle ? (
            <form onSubmit={handleSaveRename} className="mt-1 flex flex-wrap items-center gap-2">
              <input
                type="text"
                value={draftTitle}
                onChange={(e) => setDraftTitle(e.target.value)}
                className="min-w-[240px] flex-1 rounded-xl border border-indigo-300 bg-white px-3 py-1.5 text-base font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-indigo-700 dark:bg-slate-800 dark:text-white"
                autoFocus
              />
              <button
                type="submit"
                className="rounded-xl bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
              >
                Save
              </button>
              <button
                type="button"
                onClick={() => {
                  setEditingTitle(false);
                  setDraftTitle(summary.summaryTitle);
                }}
                className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 dark:border-slate-700 dark:text-slate-300"
              >
                Cancel
              </button>
            </form>
          ) : (
            <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
              {summary.summaryTitle || sc.mainHeading}
            </h2>
          )}
          {sc.mainHeading && sc.mainHeading !== summary.summaryTitle && (
            <p className="mt-1 text-sm font-medium text-indigo-600 dark:text-indigo-400">
              Topic: {sc.mainHeading}
            </p>
          )}
        </div>

        {/* Action Toolbar */}
        <div className="no-print flex flex-wrap items-center gap-2">
          <button
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? 'Copied' : 'Copy'}
          </button>

          <button
            onClick={() => {
              downloadSummaryAsPdf(summary);
              onToast?.('Downloading summary PDF...', 'success');
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <Download className="h-3.5 w-3.5" />
            PDF
          </button>

          <button
            onClick={() => {
              downloadSummaryAsTxt(summary);
              onToast?.('Downloading summary TXT...', 'success');
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <FileText className="h-3.5 w-3.5" />
            TXT
          </button>

          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <Printer className="h-3.5 w-3.5" />
            Print
          </button>

          {!readOnly && onToggleShare && (
            <button
              onClick={handleCopyShareLink}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                summary.isShared
                  ? 'border-indigo-300 bg-indigo-50 text-indigo-700 dark:border-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300'
                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
              }`}
            >
              <Share2 className="h-3.5 w-3.5" />
              {summary.isShared ? 'Copy Link' : 'Share'}
            </button>
          )}

          {!readOnly && onRename && (
            <button
              onClick={() => {
                setDraftTitle(summary.summaryTitle);
                setEditingTitle(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <Edit3 className="h-3.5 w-3.5" />
              Rename
            </button>
          )}

          {!readOnly && onDelete && (
            <button
              onClick={() => onDelete(summary._id)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Delete
            </button>
          )}
        </div>
      </div>

      {/* Share Link Banner when active */}
      {!readOnly && summary.isShared && shareUrl && (
        <div className="no-print mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-indigo-200 bg-indigo-50/70 px-4 py-2.5 text-xs dark:border-indigo-900/60 dark:bg-indigo-950/40">
          <div className="min-w-0 flex-1 truncate text-indigo-800 dark:text-indigo-200">
            <span className="font-semibold">Public Share Link:</span>{' '}
            <span className="underline">{shareUrl}</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleCopyShareLink}
              className="rounded-lg bg-indigo-600 px-2.5 py-1 font-semibold text-white hover:bg-indigo-700"
            >
              Copy URL
            </button>
            {onToggleShare && (
              <button
                onClick={() => onToggleShare(summary._id, false)}
                className="rounded-lg border border-indigo-300 px-2.5 py-1 font-medium text-indigo-700 hover:bg-indigo-100 dark:border-indigo-700 dark:text-indigo-300"
              >
                Disable
              </button>
            )}
          </div>
        </div>
      )}

      {/* Structured Sections */}
      <div className="mt-6 space-y-6">
        {/* Short Introduction */}
        {sc.introduction && (
          <section className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800/60">
            <h3 className="mb-1.5 flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              <BookOpen className="h-4 w-4" />
              Short Introduction
            </h3>
            <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
              {sc.introduction}
            </p>
          </section>
        )}

        {/* Important Points */}
        {points.length > 0 && (
          <section>
            <h3 className="mb-3 flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              <ListChecks className="h-4 w-4" />
              Important Points
            </h3>
            <ul className="space-y-2">
              {points.map((pt, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-3 text-sm text-slate-700 dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-200"
                >
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-[11px] font-bold text-white">
                    {idx + 1}
                  </span>
                  <span className="leading-relaxed">{pt}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Key Concepts & Important Definitions */}
        <div className="grid gap-5 md:grid-cols-2">
          {sc.keyConcepts?.length > 0 && (
            <section className="rounded-xl border border-slate-200/80 p-4 dark:border-slate-800">
              <h3 className="mb-3 text-sm font-bold uppercase tracking-wider text-violet-600 dark:text-violet-400">
                Key Concepts
              </h3>
              <div className="space-y-3">
                {sc.keyConcepts.map((concept, idx) => (
                  <div key={idx} className="border-l-2 border-violet-500 pl-3">
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">
                      {concept.term}
                    </p>
                    <p className="mt-0.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                      {concept.description}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {sc.importantDefinitions?.length > 0 && (
            <section className="rounded-xl border border-slate-200/80 p-4 dark:border-slate-800">
              <h3 className="mb-3 text-sm font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                Important Definitions
              </h3>
              <div className="space-y-3">
                {sc.importantDefinitions.map((def, idx) => (
                  <div key={idx} className="rounded-lg bg-blue-50/60 p-2.5 dark:bg-blue-950/30">
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">
                      {def.term}
                    </p>
                    <p className="mt-0.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                      {def.definition}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>

        {/* Easy-to-understand Explanation */}
        {sc.easyExplanation && (
          <section className="rounded-xl border border-emerald-200/80 bg-emerald-50/60 p-4 dark:border-emerald-900/50 dark:bg-emerald-950/30">
            <h3 className="mb-1.5 flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
              <Lightbulb className="h-4 w-4" />
              Easy-to-Understand Explanation
            </h3>
            <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-200">
              {sc.easyExplanation}
            </p>
          </section>
        )}

        {/* Chapter-wise Summary */}
        {sc.chapterSummaries?.length > 0 && (
          <section>
            <h3 className="mb-3 text-sm font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              Chapter-Wise Breakdown
            </h3>
            <div className="space-y-2.5">
              {sc.chapterSummaries.map((ch, idx) => {
                const isOpen = expandedChapter === idx;
                return (
                  <div
                    key={idx}
                    className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800"
                  >
                    <button
                      onClick={() => setExpandedChapter(isOpen ? -1 : idx)}
                      className="flex w-full items-center justify-between bg-slate-50 px-4 py-3 text-left text-sm font-semibold text-slate-900 dark:bg-slate-800/70 dark:text-white"
                    >
                      <span>{ch.chapterTitle}</span>
                      {isOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                    </button>
                    {isOpen && (
                      <div className="space-y-2 px-4 py-3 text-sm text-slate-700 dark:text-slate-300">
                        <p className="leading-relaxed">{ch.summary}</p>
                        {ch.keyTakeaways?.length > 0 && (
                          <ul className="list-disc space-y-1 pl-5 text-xs text-slate-600 dark:text-slate-400">
                            {ch.keyTakeaways.map((tk, k) => (
                              <li key={k}>{tk}</li>
                            ))}
                          </ul>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Important Keywords */}
        {summary.keywords?.length > 0 && (
          <section>
            <h3 className="mb-2.5 flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
              <Tag className="h-4 w-4" />
              Important Keywords
            </h3>
            <div className="flex flex-wrap gap-2">
              {summary.keywords.map((kw, idx) => (
                <span
                  key={idx}
                  className="rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 dark:border-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300"
                >
                  {kw}
                </span>
              ))}
            </div>
          </section>
        )}

        {/* Conclusion */}
        {sc.conclusion && (
          <section className="rounded-xl border border-slate-200 bg-gradient-to-r from-indigo-50/80 to-blue-50/80 p-4 dark:border-slate-800 dark:from-indigo-950/40 dark:to-blue-950/40">
            <h3 className="mb-1 text-sm font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
              Conclusion
            </h3>
            <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-200">
              {sc.conclusion}
            </p>
          </section>
        )}
      </div>
    </div>
  );
}
