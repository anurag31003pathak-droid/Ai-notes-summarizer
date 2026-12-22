import { useEffect, useState } from 'react';
import {
  Layers,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  RotateCw,
  CheckCircle2,
  Shuffle,
  Trash2,
} from 'lucide-react';
import { api } from '../services/api';
import { useToast } from '../hooks/useToast';
import LoadingState from '../components/LoadingState';
import EmptyState from '../components/EmptyState';

export default function FlashcardsPage() {
  const [notes, setNotes] = useState([]);
  const [decks, setDecks] = useState([]);
  const [selectedNoteId, setSelectedNoteId] = useState('');
  const [activeDeck, setActiveDeck] = useState(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [loading, setLoading] = useState(true);

  const { showToast } = useToast();

  useEffect(() => {
    const load = async () => {
      try {
        const [notesRes, decksRes] = await Promise.all([api.getNotes(), api.listFlashcards()]);
        const noteList = notesRes.notes || [];
        const deckList = decksRes.flashcards || [];
        setNotes(noteList);
        setDecks(deckList);
        if (noteList.length) setSelectedNoteId(noteList[0]._id);
        if (deckList.length) setActiveDeck(deckList[0]);
      } catch (err) {
        showToast(err.message || 'Failed to load flashcards.', 'error');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [showToast]);

  const handleGenerate = async () => {
    if (!selectedNoteId) return showToast('Please upload or select a note first.', 'error');
    try {
      setGenerating(true);
      const res = await api.generateFlashcards({ noteId: selectedNoteId, count: 8 });
      setDecks((prev) => [res.flashcardSet, ...prev]);
      setActiveDeck(res.flashcardSet);
      setCurrentIndex(0);
      setFlipped(false);
      showToast(res.engineNotice || 'Flashcards generated!', 'success');
    } catch (err) {
      showToast(err.message || 'Failed to generate flashcards.', 'error');
    } finally {
      setGenerating(false);
    }
  };

  const handleToggleMastered = async () => {
    if (!activeDeck) return;
    const updatedCards = activeDeck.cards.map((c, idx) =>
      idx === currentIndex ? { ...c, mastered: !c.mastered } : c
    );
    const optimistic = { ...activeDeck, cards: updatedCards };
    setActiveDeck(optimistic);
    setDecks((prev) => prev.map((d) => (d._id === activeDeck._id ? optimistic : d)));

    try {
      await api.updateFlashcardDeck(activeDeck._id, { cards: updatedCards });
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleShuffle = () => {
    if (!activeDeck?.cards?.length) return;
    const shuffled = [...activeDeck.cards].sort(() => Math.random() - 0.5);
    setActiveDeck({ ...activeDeck, cards: shuffled });
    setCurrentIndex(0);
    setFlipped(false);
  };

  const handleDeleteDeck = async (id) => {
    try {
      await api.deleteFlashcardDeck(id);
      const remaining = decks.filter((d) => d._id !== id);
      setDecks(remaining);
      if (activeDeck?._id === id) {
        setActiveDeck(remaining[0] || null);
        setCurrentIndex(0);
        setFlipped(false);
      }
      showToast('Flashcard deck deleted.', 'info');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  if (loading) return <LoadingState message="Loading your flashcard decks..." />;

  const cards = activeDeck?.cards || [];
  const currentCard = cards[currentIndex];
  const masteredCount = cards.filter((c) => c.mastered).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">
            Flashcards Generator
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Generate active-recall Q&amp;A revision decks from your study notes.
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
            onClick={handleGenerate}
            disabled={generating || notes.length === 0}
            className="gradient-btn inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold disabled:opacity-50 sm:text-sm"
          >
            <Sparkles className="h-4 w-4" />
            <span>{generating ? 'Generating...' : 'Generate Deck'}</span>
          </button>
        </div>
      </div>

      {generating && <LoadingState message="Creating revision flashcards..." />}

      {!generating && !activeDeck ? (
        <EmptyState
          icon={Layers}
          title="No flashcard decks yet"
          description="Select one of your notes above and click Generate Deck to start revising."
        />
      ) : (
        !generating &&
        activeDeck && (
          <div className="grid gap-6 lg:grid-cols-3">
            {/* Saved Decks List */}
            <div className="space-y-2.5 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-soft dark:border-slate-800 dark:bg-slate-900">
              <h2 className="px-1 text-xs font-bold uppercase tracking-wider text-slate-500">
                Your Flashcard Decks ({decks.length})
              </h2>
              <div className="space-y-2">
                {decks.map((deck) => (
                  <div
                    key={deck._id}
                    className={`flex items-center justify-between gap-2 rounded-xl border p-3 transition ${
                      activeDeck._id === deck._id
                        ? 'border-indigo-400 bg-indigo-50/70 dark:border-indigo-700 dark:bg-indigo-950/50'
                        : 'border-slate-200 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/60'
                    }`}
                  >
                    <button
                      onClick={() => {
                        setActiveDeck(deck);
                        setCurrentIndex(0);
                        setFlipped(false);
                      }}
                      className="min-w-0 flex-1 text-left"
                    >
                      <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                        {deck.title}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {deck.cards?.length || 0} cards •{' '}
                        {deck.mode === 'gemini' ? 'Gemini AI' : 'Demo Mode'}
                      </p>
                    </button>
                    <button
                      onClick={() => handleDeleteDeck(deck._id)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/50"
                      aria-label="Delete deck"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Interactive 3D Flashcard Stage */}
            <div className="space-y-5 lg:col-span-2">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white px-5 py-3.5 shadow-soft dark:border-slate-800 dark:bg-slate-900">
                <div>
                  <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                    {activeDeck.title}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Card {currentIndex + 1} of {cards.length} • {masteredCount} mastered
                  </p>
                </div>
                <button
                  onClick={handleShuffle}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
                >
                  <Shuffle className="h-3.5 w-3.5" />
                  Shuffle
                </button>
              </div>

              {currentCard && (
                <div
                  onClick={() => setFlipped((f) => !f)}
                  className="perspective-1000 cursor-pointer select-none"
                >
                  <div
                    className={`transform-style-3d relative min-h-[270px] w-full transition-transform duration-500 ${
                      flipped ? 'rotate-y-180' : ''
                    }`}
                  >
                    {/* Front (Question) */}
                    <div className="backface-hidden absolute inset-0 flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-8 shadow-soft dark:border-slate-800 dark:bg-slate-900">
                      <div className="flex items-center justify-between">
                        <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold uppercase text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
                          Question
                        </span>
                        {currentCard.mastered && (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600">
                            <CheckCircle2 className="h-4 w-4" /> Mastered
                          </span>
                        )}
                      </div>
                      <p className="my-6 text-center font-display text-xl font-bold text-slate-900 dark:text-white">
                        {currentCard.question}
                      </p>
                      <p className="flex items-center justify-center gap-1.5 text-xs text-slate-400">
                        <RotateCw className="h-3.5 w-3.5" /> Click card to flip for answer
                      </p>
                    </div>

                    {/* Back (Answer) */}
                    <div className="backface-hidden rotate-y-180 absolute inset-0 flex flex-col justify-between rounded-3xl bg-gradient-to-br from-indigo-600 via-violet-600 to-blue-600 p-8 text-white shadow-glow">
                      <span className="self-start rounded-full bg-white/20 px-3 py-1 text-xs font-bold uppercase">
                        Answer
                      </span>
                      <p className="my-6 text-center text-base leading-relaxed sm:text-lg">
                        {currentCard.answer}
                      </p>
                      <p className="flex items-center justify-center gap-1.5 text-xs text-indigo-100">
                        <RotateCw className="h-3.5 w-3.5" /> Click to flip back
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Controls */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                  onClick={() => {
                    setCurrentIndex((i) => Math.max(0, i - 1));
                    setFlipped(false);
                  }}
                  disabled={currentIndex === 0}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                >
                  <ChevronLeft className="h-4 w-4" /> Previous
                </button>

                <button
                  onClick={handleToggleMastered}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                    currentCard?.mastered
                      ? 'bg-emerald-600 text-white'
                      : 'border border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300'
                  }`}
                >
                  <CheckCircle2 className="h-4 w-4" />
                  {currentCard?.mastered ? 'Marked Mastered' : 'Mark as Mastered'}
                </button>

                <button
                  onClick={() => {
                    setCurrentIndex((i) => Math.min(cards.length - 1, i + 1));
                    setFlipped(false);
                  }}
                  disabled={currentIndex >= cards.length - 1}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                >
                  Next <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        )
      )}
    </div>
  );
}
