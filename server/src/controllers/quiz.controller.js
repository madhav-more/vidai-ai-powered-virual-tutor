import Quiz from '../models/Quiz.js';
import Progress from '../models/Progress.js';
import { completeWithGroq } from '../utils/groq.js';

export async function generateQuiz(req, res) {
  try {
    const { subject, classLevel, chapter } = req.body;

    // Check if quiz already exists
    let quiz = await Quiz.findOne({ subject, classLevel: Number(classLevel), chapter });
    if (quiz) {
      return res.json(quiz);
    }

    // Generate new quiz
    const prompt = `Generate 5 high-quality multiple-choice questions for Class ${classLevel} ${subject}, chapter "${chapter}".
Return a JSON array exactly (no extra text, no markdown) like:
[
  {
    "q": "Question text",
    "options": ["option 1", "option 2", "option 3", "option 4"],
    "answer": <index 0-3>,
    "explanation": "Provide a clear, educational explanation. Use **bold** for key concepts and clear structure."
  }
]`;

    const rawText = await completeWithGroq(prompt, "You are an educational assistant that outputs only valid JSON arrays.");

    // Clean and parse JSON
    const cleanText = rawText.replace(/```json|```/g, "").trim();
    let questions = [];
    try {
      questions = JSON.parse(cleanText);
    } catch (e) {
      // Fallback or retry logic could go here, for now throw
      throw new Error('Failed to parse AI response');
    }

    // Validate and normalize
    questions = questions.map(q => ({
      q: q.q || q.question,
      options: q.options || [],
      answer: typeof q.answer === 'number' ? q.answer : 0,
      explanation: q.explanation || ''
    }));

    quiz = new Quiz({
      subject,
      classLevel,
      chapter,
      questions
    });
    await quiz.save();

    res.json(quiz);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: e.message });
  }
}

export async function getQuiz(req, res) {
  const { subject, classLevel, chapter } = req.params;
  const quiz = await Quiz.findOne({ subject, classLevel: Number(classLevel), chapter });
  if (!quiz) return res.status(404).json({ error: 'Quiz not found' });
  res.json(quiz);
}

export async function submitQuiz(req, res) {
  const { quizId, answers } = req.body; // answers: [index]
  const quiz = await Quiz.findById(quizId);
  if (!quiz) return res.status(404).json({ error: 'Quiz not found' });
  let score = 0;
  quiz.questions.forEach((q, i) => { if (answers?.[i] === q.answer) score++; });
  await Progress.findOneAndUpdate(
    { userId: req.user.id, subject: quiz.subject, classLevel: quiz.classLevel, chapter: quiz.chapter },
    { $push: { scores: { quizId, score, total: quiz.questions.length } } },
    { upsert: true, new: true }
  );
  res.json({ score, total: quiz.questions.length });
}