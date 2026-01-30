import { Router } from 'express';
import { getLesson, aiExplain } from '../controllers/lesson.controller.js';
import { requireAuth } from '../middlewares/auth.js';
import { contentSafety } from '../middlewares/safety.js';

const router = Router();
router.get('/:subject/:classLevel/:chapter', requireAuth, getLesson);
router.post('/explain', requireAuth, contentSafety, aiExplain);
export default router;