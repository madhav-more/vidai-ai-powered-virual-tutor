import { Router } from 'express';
import { getQuiz, submitQuiz, generateQuiz } from '../controllers/quiz.controller.js';
import { requireAuth } from '../middlewares/auth.js';

const router = Router();
router.post('/generate', requireAuth, generateQuiz);
router.get('/:subject/:classLevel/:chapter', requireAuth, getQuiz);
router.post('/submit', requireAuth, submitQuiz);
export default router;