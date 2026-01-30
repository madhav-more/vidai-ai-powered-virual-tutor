import { Router } from 'express';
import { createChat, getChats, getChat, sendMessage, deleteChat, streamMessage } from '../controllers/chat.controller.js';
import { requireAuth } from '../middlewares/auth.js';

const router = Router();

router.use(requireAuth); // All chat routes require auth

router.post('/', createChat);
router.get('/', getChats);
router.get('/:id', getChat);
router.post('/:id/message', sendMessage);
router.post('/:id/stream', streamMessage); // New streaming endpoint
router.delete('/:id', deleteChat);

export default router;
