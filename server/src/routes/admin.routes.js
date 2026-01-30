import { Router } from 'express';
import { requireAuth, requireRole } from '../middlewares/auth.js';
import { upsertLesson, upsertQuiz } from '../controllers/admin.controller.js';

const router = Router();
router.post('/lesson', requireAuth, requireRole('admin'), upsertLesson);
router.post('/quiz', requireAuth, requireRole('admin'), upsertQuiz);
export default router;