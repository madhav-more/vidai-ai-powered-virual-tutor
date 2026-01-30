import { GoogleGenerativeAI } from '@google/generative-ai';

const apiKey = process.env.GOOGLE_API_KEY;
let genAI;
if (apiKey) {
  genAI = new GoogleGenerativeAI(apiKey);
}

const MODELS = ['gemini-2.0-flash-lite', 'gemini-2.0-flash', 'gemini-flash-latest'];

async function wait(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function generateContentWithRetry(modelName, promptParts, retries = 3, fallbackIndex = 0) {
  if (!genAI) throw new Error('Google Generative AI not configured');

  try {
    const model = genAI.getGenerativeModel({ model: modelName });
    const result = await model.generateContent(promptParts);
    return result.response.text();
  } catch (error) {
    const isQuotaError = error.status === 429 || error.message?.includes('429') || error.message?.includes('quota');
    const isServerError = error.status === 503 || error.message?.includes('503');

    if (isQuotaError || isServerError) {
      // Extract retry delay from error if available, otherwise use exponential backoff
      // Default backoff: 2s, 4s, 8s
      let delay = 2000 * Math.pow(2, 3 - retries);

      // Try to find retry delay in error details
      if (error.errorDetails) {
        const retryInfo = error.errorDetails.find(d => d['@type']?.includes('RetryInfo'));
        if (retryInfo && retryInfo.retryDelay) {
          const seconds = parseFloat(retryInfo.retryDelay.replace('s', ''));
          if (!isNaN(seconds)) {
            delay = (seconds * 1000) + 1000; // Add 1s buffer
          }
        }
      } else if (error.message && error.message.match(/retry in ([0-9.]+)s/)) {
        const match = error.message.match(/retry in ([0-9.]+)s/);
        if (match && match[1]) {
          delay = (parseFloat(match[1]) * 1000) + 1000;
        }
      }

      // Smart Fallback: If delay is long (> 5s) and we have a fallback, switch immediately
      const hasFallback = fallbackIndex < MODELS.length - 1;
      if (delay > 5000 && hasFallback) {
        const nextModel = MODELS[fallbackIndex + 1];
        console.warn(`Gemini API error (${modelName}): ${error.message}. Wait time (${delay}ms) too long. Switching immediately to fallback: ${nextModel}`);
        return generateContentWithRetry(nextModel, promptParts, 3, fallbackIndex + 1);
      }

      if (retries > 0) {
        console.warn(`Gemini API error (${modelName}): ${error.message}. Retrying in ${delay}ms... (${retries} retries left)`);
        await wait(delay);
        return generateContentWithRetry(modelName, promptParts, retries - 1, fallbackIndex);
      } else if (hasFallback) {
        const nextModel = MODELS[fallbackIndex + 1];
        console.warn(`Gemini API error (${modelName}): ${error.message}. All retries failed. Switching to fallback model: ${nextModel}`);
        return generateContentWithRetry(nextModel, promptParts, 3, fallbackIndex + 1);
      }
    }

    throw error;
  }
}

export async function explainConcept(prompt, grade = 7, subject = 'Science') {
  const system = `You are KrishGuru, a caring NEP/NCERT-aligned teacher. Explain for Class ${grade} (${subject}). Use child-friendly tone, real-life analogies, and stay safe.`;
  const contents = [{ role: 'user', parts: [{ text: `${system}\n\n${prompt}` }] }];

  // Use generateContent format for consistency
  return generateContentWithRetry(MODELS[0], { contents });
}

export async function summarize(text, grade = 7) {
  return explainConcept(`Summarize for Class ${grade}:\n${text}`);
}

export async function chatWithGemini(history, newMessage, imageBase64 = null) {
  const chatHistory = history.map(msg => ({
    role: msg.role === 'user' ? 'user' : 'model',
    parts: [{ text: msg.content }]
  }));

  const promptParts = [
    ...chatHistory, // Add history as previous turns
    {
      role: 'user',
      parts: [
        { text: newMessage }
      ]
    }
  ];

  if (imageBase64) {
    // If image is present, add it to the last user message
    const lastMsg = promptParts[promptParts.length - 1];
    lastMsg.parts.push({
      inlineData: {
        mimeType: "image/jpeg",
        data: imageBase64
      }
    });
  }

  // We use generateContent with full history for stateless retry capability
  // This avoids issues with stateful chat sessions during retries/fallbacks
  return generateContentWithRetry(MODELS[0], { contents: promptParts });
}