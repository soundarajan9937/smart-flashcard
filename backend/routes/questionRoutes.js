import express from 'express';
import {
  saveQuestions,
  getQuestions,
  updateQuestion,
  deleteQuestion,
} from '../controllers/questionController.js';

const router = express.Router();

router.route('/').post(saveQuestions).get(getQuestions);
router.route('/:id').put(updateQuestion).delete(deleteQuestion);

export default router;
