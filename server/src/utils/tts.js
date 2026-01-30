import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { ElevenLabsClient } from 'elevenlabs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const client = process.env.ELEVENLABS_API_KEY
  ? new ElevenLabsClient({ apiKey: process.env.ELEVENLABS_API_KEY })
  : null;

export async function synthesizeToFile(text, voiceId = '21mO4zV2F1Y0pt49C1E3') {
  if (!client) throw new Error('ElevenLabs not configured');

  const mediaDir = path.join(__dirname, '../../media');
  if (!fs.existsSync(mediaDir)) fs.mkdirSync(mediaDir, { recursive: true });

  const filename = `tts_${Date.now()}.mp3`;
  const filepath = path.join(mediaDir, filename);

  console.log(`[TTS] Synthesizing text: ${text.substring(0, 50)}...`);
  try {
    const audioStream = await client.textToSpeech.convert({
      voice_id: voiceId === 'Rachel' ? '21mO4zV2F1Y0pt49C1E3' : voiceId,
      output_format: 'mp3_44100_128',
      text
    });

    const fileStream = fs.createWriteStream(filepath);
    audioStream.pipe(fileStream);

    await new Promise((resolve, reject) => {
      fileStream.on('finish', resolve);
      fileStream.on('error', reject);
    });
  } catch (err) {
    console.error('[TTS Error]:', err);
    throw err;
  }

  return `/media/${filename}`;
}
