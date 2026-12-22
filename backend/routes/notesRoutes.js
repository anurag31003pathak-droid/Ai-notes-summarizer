import express from 'express';
import {
  deleteNote,
  getNotes,
  getSingleNote,
  updateNote,
  uploadNote,
} from '../controllers/notesController.js';
import { protect } from '../middleware/authMiddleware.js';
import { uploadSingleNote } from '../middleware/uploadMiddleware.js';

const router = express.Router();

router.use(protect);

router.post('/upload', uploadSingleNote, uploadNote);
router.get('/', getNotes);
router.get('/:id', getSingleNote);
router.put('/:id', updateNote);
router.delete('/:id', deleteNote);

export default router;
