// Дауыс сервистеріне арналған адаптер. Кез келген TTS/STT провайдерін (ElevenLabs, Azure, Google,
// ISSAI KazakhTTS т.б.) осы жерде қосуға болады. Кілттер тек серверде сақталады.
export const ttsEnabled = () => Boolean(process.env.TTS_API_URL);
export const sttEnabled = () => Boolean(process.env.STT_API_URL);

export async function synthesize(text) {
  const res = await fetch(process.env.TTS_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(process.env.TTS_API_KEY ? { Authorization: `Bearer ${process.env.TTS_API_KEY}` } : {}),
    },
    body: JSON.stringify({ text: String(text).slice(0, 2500), lang: 'kk', voice: process.env.TTS_VOICE || undefined }),
  });
  if (!res.ok) throw new Error(`TTS provider ${res.status}`);
  return { type: res.headers.get('content-type') || 'audio/mpeg', buffer: Buffer.from(await res.arrayBuffer()) };
}

export async function transcribe(file) {
  const form = new FormData();
  form.append('file', new Blob([file.buffer], { type: file.mimetype }), file.originalname || 'audio.webm');
  form.append('language', 'kk');
  const res = await fetch(process.env.STT_API_URL, {
    method: 'POST',
    headers: process.env.STT_API_KEY ? { Authorization: `Bearer ${process.env.STT_API_KEY}` } : {},
    body: form,
  });
  if (!res.ok) throw new Error(`STT provider ${res.status}`);
  const data = await res.json();
  return String(data.text ?? data.transcript ?? '');
}
