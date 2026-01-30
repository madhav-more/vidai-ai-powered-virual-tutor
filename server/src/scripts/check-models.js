import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '../../.env') });

async function listModels() {
    const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY);
    try {
        // Note: listModels might not be directly exposed on the main class in all SDK versions
        // We might need to use the model manager if available, or just try a known valid model to see if it works.
        // But let's try to see if we can find a way to list.
        // Actually, the error message suggested calling ListModels.

        // If the SDK doesn't support listing easily, I'll try a few common variants in a loop.
        const modelsToTest = [
            'gemini-1.5-flash',
            'gemini-1.5-flash-latest',
            'gemini-1.5-flash-001',
            'gemini-1.5-flash-002',
            'gemini-pro',
            'gemini-1.0-pro'
        ];

        console.log('Testing model availability...');
        for (const modelName of modelsToTest) {
            try {
                const model = genAI.getGenerativeModel({ model: modelName });
                await model.generateContent('Hello');
                console.log(`✅ ${modelName} is AVAILABLE`);
            } catch (e) {
                console.log(`❌ ${modelName} failed: ${e.message.split(':')[0]}`);
            }
        }

    } catch (e) {
        console.error(e);
    }
}

listModels();
