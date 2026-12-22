import crypto from 'crypto';
import {
  deleteSummaryById,
  getNoteById,
  getSummariesByUser,
  getSummaryById,
  getSummaryByShareToken,
  updateSummaryById,
} from '../services/dataService.js';

export const getSummaries = async (req, res, next) => {
  try {
    const summaries = await getSummariesByUser(req.user._id);
    res.json({ summaries });
  } catch (error) {
    next(error);
  }
};

export const getSingleSummary = async (req, res, next) => {
  try {
    const summary = await getSummaryById(req.params.id, req.user._id);
    if (!summary) {
      return res.status(404).json({ message: 'Summary not found.' });
    }
    const note = await getNoteById(summary.noteId, req.user._id);
    res.json({ summary, note });
  } catch (error) {
    next(error);
  }
};

export const updateSummary = async (req, res, next) => {
  try {
    const { summaryTitle, isShared } = req.body;
    const existing = await getSummaryById(req.params.id, req.user._id);
    if (!existing) {
      return res.status(404).json({ message: 'Summary not found.' });
    }

    const updates = {};
    if (summaryTitle !== undefined) {
      if (!summaryTitle.trim()) {
        return res.status(400).json({ message: 'Summary title cannot be empty.' });
      }
      updates.summaryTitle = summaryTitle.trim();
    }
    if (typeof isShared === 'boolean') {
      updates.isShared = isShared;
      if (isShared && !existing.shareToken) {
        updates.shareToken = crypto.randomBytes(12).toString('hex');
      }
    }

    const summary = await updateSummaryById(req.params.id, req.user._id, updates);
    res.json({ summary });
  } catch (error) {
    next(error);
  }
};

export const deleteSummary = async (req, res, next) => {
  try {
    const deleted = await deleteSummaryById(req.params.id, req.user._id);
    if (!deleted) {
      return res.status(404).json({ message: 'Summary not found.' });
    }
    res.json({ message: 'Summary deleted successfully.' });
  } catch (error) {
    next(error);
  }
};

export const getSharedSummary = async (req, res, next) => {
  try {
    const summary = await getSummaryByShareToken(req.params.shareToken);
    if (!summary) {
      return res.status(404).json({ message: 'Shared summary link is invalid or disabled.' });
    }
    res.json({ summary });
  } catch (error) {
    next(error);
  }
};
