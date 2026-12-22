import {
  createNote,
  deleteNoteById,
  getNoteById,
  getNotesByUser,
  getSummariesByUser,
  updateNoteById,
} from '../services/dataService.js';
import { cleanExtractedText, countWords, extractTextFromFile } from '../services/documentService.js';

export const uploadNote = async (req, res, next) => {
  try {
    const rawTitle = req.body?.title?.trim();
    const rawText = req.body?.text?.trim();

    let extracted;
    if (req.file) {
      extracted = await extractTextFromFile(req.file);
    } else if (rawText) {
      const cleaned = cleanExtractedText(rawText);
      if (cleaned.length < 30) {
        return res.status(400).json({
          message: 'Please provide at least 30 characters of study notes to process.',
        });
      }
      extracted = {
        text: cleaned,
        fileType: 'text',
        fileName: 'Pasted Text',
        fileSize: Buffer.byteLength(cleaned, 'utf-8'),
        wordCount: countWords(cleaned),
      };
    } else {
      return res.status(400).json({
        message: 'Please upload a PDF, DOCX, or TXT file, or paste your study notes text.',
      });
    }

    const derivedTitle =
      rawTitle ||
      (extracted.fileName !== 'Pasted Text'
        ? extracted.fileName.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' ')
        : 'Untitled Study Notes');

    const note = await createNote({
      userId: req.user._id,
      title: derivedTitle,
      originalText: extracted.text,
      fileName: extracted.fileName,
      fileType: extracted.fileType,
      fileSize: extracted.fileSize,
      wordCount: extracted.wordCount,
    });

    res.status(201).json({ note });
  } catch (error) {
    res.status(400);
    next(error);
  }
};

export const getNotes = async (req, res, next) => {
  try {
    const { search = '', fileType = 'all', sort = 'newest' } = req.query;
    const [notes, summaries] = await Promise.all([
      getNotesByUser(req.user._id, { search, fileType, sort }),
      getSummariesByUser(req.user._id),
    ]);

    const summaryCountByNote = {};
    const latestSummaryByNote = {};
    for (const s of summaries) {
      const key = String(s.noteId);
      summaryCountByNote[key] = (summaryCountByNote[key] || 0) + 1;
      if (!latestSummaryByNote[key]) {
        latestSummaryByNote[key] = s._id;
      }
    }

    const enriched = notes.map((n) => ({
      ...n,
      summaryCount: summaryCountByNote[String(n._id)] || 0,
      latestSummaryId: latestSummaryByNote[String(n._id)] || null,
    }));

    res.json({ notes: enriched });
  } catch (error) {
    next(error);
  }
};

export const getSingleNote = async (req, res, next) => {
  try {
    const note = await getNoteById(req.params.id, req.user._id);
    if (!note) {
      return res.status(404).json({ message: 'Note not found.' });
    }
    res.json({ note });
  } catch (error) {
    next(error);
  }
};

export const updateNote = async (req, res, next) => {
  try {
    const { title, originalText } = req.body;
    const updates = {};
    if (title !== undefined) {
      if (!title.trim()) {
        return res.status(400).json({ message: 'Note title cannot be empty.' });
      }
      updates.title = title.trim();
    }
    if (originalText !== undefined && originalText.trim().length >= 20) {
      const cleaned = cleanExtractedText(originalText);
      updates.originalText = cleaned;
      updates.wordCount = countWords(cleaned);
    }

    const note = await updateNoteById(req.params.id, req.user._id, updates);
    if (!note) {
      return res.status(404).json({ message: 'Note not found.' });
    }
    res.json({ note });
  } catch (error) {
    next(error);
  }
};

export const deleteNote = async (req, res, next) => {
  try {
    const deleted = await deleteNoteById(req.params.id, req.user._id);
    if (!deleted) {
      return res.status(404).json({ message: 'Note not found.' });
    }
    res.json({ message: 'Note and linked study materials deleted successfully.' });
  } catch (error) {
    next(error);
  }
};
