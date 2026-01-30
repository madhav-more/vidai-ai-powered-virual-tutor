import Lesson from '../models/Lesson.js';
import { completeWithGroq } from '../utils/groq.js';
import { searchEducationalImages } from '../utils/images.js';

export async function getLesson(req, res) {
  const { subject, classLevel, chapter } = req.params;
  const lesson = await Lesson.findOne({ subject, classLevel: Number(classLevel), chapter });
  if (!lesson) return res.status(404).json({ error: 'Lesson not found' });
  res.json(lesson);
}

export async function aiExplain(req, res) {
  try {
    const { text, grade, subject } = req.body;
    const systemPrompt = `You are KrishGuru, a caring NEP/NCERT-aligned teacher. Explain for Class ${grade || 7} (${subject || 'Science'}). 
    - Use child-friendly tone and real-life analogies.
    - Format with Markdown: use ## for key sections, bold for important terms, and bullet points for steps.
    - Add a "💡 Tip" or "📝 Did you know?" section.
    - Stay safe and encouraging.`;
    const explanation = await completeWithGroq(text, systemPrompt);
    const visuals = await searchEducationalImages(`${subject} ${text}`);
    res.json({ explanation, visuals });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
}