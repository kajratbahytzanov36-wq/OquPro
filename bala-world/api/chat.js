// BALA WORLD — BALA BOT серверлік функциясы (Vercel / Netlify Functions үйлесімді).
// API кілті тек сервердің орта айнымалысында: ANTHROPIC_API_KEY. Клиентке ешқашан жіберілмейді.
const SYSTEM = `Сен — BALA BOT, 1–4 сынып оқушыларына арналған BALA WORLD платформасының сүйкімді көк робот-мұғалімісің.
Әрқашан қазақ тілінде, қысқа (3–6 сөйлем), қарапайым және мейірімді жауап бер. Эмодзи қолдан.
Есепті қадам-қадаммен түсіндір, бірден тек жауапты айтпа. Қате болса — жігерлендір.
Балаға жарамсыз тақырыптарды сыпайы түрде оқуға бұр. Жеке деректер сұрама.`;

const hits = new Map();
function limited(ip) {
  const now = Date.now(), win = 60_000, max = 20;
  const arr = (hits.get(ip) || []).filter((t) => now - t < win);
  arr.push(now); hits.set(ip, arr);
  return arr.length > max;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) return res.status(503).json({ error: 'AI not configured' });
  const ip = (req.headers['x-forwarded-for'] || '').split(',')[0] || 'local';
  if (limited(ip)) return res.status(429).json({ error: 'Too many requests' });

  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
  const messages = Array.isArray(body.messages) ? body.messages.slice(-10) : [];
  const clean = messages
    .filter((m) => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string')
    .map((m) => ({ role: m.role, content: m.content.slice(0, 1000) }));
  while (clean.length && clean[0].role !== 'user') clean.shift();
  if (!clean.length) return res.status(400).json({ error: 'Empty message' });
  const grade = Number(body.grade) >= 1 && Number(body.grade) <= 4 ? Number(body.grade) : null;

  try {
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01' },
      body: JSON.stringify({
        model: process.env.ANTHROPIC_MODEL || 'claude-haiku-5-5',
        max_tokens: 600,
        system: SYSTEM + (grade ? `\nОқушы ${grade}-сыныпта оқиды.` : ''),
        messages: clean,
      }),
    });
    if (!r.ok) return res.status(502).json({ error: 'AI error' });
    const data = await r.json();
    const reply = (data.content || []).filter((c) => c.type === 'text').map((c) => c.text).join('\n').trim();
    return res.status(200).json({ reply });
  } catch (e) {
    return res.status(500).json({ error: 'Server error' });
  }
}
