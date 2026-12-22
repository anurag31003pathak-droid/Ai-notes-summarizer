import express from 'express';
import {
  deleteSummary,
  getSharedSummary,
  getSingleSummary,
  getSummaries,
  updateSummary,
} from '../controllers/summaryController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/shared/:shareToken', getSharedSummary);

router.use(protect);
router.get('/', getSummaries);
router.get('/:id', getSingleSummary);
router.put('/:id', updateSummary);
router.delete('/:id', deleteSummary);

export default router;
