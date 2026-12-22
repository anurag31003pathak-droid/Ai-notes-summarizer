import { isMongoConnected } from '../config/db.js';
import { demoStore } from './demoStore.js';
import User from '../models/User.js';
import Note from '../models/Note.js';
import Summary from '../models/Summary.js';
import Flashcard from '../models/Flashcard.js';
import Quiz from '../models/Quiz.js';

const toPlain = (doc) => (doc && typeof doc.toObject === 'function' ? doc.toObject() : doc);

// ---------------- USERS ----------------

export const findUserByEmail = async (email) => {
  const normalized = email.toLowerCase().trim();
  if (isMongoConnected()) {
    return toPlain(await User.findOne({ email: normalized }));
  }
  demoStore.ensureLoaded();
  return demoStore.data.users.find((u) => u.email.toLowerCase() === normalized) || null;
};

export const findUserById = async (id) => {
  if (isMongoConnected()) {
    return toPlain(await User.findById(id).select('-password'));
  }
  demoStore.ensureLoaded();
  const user = demoStore.data.users.find((u) => String(u._id) === String(id));
  if (!user) return null;
  const { password, ...rest } = user;
  return rest;
};

export const createUser = async ({ name, email, password, course }) => {
  if (isMongoConnected()) {
    const user = await User.create({ name, email, password, course });
    const obj = user.toObject();
    delete obj.password;
    return obj;
  }
  demoStore.ensureLoaded();
  const newUser = {
    _id: demoStore.newId(),
    name,
    email: email.toLowerCase().trim(),
    password,
    course: course || 'Computer Science & Engineering',
    themePreference: 'light',
    createdAt: new Date().toISOString(),
  };
  demoStore.data.users.push(newUser);
  demoStore.persist();
  const { password: _, ...safe } = newUser;
  return safe;
};

export const updateUserById = async (id, updates) => {
  if (isMongoConnected()) {
    return toPlain(
      await User.findByIdAndUpdate(id, updates, { new: true, runValidators: true }).select('-password')
    );
  }
  demoStore.ensureLoaded();
  const idx = demoStore.data.users.findIndex((u) => String(u._id) === String(id));
  if (idx === -1) return null;
  demoStore.data.users[idx] = { ...demoStore.data.users[idx], ...updates };
  demoStore.persist();
  const { password: _, ...safe } = demoStore.data.users[idx];
  return safe;
};

// ---------------- NOTES ----------------

export const createNote = async (noteData) => {
  if (isMongoConnected()) {
    return toPlain(await Note.create(noteData));
  }
  demoStore.ensureLoaded();
  const note = {
    _id: demoStore.newId(),
    ...noteData,
    uploadDate: new Date().toISOString(),
  };
  demoStore.data.notes.unshift(note);
  demoStore.persist();
  return note;
};

export const getNotesByUser = async (userId, { search = '', fileType = 'all', sort = 'newest' } = {}) => {
  let notes;
  if (isMongoConnected()) {
    const query = { userId };
    if (fileType && fileType !== 'all') query.fileType = fileType;
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { fileName: { $regex: search, $options: 'i' } },
        { originalText: { $regex: search, $options: 'i' } },
      ];
    }
    const sortObj =
      sort === 'oldest'
        ? { uploadDate: 1 }
        : sort === 'title'
        ? { title: 1 }
        : { uploadDate: -1 };
    notes = (await Note.find(query).sort(sortObj)).map(toPlain);
    return notes;
  }

  demoStore.ensureLoaded();
  notes = demoStore.data.notes.filter((n) => String(n.userId) === String(userId));
  if (fileType && fileType !== 'all') {
    notes = notes.filter((n) => n.fileType === fileType);
  }
  if (search) {
    const q = search.toLowerCase();
    notes = notes.filter(
      (n) =>
        n.title.toLowerCase().includes(q) ||
        (n.fileName || '').toLowerCase().includes(q) ||
        n.originalText.toLowerCase().includes(q)
    );
  }
  notes.sort((a, b) => {
    if (sort === 'oldest') return new Date(a.uploadDate) - new Date(b.uploadDate);
    if (sort === 'title') return a.title.localeCompare(b.title);
    return new Date(b.uploadDate) - new Date(a.uploadDate);
  });
  return notes;
};

export const getNoteById = async (id, userId) => {
  if (isMongoConnected()) {
    return toPlain(await Note.findOne({ _id: id, userId }));
  }
  demoStore.ensureLoaded();
  return (
    demoStore.data.notes.find(
      (n) => String(n._id) === String(id) && String(n.userId) === String(userId)
    ) || null
  );
};

export const updateNoteById = async (id, userId, updates) => {
  if (isMongoConnected()) {
    return toPlain(await Note.findOneAndUpdate({ _id: id, userId }, updates, { new: true }));
  }
  demoStore.ensureLoaded();
  const idx = demoStore.data.notes.findIndex(
    (n) => String(n._id) === String(id) && String(n.userId) === String(userId)
  );
  if (idx === -1) return null;
  demoStore.data.notes[idx] = { ...demoStore.data.notes[idx], ...updates };
  demoStore.persist();
  return demoStore.data.notes[idx];
};

export const deleteNoteById = async (id, userId) => {
  if (isMongoConnected()) {
    const deleted = await Note.findOneAndDelete({ _id: id, userId });
    if (deleted) {
      await Summary.deleteMany({ noteId: id, userId });
      await Flashcard.deleteMany({ noteId: id, userId });
      await Quiz.deleteMany({ noteId: id, userId });
    }
    return toPlain(deleted);
  }
  demoStore.ensureLoaded();
  const idx = demoStore.data.notes.findIndex(
    (n) => String(n._id) === String(id) && String(n.userId) === String(userId)
  );
  if (idx === -1) return null;
  const [deleted] = demoStore.data.notes.splice(idx, 1);
  demoStore.data.summaries = demoStore.data.summaries.filter(
    (s) => !(String(s.noteId) === String(id) && String(s.userId) === String(userId))
  );
  demoStore.data.flashcards = demoStore.data.flashcards.filter(
    (f) => !(String(f.noteId) === String(id) && String(f.userId) === String(userId))
  );
  demoStore.data.quizzes = demoStore.data.quizzes.filter(
    (q) => !(String(q.noteId) === String(id) && String(q.userId) === String(userId))
  );
  demoStore.persist();
  return deleted;
};

// ---------------- SUMMARIES ----------------

export const createSummary = async (summaryData) => {
  if (isMongoConnected()) {
    return toPlain(await Summary.create(summaryData));
  }
  demoStore.ensureLoaded();
  const summary = {
    _id: demoStore.newId(),
    ...summaryData,
    createdDate: new Date().toISOString(),
  };
  demoStore.data.summaries.unshift(summary);
  demoStore.persist();
  return summary;
};

export const getSummariesByUser = async (userId) => {
  if (isMongoConnected()) {
    return (await Summary.find({ userId }).sort({ createdDate: -1 })).map(toPlain);
  }
  demoStore.ensureLoaded();
  return demoStore.data.summaries
    .filter((s) => String(s.userId) === String(userId))
    .sort((a, b) => new Date(b.createdDate) - new Date(a.createdDate));
};

export const getSummaryById = async (id, userId) => {
  if (isMongoConnected()) {
    return toPlain(await Summary.findOne({ _id: id, userId }));
  }
  demoStore.ensureLoaded();
  return (
    demoStore.data.summaries.find(
      (s) => String(s._id) === String(id) && String(s.userId) === String(userId)
    ) || null
  );
};

export const getSummaryByShareToken = async (shareToken) => {
  if (isMongoConnected()) {
    return toPlain(await Summary.findOne({ shareToken, isShared: true }));
  }
  demoStore.ensureLoaded();
  return (
    demoStore.data.summaries.find((s) => s.shareToken === shareToken && s.isShared) || null
  );
};

export const updateSummaryById = async (id, userId, updates) => {
  if (isMongoConnected()) {
    return toPlain(await Summary.findOneAndUpdate({ _id: id, userId }, updates, { new: true }));
  }
  demoStore.ensureLoaded();
  const idx = demoStore.data.summaries.findIndex(
    (s) => String(s._id) === String(id) && String(s.userId) === String(userId)
  );
  if (idx === -1) return null;
  demoStore.data.summaries[idx] = { ...demoStore.data.summaries[idx], ...updates };
  demoStore.persist();
  return demoStore.data.summaries[idx];
};

export const deleteSummaryById = async (id, userId) => {
  if (isMongoConnected()) {
    return toPlain(await Summary.findOneAndDelete({ _id: id, userId }));
  }
  demoStore.ensureLoaded();
  const idx = demoStore.data.summaries.findIndex(
    (s) => String(s._id) === String(id) && String(s.userId) === String(userId)
  );
  if (idx === -1) return null;
  const [deleted] = demoStore.data.summaries.splice(idx, 1);
  demoStore.persist();
  return deleted;
};

// ---------------- FLASHCARDS ----------------

export const createFlashcardSet = async (data) => {
  if (isMongoConnected()) {
    return toPlain(await Flashcard.create(data));
  }
  demoStore.ensureLoaded();
  const set = {
    _id: demoStore.newId(),
    ...data,
    createdDate: new Date().toISOString(),
  };
  demoStore.data.flashcards.unshift(set);
  demoStore.persist();
  return set;
};

export const getFlashcardsByUser = async (userId) => {
  if (isMongoConnected()) {
    return (await Flashcard.find({ userId }).sort({ createdDate: -1 })).map(toPlain);
  }
  demoStore.ensureLoaded();
  return demoStore.data.flashcards
    .filter((f) => String(f.userId) === String(userId))
    .sort((a, b) => new Date(b.createdDate) - new Date(a.createdDate));
};

export const updateFlashcardSet = async (id, userId, updates) => {
  if (isMongoConnected()) {
    return toPlain(await Flashcard.findOneAndUpdate({ _id: id, userId }, updates, { new: true }));
  }
  demoStore.ensureLoaded();
  const idx = demoStore.data.flashcards.findIndex(
    (f) => String(f._id) === String(id) && String(f.userId) === String(userId)
  );
  if (idx === -1) return null;
  demoStore.data.flashcards[idx] = { ...demoStore.data.flashcards[idx], ...updates };
  demoStore.persist();
  return demoStore.data.flashcards[idx];
};

export const deleteFlashcardSet = async (id, userId) => {
  if (isMongoConnected()) {
    return toPlain(await Flashcard.findOneAndDelete({ _id: id, userId }));
  }
  demoStore.ensureLoaded();
  const idx = demoStore.data.flashcards.findIndex(
    (f) => String(f._id) === String(id) && String(f.userId) === String(userId)
  );
  if (idx === -1) return null;
  const [deleted] = demoStore.data.flashcards.splice(idx, 1);
  demoStore.persist();
  return deleted;
};

// ---------------- QUIZZES ----------------

export const createQuiz = async (data) => {
  if (isMongoConnected()) {
    return toPlain(await Quiz.create(data));
  }
  demoStore.ensureLoaded();
  const quiz = {
    _id: demoStore.newId(),
    ...data,
    createdDate: new Date().toISOString(),
  };
  demoStore.data.quizzes.unshift(quiz);
  demoStore.persist();
  return quiz;
};

export const getQuizzesByUser = async (userId) => {
  if (isMongoConnected()) {
    return (await Quiz.find({ userId }).sort({ createdDate: -1 })).map(toPlain);
  }
  demoStore.ensureLoaded();
  return demoStore.data.quizzes
    .filter((q) => String(q.userId) === String(userId))
    .sort((a, b) => new Date(b.createdDate) - new Date(a.createdDate));
};

export const deleteQuizById = async (id, userId) => {
  if (isMongoConnected()) {
    return toPlain(await Quiz.findOneAndDelete({ _id: id, userId }));
  }
  demoStore.ensureLoaded();
  const idx = demoStore.data.quizzes.findIndex(
    (q) => String(q._id) === String(id) && String(q.userId) === String(userId)
  );
  if (idx === -1) return null;
  const [deleted] = demoStore.data.quizzes.splice(idx, 1);
  demoStore.persist();
  return deleted;
};

export const getUserStats = async (userId) => {
  const [notes, summaries, flashcards, quizzes] = await Promise.all([
    getNotesByUser(userId),
    getSummariesByUser(userId),
    getFlashcardsByUser(userId),
    getQuizzesByUser(userId),
  ]);

  const totalWordsProcessed = notes.reduce((sum, n) => sum + (n.wordCount || 0), 0);
  const recentActivity = [
    ...notes.map((n) => ({
      id: n._id,
      type: 'note',
      title: n.title,
      subtitle: `${n.fileType.toUpperCase()} • ${n.wordCount} words`,
      date: n.uploadDate,
    })),
    ...summaries.map((s) => ({
      id: s._id,
      type: 'summary',
      title: s.summaryTitle,
      subtitle: `${s.length} summary • ${s.mode === 'gemini' ? 'Gemini AI' : 'Demo Mode'}`,
      date: s.createdDate,
    })),
    ...flashcards.map((f) => ({
      id: f._id,
      type: 'flashcard',
      title: f.title,
      subtitle: `${f.cards?.length || 0} flashcards`,
      date: f.createdDate,
    })),
    ...quizzes.map((q) => ({
      id: q._id,
      type: 'quiz',
      title: q.title,
      subtitle: `${q.questions?.length || 0} MCQs`,
      date: q.createdDate,
    })),
  ]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 8);

  return {
    totalNotes: notes.length,
    totalSummaries: summaries.length,
    totalFlashcardSets: flashcards.length,
    totalQuizzes: quizzes.length,
    totalWordsProcessed,
    recentSummaries: summaries.slice(0, 4),
    recentNotes: notes.slice(0, 4),
    recentActivity,
  };
};
