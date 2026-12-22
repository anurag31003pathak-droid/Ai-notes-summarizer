import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  FileText,
  Trash2,
  Edit3,
  Sparkles,
  ExternalLink,
  Calendar,
  Plus,
  Check,
  X,
} from 'lucide-react';
import { api } from '../services/api';
import { useToast } from '../hooks/useToast';
import LoadingState from '../components/LoadingState';
import EmptyState from '../components/EmptyState';

export default function MyNotesPage() {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [fileType, setFileType] = useState('all');
  const [sort, setSort] = useState('newest');
  const [editingId, setEditingId] = useState(null);
  const [draftTitle, setDraftTitle] = useState('');
  const [previewNote, setPreviewNote] = useState(null);

  const { showToast } = useToast();
  const navigate = useNavigate();

  const fetchNotes = useCallback(async () => {
    try {
      setLoading(true);
      const data = await api.getNotes({ search, fileType, sort });
      setNotes(data.notes || []);
    } catch (err) {
      showToast(err.message || 'Failed to load notes.', 'error');
    } finally {
      setLoading(false);
    }
  }, [search, fileType, sort, showToast]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchNotes();
    }, 200);
    return () => clearTimeout(timer);
  }, [fetchNotes]);

  const handleRename = async (id) => {
    if (!draftTitle.trim()) return;
    try {
      await api.updateNote(id, { title: draftTitle.trim() });
      setEditingId(null);
      showToast('Note title updated!', 'success');
      fetchNotes();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.deleteNote(id);
      setNotes((prev) => prev.filter((n) => n._id !== id));
      if (previewNote?._id === id) setPreviewNote(null);
      showToast('Note deleted.', 'info');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">
            My Notes
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Search, filter, manage titles, inspect extracted text, and open generated summaries.
          </p>
        </div>

        <Link
          to="/summarizer"
          className="gradient-btn inline-flex items-center gap-2 self-start rounded-xl px-5 py-2.5 text-sm font-semibold"
        >
          <Plus className="h-4 w-4" />
          <span>Upload New Note</span>
        </Link>
      </div>

      {/* Search, Filter & Sort Bar */}
      <div className="grid gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-soft dark:border-slate-800 dark:bg-slate-900 md:grid-cols-4">
        <div className="relative md:col-span-2">
          <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search notes by title, filename, or content..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />
        </div>

        <select
          value={fileType}
          onChange={(e) => setFileType(e.target.value)}
          className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
        >
          <option value="all">All File Types</option>
          <option value="pdf">PDF Documents</option>
          <option value="docx">DOCX Documents</option>
          <option value="txt">TXT Files</option>
          <option value="text">Pasted Text</option>
        </select>

        <select
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
        >
          <option value="newest">Sort: Newest First</option>
          <option value="oldest">Sort: Oldest First</option>
          <option value="title">Sort: Title (A–Z)</option>
        </select>
      </div>

      {loading ? (
        <LoadingState message="Loading your saved notes..." />
      ) : notes.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No matching notes found"
          description="Try clearing your search filter or upload a new study document."
          actionLabel="Upload Notes"
          onAction={() => navigate('/summarizer')}
        />
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {notes.map((note) => (
            <div
              key={note._id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-soft transition hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-700"
            >
              <div>
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="rounded-lg bg-indigo-50 px-2.5 py-1 text-[11px] font-bold uppercase text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300">
                    {note.fileType}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                    <Calendar className="h-3.5 w-3.5" />
                    {new Date(note.uploadDate).toLocaleDateString()}
                  </span>
                </div>

                {editingId === note._id ? (
                  <div className="mt-2 flex items-center gap-2">
                    <input
                      type="text"
                      value={draftTitle}
                      onChange={(e) => setDraftTitle(e.target.value)}
                      className="flex-1 rounded-lg border border-indigo-300 px-3 py-1.5 text-sm font-semibold dark:border-indigo-700 dark:bg-slate-800 dark:text-white"
                      autoFocus
                    />
                    <button
                      onClick={() => handleRename(note._id)}
                      className="rounded-lg bg-emerald-600 p-1.5 text-white"
                      aria-label="Save title"
                    >
                      <Check className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => setEditingId(null)}
                      className="rounded-lg bg-slate-200 p-1.5 text-slate-700 dark:bg-slate-700 dark:text-slate-200"
                      aria-label="Cancel rename"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ) : (
                  <h3 className="mt-1 font-display text-lg font-bold text-slate-900 dark:text-white">
                    {note.title}
                  </h3>
                )}

                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  {note.fileName} • {note.wordCount || 0} words
                  {note.fileSize ? ` • ${(note.fileSize / 1024).toFixed(1)} KB` : ''}
                </p>

                <p className="mt-3 line-clamp-3 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {note.originalText}
                </p>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4 dark:border-slate-800">
                <div className="flex flex-wrap gap-2">
                  {note.latestSummaryId ? (
                    <Link
                      to={`/summaries/${note.latestSummaryId}`}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      Open Summary ({note.summaryCount})
                    </Link>
                  ) : (
                    <Link
                      to={`/summarizer?noteId=${note._id}`}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 dark:bg-indigo-950/60 dark:text-indigo-300"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      Summarize Now
                    </Link>
                  )}

                  <button
                    onClick={() => setPreviewNote(note)}
                    className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    View Text
                  </button>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => {
                      setEditingId(note._id);
                      setDraftTitle(note.title);
                    }}
                    title="Edit note title"
                    className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-indigo-600 dark:hover:bg-slate-800"
                  >
                    <Edit3 className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(note._id)}
                    title="Delete note"
                    className="rounded-lg p-2 text-slate-500 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Document Info / Extracted Text Modal */}
      {previewNote && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
          <div className="max-h-[85vh] w-full max-w-2xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-slate-800">
              <div>
                <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  {previewNote.title}
                </h3>
                <p className="text-xs text-slate-500">
                  {previewNote.fileName} • {previewNote.wordCount} words •{' '}
                  {previewNote.fileType.toUpperCase()}
                </p>
              </div>
              <button
                onClick={() => setPreviewNote(null)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="max-h-[60vh] overflow-y-auto p-6">
              <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                {previewNote.originalText}
              </pre>
            </div>
            <div className="flex justify-end gap-3 border-t border-slate-200 px-6 py-3 dark:border-slate-800">
              <Link
                to={`/summarizer?noteId=${previewNote._id}`}
                className="gradient-btn rounded-xl px-4 py-2 text-xs font-semibold"
              >
                Summarize This Note
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
