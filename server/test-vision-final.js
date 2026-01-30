import 'dotenv/config';
import Groq from 'groq-sdk';

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

async function testVision() {
    const models = ['meta-llama/llama-4-scout-17b-16e-instruct'];

    // A 2x2 red pixel PNG
    const base64 = 'iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAYAAABytg0kAAAAFElEQVR42mP8z8BQz0AEYBxGGEQAFv4FAfXv9KMAAAAASUVORK5CYII=';

    for (const model of models) {
        console.log(`Testing vision model: ${model}`);
        try {
            const response = await groq.chat.completions.create({
                model,
                messages: [
                    {
                        role: 'user',
                        content: [
                            { type: 'text', text: 'What color is this image?' },
                            { type: 'image_url', image_url: { url: `data:image/png;base64,${base64}` } }
                        ]
                    }
                ]
            });
            console.log(`✅ ${model} works!`);
            console.log('Response:', response.choices[0].message.content);
            return;
        } catch (e) {
            console.error(`❌ ${model} failed:`, e.message);
        }
    }
}

testVision();
