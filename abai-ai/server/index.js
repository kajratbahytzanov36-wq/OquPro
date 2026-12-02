import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import multer from 'multer';
import path from 'node:path';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chat, feedback, aiEnabled } from './ai.js';
import { synthesize, transcribe, ttsEnabled, sttEnabled } from './voice.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } });

app.use(cors());
app.use(express.json({ limit: '1mb' }));

// Қарапайым rate-limit: AI/дауыс эндпоинттеріне IP бойынша минутына 30 сұрау
const hits = new Map();
const limited = ['/api/chat', '/api/feedback', '/api/tts', '/api/stt'];
app.use(limited, (req, res, next) => {
  const ip = req.ip || 'x';
  const now = Date.now();
  const arr = (hits.get(ip) || []).filter((t) => now - t < 60_000);
  arr.push(now);
  hits.set(ip, arr);
  if (arr.length > 30) return res.status(429).json({ error: 'Сұрау тым жиі. Бір минуттан соң қайталаңыз.' });
  next();
});

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, ai: aiEnabled(), tts: ttsEnabled(), stt: sttEnabled() });
});

app.post('/api/chat', async (req, res) => {
  try {
    const { messages, grade } = req.body || {};
    res.json(await chat({ messages, grade }));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Сервер қатесі' });
  }
});

app.post('/api/feedback', async (req, res) => {
  try {
    const { kind, text, grade, task } = req.body || {};
    res.json(await feedback({ kind, text, grade, task }));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Сервер қатесі' });
  }
});

app.post('/api/tts', async (req, res) => {
  if (!ttsEnabled()) return res.status(501).json({ error: 'TTS провайдері бапталмаған', fallback: 'browser' });
  try {
    const { type, buffer } = await synthesize(req.body?.text || '');
    res.set('Content-Type', type).send(buffer);
  } catch (err) {
    console.error(err);
    res.status(502).json({ error: 'TTS қатесі', fallback: 'browser' });
  }
});

app.post('/api/stt', upload.single('audio'), async (req, res) => {
  if (!sttEnabled()) return res.status(501).json({ error: 'STT провайдері бапталмаған', fallback: 'browser' });
  if (!req.file) return res.status(400).json({ error: 'Аудио файл жоқ' });
  try {
    res.json({ text: await transcribe(req.file) });
  } catch (err) {
    console.error(err);
    res.status(502).json({ error: 'STT қатесі' });
  }
});

// Production: дайын frontend-ті беру
const dist = path.join(here, '..', 'dist');
if (existsSync(dist)) {
  app.use(express.static(dist));
  app.get(/^(?!\/api).*/, (_req, res) => res.sendFile(path.join(dist, 'index.html')));
}

const port = Number(process.env.PORT) || 8787;
app.listen(port, () => {
  console.log(`ABAI AI API → http://localhost:${port}  (AI: ${aiEnabled() ? 'Claude' : 'офлайн білім қоры'}, TTS: ${ttsEnabled() ? 'сервер' : 'браузер'})`);
});
