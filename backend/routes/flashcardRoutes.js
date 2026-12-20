import express from 'express';
import {
  createFlashcard,
  getFlashcards,
  getFlashcardById,
  updateFlashcard,
  deleteFlashcard,
  getFilterOptions,
} from '../controllers/flashcardController.js';

const router = express.Router();

router.get('/filters', getFilterOptions);

router.route('/').post(createFlashcard).get(getFlashcards);
router.route('/:id').get(getFlashcardById).put(updateFlashcard).delete(deleteFlashcard);

export default router;
