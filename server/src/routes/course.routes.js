import express from 'express';
import { generateCourse, getCourses, getCourseById } from '../controllers/course.controller.js';
import { requireAuth } from '../middlewares/auth.js';

const router = express.Router();

router.use(requireAuth);

router.post('/generate', generateCourse);
router.get('/', getCourses);
router.get('/:id', getCourseById);

export default router;
