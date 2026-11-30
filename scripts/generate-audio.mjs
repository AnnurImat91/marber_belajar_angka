// Membuat semua klip suara pemandu dengan voice ElevenLabs "Rehan" -> public/audio/*.mp3
// Jalankan:  ELEVENLABS_API_KEY=xxxx npm run audio
import { mkdir, writeFile, access } from 'node:fs/promises';
import { CLIPS } from '../src/clips.js';

const KEY = process.env.ELEVENLABS_API_KEY;
const VOICE = process.env.VOICE_ID || 'EtBqZqSAj0Xp6HKzpaa5';
if (!KEY) { console.error('Set ELEVENLABS_API_KEY dulu.'); process.exit(1); }

await mkdir('public/audio', { recursive: true });
for (const [key, text] of Object.entries(CLIPS)) {
  const file = `public/audio/${key}.mp3`;
  if (await access(file).then(() => true, () => false)) { console.log('skip', key); continue; }
  const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${VOICE}?output_format=mp3_44100_128`, {
    method: 'POST',
    headers: { 'xi-api-key': KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, model_id: 'eleven_multilingual_v2', language_code: 'id', voice_settings: { stability: 0.5, similarity_boost: 0.75 } }),
  });
  if (!res.ok) { console.error('GAGAL', key, res.status, await res.text()); process.exit(1); }
  await writeFile(file, Buffer.from(await res.arrayBuffer()));
  console.log('ok  ', key);
}
