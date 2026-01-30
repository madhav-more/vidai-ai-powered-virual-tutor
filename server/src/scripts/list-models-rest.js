import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '../../.env') });

async function listModels() {
    const key = process.env.GOOGLE_API_KEY;
    if (!key) {
        console.error('No API Key found');
        return;
    }

    console.log('Fetching models from REST API...');
    try {
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${key}`);
        const data = await response.json();

        if (data.error) {
            console.error('API Error:', JSON.stringify(data.error, null, 2));
        } else {
            console.log('Available Models:');
            if (data.models) {
                data.models.forEach(m => {
                    if (m.name.includes('gemini')) {
                        console.log(`- ${m.name} (Supported methods: ${m.supportedGenerationMethods?.join(', ')})`);
                    }
                });
            } else {
                console.log('No models found in response:', data);
            }
        }
    } catch (e) {
        console.error('Fetch error:', e);
    }
}

listModels();
