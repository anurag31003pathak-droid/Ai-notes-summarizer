import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Send, MessageSquareText, Sparkles, BookOpen, Bot, User } from 'lucide-react';
import { api } from '../services/api';
import { useToast } from '../hooks/useToast';
import EmptyState from '../components/EmptyState';

const suggestedQuestions = [
  'What are the most important exam concepts in these notes?',
  'Can you explain the main topic in simple terms?',
  'List the key definitions I should memorize.',
  'What are the main differences or trade-offs mentioned?',
];

export default function StudyAssistantPage() {
  const [notes, setNotes] = useState([]);
  const [selectedNoteId, setSelectedNoteId] = useState('');
  const [question, setQuestion] = useState('');
  const [messages, setMessages] = useState([]);
  const [asking, setAsking] = useState(false);
  const [loadingNotes, setLoadingNotes] = useState(true);

  const { showToast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    const loadNotes = async () => {
      try {
        const data = await api.getNotes();
        const list = data.notes || [];
        setNotes(list);
        if (list.length > 0) {
          setSelectedNoteId(list[0]._id);
          setMessages([
            {
              role: 'assistant',
              content: `Hi! I'm your AI Study Assistant. Ask me anything about "${list[0].title}" and I'll answer directly from your notes.`,
            },
          ]);
        }
      } catch (err) {
        showToast(err.message || 'Could not load notes.', 'error');
      } finally {
        setLoadingNotes(false);
      }
    };
    loadNotes();
  }, [showToast]);

  const handleSelectNote = (id) => {
    setSelectedNoteId(id);
    const chosen = notes.find((n) => n._id === id);
    setMessages([
      {
        role: 'assistant',
        content: chosen
          ? `Switched context to "${chosen.title}". What would you like to understand or clarify?`
          : 'Select a note to start asking questions.',
      },
    ]);
  };

  const sendQuestion = async (qText) => {
    const trimmed = (qText ?? question).trim();
    if (!trimmed || !selectedNoteId) return;

    const nextMessages = [...messages, { role: 'user', content: trimmed }];
    setMessages(nextMessages);
    setQuestion('');

    try {
      setAsking(true);
      const res = await api.askAssistant({
        noteId: selectedNoteId,
        question: trimmed,
        history: nextMessages,
      });

      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: res.answer,
          isDemoMode: res.isDemoMode,
        },
      ]);
    } catch (err) {
      showToast(err.message || 'Assistant failed to reply.', 'error');
    } finally {
      setAsking(false);
    }
  };

  if (!loadingNotes && notes.length === 0) {
    return (
      <div className="space-y-6">
        <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">
          AI Study Assistant
        </h1>
        <EmptyState
          icon={BookOpen}
          title="Upload a note first"
          description="The Study Assistant answers questions based on your uploaded study documents."
          actionLabel="Upload Study Notes"
          onAction={() => navigate('/summarizer')}
        />
      </div>
    );
  }

  return (
    <div className="flex h-[calc(100vh-130px)] min-h-[540px] flex-col gap-4">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            AI Study Assistant
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 sm:text-sm">
            Ask targeted questions about any uploaded note for instant revision help.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={selectedNoteId}
            onChange={(e) => handleSelectNote(e.target.value)}
            className="max-w-xs rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 shadow-sm focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white sm:text-sm"
          >
            {notes.map((n) => (
              <option key={n._id} value={n._id}>
                {n.title}
              </option>
            ))}
          </select>
          <Link
            to="/summarizer"
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-indigo-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-indigo-400"
          >
            + Add Note
          </Link>
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex flex-1 flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-soft dark:border-slate-800 dark:bg-slate-900">
        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={`flex items-start gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
            >
              <div
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
                  msg.role === 'user'
                    ? 'bg-indigo-600 text-white'
                    : 'bg-gradient-to-br from-violet-600 to-blue-600 text-white'
                }`}
              >
                {msg.role === 'user' ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
              </div>

              <div
                className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-100'
                }`}
              >
                <p className="whitespace-pre-line">{msg.content}</p>
                {msg.isDemoMode && (
                  <p className="mt-2 inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wide text-amber-700 dark:text-amber-300">
                    <Sparkles className="h-3 w-3" /> Demo Mode Retrieval
                  </p>
                )}
              </div>
            </div>
          ))}

          {asking && (
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <MessageSquareText className="h-4 w-4 animate-bounce text-indigo-600" />
              <span>Searching your notes and composing answer...</span>
            </div>
          )}
        </div>

        {/* Suggested Prompts */}
        <div className="flex flex-wrap gap-2 border-t border-slate-100 bg-slate-50/70 px-4 py-2.5 dark:border-slate-800 dark:bg-slate-900/60">
          {suggestedQuestions.map((sq) => (
            <button
              key={sq}
              type="button"
              disabled={asking}
              onClick={() => sendQuestion(sq)}
              className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-700 transition hover:border-indigo-300 hover:text-indigo-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
            >
              {sq}
            </button>
          ))}
        </div>

        {/* Composer */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendQuestion();
          }}
          className="flex items-center gap-2 border-t border-slate-200 p-3 dark:border-slate-800"
        >
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Ask a question about the selected study notes..."
            className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />
          <button
            type="submit"
            disabled={asking || !question.trim()}
            className="gradient-btn inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-semibold disabled:opacity-50"
          >
            <Send className="h-4 w-4" />
            <span className="hidden sm:inline">Ask</span>
          </button>
        </form>
      </div>
    </div>
  );
}
