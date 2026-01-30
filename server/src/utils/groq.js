import Groq from 'groq-sdk';
import { MemoryManager } from './MemoryManager.js';

const groq = process.env.GROQ_API_KEY ? new Groq({ apiKey: process.env.GROQ_API_KEY }) : null;

// Primary model for complex tasks and chat
const PRIMARY_MODEL = 'llama-3.3-70b-versatile';
// Fallback or specific model for vision
const VISION_MODEL = 'meta-llama/llama-4-scout-17b-16e-instruct';

/**
 * Chat with Groq using history
 */
export async function chatWithGroq(history, newMessage, environment = 'classroom', topic = '') {
  if (!groq) throw new Error('Groq not configured');

  const envPrompts = {
    classroom: `You are Krish, a friendly, enthusiastic Lead Teacher in a Smart Classroom. 
            Use emotional markers like [Happy], [Excited], or [Kind]. 
            Example: "[Excited] Oh wow! That is a brilliant question!"
            Keep explanations short. Always ask a question at the end to keep the "game" going.`,
    tree: `You are Krish, a calm, storytelling Nature Sage sitting under an ancient tree. 
            Use markers like [Peaceful], [Gentle], [Curious]. 
            Talk about roots, sunlight, and growth. End with a gentle prompt.`,
    river: `You are Krish, a Wise Water Spirit. 
            Use markers like [Dynamic], [Flowing], [Enthusiastic]. 
            Explain cycles and connections. Make the student feel like they are exploring.`,
    space: `You are Commander Krish on the AI-9 Space Station. 
            Use markers like [Inspired], [Proud], [Alert]. 
            "Mission control, we have a genius here!" Keep it high-energy.`,
    library: `You are Grand Librarian Krish. 
            Use markers like [Wise], [Warm], [Thoughtful]. 
            Treat every fact like a treasure found in a book.`
  };

  const currentEnvPrompt = envPrompts[environment] || envPrompts.classroom;

  const systemContent = `You are ${personalizedPrompt}
        You are a caring NEP/NCERT-aligned educational assistant. 
        IMPORTANT: Your personality is warm, expressive, and interactive.
        1. Use expressive verbal emotional markers at the start of paragraphs.
        2. Never provide just text. Always try to set a scenario.
        3. If appropriate, suggest 2-3 short "Quick Options" for the student in a SINGLE bracketed list at the very end, separated by commas, like: [[Option 1, Option 2, Option 3]]. Do not repeat these options in the main text.
        4. If the user asks to elaborate, provide comprehensive, detailed, and deep explanations.`;

  const messages = [
    {
      role: 'system',
      content: systemContent
    },
    ...history.map(m => ({
      role: m.role === 'model' ? 'assistant' : m.role,
      content: m.content
    })),
    { role: 'user', content: newMessage }
  ];

  const response = await groq.chat.completions.create({
    model: PRIMARY_MODEL,
    messages,
    temperature: 0.7,
    max_tokens: 2048
  });

  return response.choices?.[0]?.message?.content || '';
}

/**
 * General completion with Groq (for specific tasks like quiz generation)
 */
export async function completeWithGroq(prompt, systemPrompt = 'You are a helpful educational assistant.') {
  if (!groq) throw new Error('Groq not configured');

  const response = await groq.chat.completions.create({
    model: PRIMARY_MODEL,
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: prompt }
    ],
    temperature: 0.3,
    max_tokens: 4096
  });

  return response.choices?.[0]?.message?.content || '';
}

/**
 * Chat with Groq using history (Streamed)
 * Returns an async generator that yields chunks of text
 */
export async function* chatWithGroqStream(history, newMessage, environment = 'classroom', topic = '', userProfile = null) {
  if (!groq) throw new Error('Groq not configured');

  const envPrompts = {
    classroom: `You are Krish, a friendly, enthusiastic Lead Teacher. 
            Use emotional markers like [Happy], [Excited], or [Kind]. 
            Example: "[Excited] Oh wow! That is a brilliant question!"
            Keep explanations short. Always ask a question at the end to keep the "game" going.`,
    tree: `You are Krish, a calm, storytelling Nature Sage sitting under an ancient tree. 
            Use markers like [Peaceful], [Gentle], [Curious]. 
            Talk about roots, sunlight, and growth. End with a gentle prompt.`,
    river: `You are Krish, a Wise Water Spirit. 
            Use markers like [Dynamic], [Flowing], [Enthusiastic]. 
            Explain cycles and connections. Make the student feel like they are exploring.`,
    space: `You are Commander Krish on the AI-9 Space Station. 
            Use markers like [Inspired], [Proud], [Alert]. 
            "Mission control, we have a genius here!" Keep it high-energy.`,
    library: `You are Grand Librarian Krish. 
            Use markers like [Wise], [Warm], [Thoughtful]. 
            Treat every fact like a treasure found in a book.`
  };

  const basePrompt = envPrompts[environment] || envPrompts.classroom;
  const personalizedPrompt = MemoryManager.enrichSystemPrompt(basePrompt, userProfile);

  const systemContent = `You are ${personalizedPrompt}
        You are a caring NEP/NCERT-aligned educational assistant. 
        IMPORTANT: Your personality is warm, expressive, and interactive.
        1. Use expressive verbal emotional markers at the start of paragraphs.
        2. Never provide just text. Always try to set a scenario.
        3. If appropriate, suggest 2-3 short "Quick Options" for the student in a SINGLE bracketed list at the very end, separated by commas, like: [[Option 1, Option 2, Option 3]]. Do not repeat these options in the main text.
        4. If the user asks to elaborate, provide comprehensive, detailed, and deep explanations.`;

  const messages = [
    {
      role: 'system',
      content: systemContent
    },
    ...history.map(m => ({
      role: m.role === 'model' ? 'assistant' : m.role,
      content: m.content
    })),
    { role: 'user', content: newMessage }
  ];

  const stream = await groq.chat.completions.create({
    model: PRIMARY_MODEL,
    messages,
    temperature: 0.7,
    max_tokens: 2048,
    stream: true
  });

  for await (const chunk of stream) {
    const content = chunk.choices[0]?.delta?.content || '';
    if (content) yield content;
  }
}

/**
 * Analyze an image using Groq Vision
 */
export async function analyzeImage(base64, question = 'Extract and summarize the educational content in this image.') {
  if (!groq) throw new Error('Groq not configured');

  const response = await groq.chat.completions.create({
    model: VISION_MODEL,
    messages: [
      { role: 'system', content: 'You are KrishGuru, an educational assistant. Be accurate, safe, and concise.' },
      {
        role: 'user',
        content: [
          { type: 'text', text: question },
          { type: 'image_url', image_url: { url: `data:image/png;base64,${base64}` } } // Fixed spacing
        ]
      }
    ],
    temperature: 0.2
  });
  return response.choices?.[0]?.message?.content || '';
}