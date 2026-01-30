import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

// Load env vars
const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '../../.env') });

async function testRetry() {
    console.log('Testing Gemini Retry Logic...');

    try {
        // Dynamic import to ensure env vars are loaded first
        const { chatWithGemini } = await import('../utils/gemini.js');

        // We can't easily force a 429 without spamming, but we can verify the function call works
        // and manually inspect logs if we were to mock it. 
        // For now, let's just ensure the new implementation works for a normal request.

        console.log('Sending request...');
        const response = await chatWithGemini([], 'Hello, are you working?');
        console.log('Response received:', response);
        console.log('SUCCESS: Basic request worked with new implementation.');

    } catch (error) {
        console.error('FAILED:', error);
    }
}

testRetry();
