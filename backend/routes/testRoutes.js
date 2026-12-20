import express from 'express';
import {
  getPracticeQuestions,
  submitTest,
  getTestHistory,
  getTestById,
  getDashboardStats,
} from '../controllers/testController.js';

const router = express.Router();

router.get('/practice-questions', getPracticeQuestions);
router.post('/submit', submitTest);
router.get('/history', getTestHistory);
router.get('/dashboard-stats', getDashboardStats);
router.get('/:id', getTestById);

export default router;
