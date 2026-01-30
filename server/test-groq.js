import 'dotenv/config';
import { chatWithGroq, completeWithGroq } from './src/utils/groq.js';

async function testGroq() {
    console.log('Testing Groq Chat...');
    try {
        const chatResponse = await chatWithGroq([], 'Hello, who are you?');
        console.log('Chat Response:', chatResponse);
    } catch (e) {
        console.error('Chat Error:', e);
    }

    console.log('\nTesting Groq Completion...');
    try {
        const completionResponse = await completeWithGroq('Give me a fun fact about space.', 'You are a helpful assistant.');
        console.log('Completion Response:', completionResponse);
    } catch (e) {
        console.error('Completion Error:', e);
    }
}

testGroq();
