import { MemoryManager } from '../utils/MemoryManager.js';
import { chatWithGroqStream } from '../utils/groq.js';

async function testMemoryManager() {
    console.log('--- Testing Memory Manager ---');
    const basePrompt = "You are a teacher.";
    const userProfile1 = { name: 'Bobby', classLevel: 3 };
    const userProfile2 = { name: 'Alice', classLevel: 10 };

    const prompt1 = MemoryManager.enrichSystemPrompt(basePrompt, userProfile1);
    console.log('Grade 3 Prompt:', prompt1.includes('encouraging emojis') ? 'PASSED' : 'FAILED');

    const prompt2 = MemoryManager.enrichSystemPrompt(basePrompt, userProfile2);
    console.log('Grade 10 Prompt:', prompt2.includes('detailed and technical') ? 'PASSED' : 'FAILED');
}

async function testStreaming() {
    console.log('\n--- Testing Streaming (Mock) ---');
    // We can't easily test real Groq streaming without API key in this context if env is missing,
    // but we can verify the function exists and is a generator.
    if (chatWithGroqStream.constructor.name === 'AsyncGeneratorFunction') {
        console.log('chatWithGroqStream is an AsyncGenerator: PASSED');
    } else {
        console.log('chatWithGroqStream is NOT an AsyncGenerator: FAILED');
    }
}

async function run() {
    await testMemoryManager();
    await testStreaming();
}

run().catch(console.error);
