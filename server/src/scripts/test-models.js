import 'dotenv/config';
import { GoogleGenerativeAI } from '@google/generative-ai';

async function listModels() {
    const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY);
    try {
        const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' }); // Dummy init to get client? No, need model manager if available or just try to list.
        // The SDK doesn't have a direct listModels on the client instance in some versions, 
        // but usually it's on the GoogleGenerativeAI instance or we can try a known one.
        // Actually, looking at docs, it might not be directly exposed in the high-level helper.
        // Let's try to just run a generation with 'gemini-pro' to see if that works at least.

        console.log('Trying gemini-pro...');
        const modelPro = genAI.getGenerativeModel({ model: 'gemini-pro' });
        const resultPro = await modelPro.generateContent('Hello');
        console.log('gemini-pro works:', resultPro.response.text());

        console.log('Trying gemini-1.5-flash...');
        const modelFlash = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
        const resultFlash = await modelFlash.generateContent('Hello');
        console.log('gemini-1.5-flash works:', resultFlash.response.text());

    } catch (error) {
        console.error('Error:', error.message);
    }
}

listModels();
