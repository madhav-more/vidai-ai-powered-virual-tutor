import dotenv from 'dotenv';
import connectDB from '../lib/db.js';
import Lesson from '../models/Lesson.js';
import Quiz from '../models/Quiz.js';
import { sampleLessons, sampleQuiz } from '../seed/sampleData.js';

dotenv.config();

await connectDB();
await Lesson.deleteMany({});
await Quiz.deleteMany({});
await Lesson.insertMany(sampleLessons);
await Quiz.create(sampleQuiz);
console.log('Seeded sample data');
process.exit(0);