import express from 'express';
import {
  askAssistantHandler,
  deleteFlashcardSetHandler,
  deleteQuizHandler,
  generateFlashcardsHandler,
  generateQuizHandler,
  getKeyPointsHandler,
  getKeywordsHandler,
  listFlashcardsHandler,
  listQuizzesHandler,
  simplifyHandler,
  summarizeNotes,
  updateFlashcardMasteryHandler,
} from '../controllers/aiController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.post('/summarize', summarizeNotes);
router.post('/keypoints', getKeyPointsHandler);
router.post('/keywords', getKeywordsHandler);
router.post('/simplify', simplifyHandler);
router.post('/flashcards', generateFlashcardsHandler);
router.get('/flashcards', listFlashcardsHandler);
router.patch('/flashcards/:id', updateFlashcardMasteryHandler);
router.delete('/flashcards/:id', deleteFlashcardSetHandler);
router.post('/quiz', generateQuizHandler);
router.get('/quizzes', listQuizzesHandler);
router.delete('/quizzes/:id', deleteQuizHandler);
router.post('/ask', askAssistantHandler);

export default router;
