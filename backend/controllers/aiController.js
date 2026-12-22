import {
  askStudyAssistant,
  extractKeyPoints,
  extractKeywords,
  generateFlashcards,
  generateQuiz,
  generateSummary,
  simplifyNotes,
} from '../services/aiService.js';
import {
  createFlashcardSet,
  createNote,
  createQuiz,
  createSummary,
  deleteFlashcardSet,
  deleteQuizById,
  getFlashcardsByUser,
  getNoteById,
  getQuizzesByUser,
  updateFlashcardSet,
} from '../services/dataService.js';
import { cleanExtractedText, countWords } from '../services/documentService.js';

const resolveNoteContext = async (req) => {
  const { noteId, text, title } = req.body;

  if (noteId) {
    const note = await getNoteById(noteId, req.user._id);
    if (!note) {
      const err = new Error('Selected note not found.');
      err.statusCode = 404;
      throw err;
    }
    return { note, text: note.originalText, title: title?.trim() || note.title };
  }

  if (text && text.trim().length >= 30) {
    const cleaned = cleanExtractedText(text);
    const derivedTitle = title?.trim() || 'Quick Study Notes';
    const note = await createNote({
      userId: req.user._id,
      title: derivedTitle,
      originalText: cleaned,
      fileName: 'Pasted Text',
      fileType: 'text',
      fileSize: Buffer.byteLength(cleaned, 'utf-8'),
      wordCount: countWords(cleaned),
    });
    return { note, text: cleaned, title: derivedTitle };
  }

  const err = new Error('Provide a valid noteId or at least 30 characters of text.');
  err.statusCode = 400;
  throw err;
};

export const summarizeNotes = async (req, res, next) => {
  try {
    const { length = 'medium', includeChapters = true, simplify = true } = req.body;
    const validLength = ['short', 'medium', 'detailed'].includes(length) ? length : 'medium';
    const { note, text, title } = await resolveNoteContext(req);

    const aiResult = await generateSummary(text, {
      title,
      length: validLength,
      includeChapters,
      simplify,
    });

    const summary = await createSummary({
      userId: req.user._id,
      noteId: note._id,
      summaryTitle: aiResult.summaryTitle,
      length: validLength,
      summaryContent: aiResult.summaryContent,
      keyPoints: aiResult.keyPoints,
      keywords: aiResult.keywords,
      mode: aiResult.mode,
      isShared: false,
    });

    res.status(201).json({
      summary,
      note,
      isDemoMode: aiResult.isDemoMode,
      engineNotice: aiResult.engineNotice,
    });
  } catch (error) {
    if (error.statusCode) res.status(error.statusCode);
    next(error);
  }
};

export const getKeyPointsHandler = async (req, res, next) => {
  try {
    const { text } = await resolveNoteContext(req);
    const result = await extractKeyPoints(text);
    res.json(result);
  } catch (error) {
    if (error.statusCode) res.status(error.statusCode);
    next(error);
  }
};

export const getKeywordsHandler = async (req, res, next) => {
  try {
    const { text } = await resolveNoteContext(req);
    const result = await extractKeywords(text);
    res.json(result);
  } catch (error) {
    if (error.statusCode) res.status(error.statusCode);
    next(error);
  }
};

export const simplifyHandler = async (req, res, next) => {
  try {
    const { text } = await resolveNoteContext(req);
    const result = await simplifyNotes(text);
    res.json(result);
  } catch (error) {
    if (error.statusCode) res.status(error.statusCode);
    next(error);
  }
};

export const generateFlashcardsHandler = async (req, res, next) => {
  try {
    const count = Math.min(Math.max(Number(req.body.count) || 8, 3), 15);
    const { note, text, title } = await resolveNoteContext(req);
    const aiResult = await generateFlashcards(text, title, count);

    const flashcardSet = await createFlashcardSet({
      userId: req.user._id,
      noteId: note._id,
      title: aiResult.title,
      questions: aiResult.cards.map((c) => c.question),
      answers: aiResult.cards.map((c) => c.answer),
      cards: aiResult.cards.map((c) => ({ ...c, mastered: false })),
      mode: aiResult.mode,
    });

    res.status(201).json({
      flashcardSet,
      isDemoMode: aiResult.isDemoMode,
      engineNotice: aiResult.engineNotice,
    });
  } catch (error) {
    if (error.statusCode) res.status(error.statusCode);
    next(error);
  }
};

export const listFlashcardsHandler = async (req, res, next) => {
  try {
    const flashcards = await getFlashcardsByUser(req.user._id);
    res.json({ flashcards });
  } catch (error) {
    next(error);
  }
};

export const updateFlashcardMasteryHandler = async (req, res, next) => {
  try {
    const { cards } = req.body;
    const updated = await updateFlashcardSet(req.params.id, req.user._id, {
      cards,
      questions: cards.map((c) => c.question),
      answers: cards.map((c) => c.answer),
    });
    if (!updated) {
      return res.status(404).json({ message: 'Flashcard deck not found.' });
    }
    res.json({ flashcardSet: updated });
  } catch (error) {
    next(error);
  }
};

export const deleteFlashcardSetHandler = async (req, res, next) => {
  try {
    const deleted = await deleteFlashcardSet(req.params.id, req.user._id);
    if (!deleted) {
      return res.status(404).json({ message: 'Flashcard deck not found.' });
    }
    res.json({ message: 'Flashcard deck deleted.' });
  } catch (error) {
    next(error);
  }
};

export const generateQuizHandler = async (req, res, next) => {
  try {
    const mcqCount = Math.min(Math.max(Number(req.body.count) || 5, 3), 12);
    const { note, text, title } = await resolveNoteContext(req);
    const aiResult = await generateQuiz(text, title, mcqCount);

    const quiz = await createQuiz({
      userId: req.user._id,
      noteId: note._id,
      title: aiResult.title,
      questions: aiResult.questions,
      shortAnswers: aiResult.shortAnswers,
      mode: aiResult.mode,
    });

    res.status(201).json({
      quiz,
      isDemoMode: aiResult.isDemoMode,
      engineNotice: aiResult.engineNotice,
    });
  } catch (error) {
    if (error.statusCode) res.status(error.statusCode);
    next(error);
  }
};

export const listQuizzesHandler = async (req, res, next) => {
  try {
    const quizzes = await getQuizzesByUser(req.user._id);
    res.json({ quizzes });
  } catch (error) {
    next(error);
  }
};

export const deleteQuizHandler = async (req, res, next) => {
  try {
    const deleted = await deleteQuizById(req.params.id, req.user._id);
    if (!deleted) {
      return res.status(404).json({ message: 'Quiz not found.' });
    }
    res.json({ message: 'Quiz deleted.' });
  } catch (error) {
    next(error);
  }
};

export const askAssistantHandler = async (req, res, next) => {
  try {
    const { question, history = [] } = req.body;
    if (!question || !question.trim()) {
      return res.status(400).json({ message: 'Please enter a question for the Study Assistant.' });
    }

    const { text, title } = await resolveNoteContext(req);
    const result = await askStudyAssistant(text, question.trim(), title, history);
    res.json(result);
  } catch (error) {
    if (error.statusCode) res.status(error.statusCode);
    next(error);
  }
};
