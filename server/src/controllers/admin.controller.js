import Lesson from '../models/Lesson.js';
import Quiz from '../models/Quiz.js';

export async function upsertLesson(req, res) {
  const { subject, classLevel, chapter, content } = req.body;
  const doc = await Lesson.findOneAndUpdate(
    { subject, classLevel: Number(classLevel), chapter },
    { content, alignment: { framework: 'NEP/NCERT' } },
    { upsert: true, new: true }
  );
  res.json(doc);
}

export async function upsertQuiz(req, res) {
  const { subject, classLevel, chapter, questions } = req.body;
  const doc = await Quiz.findOneAndUpdate(
    { subject, classLevel: Number(classLevel), chapter },
    { questions },
    { upsert: true, new: true }
  );
  res.json(doc);
}