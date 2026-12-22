import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Upload,
  FileText,
  Sparkles,
  Tag,
  ListChecks,
  Lightbulb,
  Layers,
  CheckSquare,
  X,
  BookOpen,
} from 'lucide-react';
import { api } from '../services/api';
import { useToast } from '../hooks/useToast';
import SummaryCard from '../components/SummaryCard';
import LoadingState from '../components/LoadingState';

export default function SummarizerPage() {
  const [searchParams] = useSearchParams();
  const initialNoteId = searchParams.get('noteId') || '';

  const [inputTab, setInputTab] = useState(initialNoteId ? 'existing' : 'upload');
  const [notes, setNotes] = useState([]);
  const [selectedNoteId, setSelectedNoteId] = useState(initialNoteId);
  const [title, setTitle] = useState('');
  const [pastedText, setPastedText] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [length, setLength] = useState('medium');
  const [includeChapters, setIncludeChapters] = useState(true);
  const [simplify, setSimplify] = useState(true);

  const [processing, setProcessing] = useState(false);
  const [processingLabel, setProcessingLabel] = useState('');
  const [generatedSummary, setGeneratedSummary] = useState(null);
  const [activeNote, setActiveNote] = useState(null);
  const [quickToolOutput, setQuickToolOutput] = useState(null);

  const { showToast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchNotes = async () => {
      try {
        const data = await api.getNotes();
        setNotes(data.notes || []);
        if (initialNoteId) {
          const found = (data.notes || []).find((n) => n._id === initialNoteId);
          if (found) {
            setTitle(found.title);
            setActiveNote(found);
          }
        }
      } catch (err) {
        console.error(err);
      }
    };
    fetchNotes();
  }, [initialNoteId]);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const ext = file.name.toLowerCase().slice(file.name.lastIndexOf('.'));
    if (!['.pdf', '.docx', '.txt'].includes(ext)) {
      showToast('Unsupported file type. Please choose PDF, DOCX, or TXT.', 'error');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      showToast('File size must be under 10 MB.', 'error');
      return;
    }
    setSelectedFile(file);
    if (!title.trim()) {
      setTitle(file.name.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' '));
    }
  };

  /**
   * Ensure we have a saved noteId before calling AI endpoints.
   */
  const ensureUploadedNote = async () => {
    if (inputTab === 'existing') {
      if (!selectedNoteId) {
        throw new Error('Please select one of your saved notes.');
      }
      return selectedNoteId;
    }

    if (inputTab === 'upload') {
      if (!selectedFile) {
        throw new Error('Please choose a PDF, DOCX, or TXT file to upload.');
      }
      const fd = new FormData();
      fd.append('file', selectedFile);
      if (title.trim()) fd.append('title', title.trim());
      const uploaded = await api.uploadNoteFile(fd);
      setNotes((prev) => [uploaded.note, ...prev]);
      setActiveNote(uploaded.note);
      setSelectedNoteId(uploaded.note._id);
      return uploaded.note._id;
    }

    if (pastedText.trim().length < 30) {
      throw new Error('Please paste at least 30 characters of study notes.');
    }
    const created = await api.createTextNote({
      title: title.trim() || 'Pasted Study Notes',
      text: pastedText.trim(),
    });
    setNotes((prev) => [created.note, ...prev]);
    setActiveNote(created.note);
    setSelectedNoteId(created.note._id);
    return created.note._id;
  };

  const handleGenerateSummary = async (e) => {
    e.preventDefault();
    try {
      setProcessing(true);
      setProcessingLabel('Uploading & generating structured summary...');
      setQuickToolOutput(null);

      const noteId = await ensureUploadedNote();
      const result = await api.summarize({
        noteId,
        title: title.trim() || undefined,
        length,
        includeChapters,
        simplify,
      });

      setGeneratedSummary(result.summary);
      setActiveNote(result.note);
      showToast(result.engineNotice || 'Summary generated successfully!', 'success');
    } catch (err) {
      showToast(err.message || 'Failed to generate summary.', 'error');
    } finally {
      setProcessing(false);
    }
  };

  const handleQuickTool = async (toolType) => {
    try {
      setProcessing(true);
      setProcessingLabel(`Running ${toolType}...`);
      const noteId = activeNote?._id || (await ensureUploadedNote());

      if (toolType === 'keypoints') {
        const res = await api.extractKeyPoints({ noteId });
        setQuickToolOutput({ type: 'keypoints', title: 'Extracted Key Points', data: res });
      } else if (toolType === 'keywords') {
        const res = await api.extractKeywords({ noteId });
        setQuickToolOutput({ type: 'keywords', title: 'Important Keywords', data: res });
      } else if (toolType === 'simplify') {
        const res = await api.simplifyNotes({ noteId });
        setQuickToolOutput({ type: 'simplify', title: 'Simplified Student-Friendly Notes', data: res });
      } else if (toolType === 'flashcards') {
        await api.generateFlashcards({ noteId, title: title.trim() || undefined });
        showToast('Flashcard deck created! Redirecting to Flashcards...', 'success');
        navigate('/flashcards');
      } else if (toolType === 'quiz') {
        await api.generateQuiz({ noteId, title: title.trim() || undefined });
        showToast('Practice Quiz created! Redirecting to Quiz Generator...', 'success');
        navigate('/quiz');
      }
    } catch (err) {
      showToast(err.message || 'Tool execution failed.', 'error');
    } finally {
      setProcessing(false);
    }
  };

  const handleRenameSummary = async (id, newTitle) => {
    try {
      const res = await api.updateSummary(id, { summaryTitle: newTitle });
      setGeneratedSummary(res.summary);
      showToast('Summary renamed.', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleToggleShare = async (id, isShared) => {
    try {
      const res = await api.updateSummary(id, { isShared });
      setGeneratedSummary(res.summary);
      if (isShared && res.summary.shareToken) {
        const url =
          import.meta.env.VITE_GITHUB_PAGES === 'true'
            ? `${window.location.origin}${window.location.pathname}#/share/${res.summary.shareToken}`
            : `${window.location.origin}/share/${res.summary.shareToken}`;
        await navigator.clipboard.writeText(url);
        showToast('Shareable link created and copied!', 'success');
      } else {
        showToast('Share link disabled.', 'info');
      }
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteSummary = async (id) => {
    try {
      await api.deleteSummary(id);
      setGeneratedSummary(null);
      showToast('Summary deleted.', 'info');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">
          AI Notes Summarizer
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Upload a PDF, DOCX, or TXT document — or paste your notes — to generate structured exam
          summaries, key points, keywords, and simplified explanations.
        </p>
      </div>

      {/* Input Workspace Card */}
      <form
        onSubmit={handleGenerateSummary}
        className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-soft dark:border-slate-800 dark:bg-slate-900"
      >
        {/* Source Tabs */}
        <div className="mb-5 flex flex-wrap gap-2">
          {[
            { id: 'upload', label: 'Upload File (PDF / DOCX / TXT)', icon: Upload },
            { id: 'paste', label: 'Paste Text Directly', icon: FileText },
            { id: 'existing', label: `Use Saved Note (${notes.length})`, icon: BookOpen },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = inputTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setInputTab(tab.id)}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition sm:text-sm ${
                  active
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Title Input */}
        <div className="mb-4">
          <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
            Notes Title
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., Computer Networks — TCP/IP & Routing Protocols"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />
        </div>

        {/* Tab Body */}
        {inputTab === 'upload' && (
          <div className="mb-5">
            {selectedFile ? (
              <div className="flex items-center justify-between rounded-xl border border-indigo-200 bg-indigo-50/70 p-4 dark:border-indigo-800 dark:bg-indigo-950/40">
                <div className="flex items-center gap-3">
                  <FileText className="h-6 w-6 text-indigo-600 dark:text-indigo-400" />
                  <div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">
                      {selectedFile.name}
                    </p>
                    <p className="text-xs text-slate-500">
                      {(selectedFile.size / 1024).toFixed(1)} KB
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedFile(null)}
                  className="rounded-lg p-1.5 text-slate-500 hover:bg-white dark:hover:bg-slate-800"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50/60 px-6 py-10 text-center transition hover:border-indigo-400 hover:bg-indigo-50/30 dark:border-slate-700 dark:bg-slate-800/40">
                <Upload className="mb-3 h-8 w-8 text-indigo-600 dark:text-indigo-400" />
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                  Click to choose a PDF, DOCX, or TXT file
                </p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Maximum file size: 10 MB
                </p>
                <input
                  type="file"
                  accept=".pdf,.docx,.txt"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
            )}
          </div>
        )}

        {inputTab === 'paste' && (
          <div className="mb-5">
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Paste Study Notes
            </label>
            <textarea
              rows={8}
              value={pastedText}
              onChange={(e) => setPastedText(e.target.value)}
              placeholder="Paste your lecture notes, textbook chapter, or article here (headings like 'Chapter 1: ...' enable automatic chapter-wise summaries)..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm leading-relaxed text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>
        )}

        {inputTab === 'existing' && (
          <div className="mb-5">
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Select Saved Note
            </label>
            <select
              value={selectedNoteId}
              onChange={(e) => {
                setSelectedNoteId(e.target.value);
                const found = notes.find((n) => n._id === e.target.value);
                if (found) {
                  setTitle(found.title);
                  setActiveNote(found);
                }
              }}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            >
              <option value="">-- Select a note --</option>
              {notes.map((n) => (
                <option key={n._id} value={n._id}>
                  {n.title} ({n.fileType.toUpperCase()} • {n.wordCount} words)
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Controls */}
        <div className="flex flex-col justify-between gap-4 border-t border-slate-200 pt-5 dark:border-slate-800 md:flex-row md:items-center">
          <div className="flex flex-wrap items-center gap-4">
            <div>
              <span className="mr-2 text-xs font-semibold text-slate-600 dark:text-slate-400">
                Length:
              </span>
              <div className="inline-flex rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
                {['short', 'medium', 'detailed'].map((len) => (
                  <button
                    key={len}
                    type="button"
                    onClick={() => setLength(len)}
                    className={`rounded-lg px-3 py-1 text-xs font-semibold capitalize transition ${
                      length === len
                        ? 'bg-white text-indigo-700 shadow-sm dark:bg-slate-700 dark:text-white'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {len}
                  </button>
                ))}
              </div>
            </div>

            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
              <input
                type="checkbox"
                checked={includeChapters}
                onChange={(e) => setIncludeChapters(e.target.checked)}
                className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
              />
              Chapter-wise Summary
            </label>

            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
              <input
                type="checkbox"
                checked={simplify}
                onChange={(e) => setSimplify(e.target.checked)}
                className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
              />
              Easy Explanation
            </label>
          </div>

          <button
            type="submit"
            disabled={processing}
            className="gradient-btn inline-flex items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold disabled:opacity-60"
          >
            <Sparkles className="h-4 w-4" />
            <span>{processing ? 'Generating...' : 'Generate AI Summary'}</span>
          </button>
        </div>

        {/* Additional Quick AI Features */}
        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4 dark:border-slate-800">
          <span className="mr-1 text-xs font-semibold text-slate-500">Quick AI Tools:</span>
          <button
            type="button"
            disabled={processing}
            onClick={() => handleQuickTool('keypoints')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <ListChecks className="h-3.5 w-3.5 text-indigo-600" /> Key Points
          </button>
          <button
            type="button"
            disabled={processing}
            onClick={() => handleQuickTool('keywords')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <Tag className="h-3.5 w-3.5 text-violet-600" /> Keywords
          </button>
          <button
            type="button"
            disabled={processing}
            onClick={() => handleQuickTool('simplify')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <Lightbulb className="h-3.5 w-3.5 text-emerald-600" /> Simplify Notes
          </button>
          <button
            type="button"
            disabled={processing}
            onClick={() => handleQuickTool('flashcards')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <Layers className="h-3.5 w-3.5 text-blue-600" /> Generate Flashcards
          </button>
          <button
            type="button"
            disabled={processing}
            onClick={() => handleQuickTool('quiz')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <CheckSquare className="h-3.5 w-3.5 text-amber-600" /> Generate Quiz
          </button>
        </div>
      </form>

      {processing && <LoadingState message={processingLabel} />}

      {/* Quick Tool Output Card */}
      {!processing && quickToolOutput && (
        <div className="rounded-2xl border border-indigo-200 bg-white p-6 shadow-soft dark:border-indigo-900/60 dark:bg-slate-900">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              {quickToolOutput.title}
            </h3>
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              {quickToolOutput.data?.isDemoMode ? 'Demo Mode' : 'Gemini AI'}
            </span>
          </div>

          {quickToolOutput.type === 'keypoints' && (
            <ul className="space-y-2 text-sm text-slate-700 dark:text-slate-200">
              {(quickToolOutput.data.keyPoints || []).map((pt, i) => (
                <li key={i} className="rounded-lg bg-slate-50 p-3 dark:bg-slate-800/60">
                  {i + 1}. {pt}
                </li>
              ))}
            </ul>
          )}

          {quickToolOutput.type === 'keywords' && (
            <div className="flex flex-wrap gap-2">
              {(quickToolOutput.data.keywords || []).map((kw, i) => (
                <span
                  key={i}
                  className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300"
                >
                  {kw}
                </span>
              ))}
            </div>
          )}

          {quickToolOutput.type === 'simplify' && (
            <p className="whitespace-pre-line text-sm leading-relaxed text-slate-700 dark:text-slate-200">
              {quickToolOutput.data.simplifiedText}
            </p>
          )}
        </div>
      )}

      {/* Generated Summary Card */}
      {!processing && generatedSummary && (
        <SummaryCard
          summary={generatedSummary}
          onRename={handleRenameSummary}
          onDelete={handleDeleteSummary}
          onToggleShare={handleToggleShare}
          onToast={showToast}
        />
      )}
    </div>
  );
}
