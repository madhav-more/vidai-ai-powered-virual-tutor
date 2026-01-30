import { analyzeImage, completeWithGroq } from '../utils/groq.js';
import { synthesizeToFile } from '../utils/tts.js';

export async function visionAnalyze(req, res) {
  try {
    const { imageBase64, question } = req.body;
    if (!imageBase64) return res.status(400).json({ error: 'imageBase64 required' });
    const result = await analyzeImage(imageBase64, question);
    res.json({ result });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
}

export async function tts(req, res) {
  try {
    const { text, voiceId } = req.body;
    if (!text) return res.status(400).json({ error: 'text required' });
    const url = await synthesizeToFile(text, voiceId);
    res.json({ url });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
}

export async function summarizeText(req, res) {
  try {
    const { text, grade } = req.body;
    const result = await completeWithGroq(`Summarize the following text for a Class ${grade || 7} student:\n\n${text}`, "You are a helpful educational assistant.");
    res.json({ result });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
}