import { Router } from 'express';
import { signup, login } from '../controllers/auth.controller.js';
import { contentSafety } from '../middlewares/safety.js';

const router = Router();
router.post('/signup', contentSafety, signup);
router.post('/login', contentSafety, login);
export default router;