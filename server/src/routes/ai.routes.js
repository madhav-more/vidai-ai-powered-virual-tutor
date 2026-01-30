import { Router } from 'express';
import { visionAnalyze, tts, summarizeText } from '../controllers/ai.controller.js';
import { requireAuth } from '../middlewares/auth.js';
import { contentSafety } from '../middlewares/safety.js';

const router = Router();
router.post('/vision', requireAuth, contentSafety, visionAnalyze);
router.post('/tts', requireAuth, contentSafety, tts);
router.post('/summarize', requireAuth, contentSafety, summarizeText);
export default router;