import { Router } from 'express';
import { getProgress } from '../controllers/progress.controller.js';
import { requireAuth } from '../middlewares/auth.js';

const router = Router();
router.get('/', requireAuth, getProgress);
export default router;