/**
 * Дауыс модулі: Text-to-Speech + ерін синхрондауы, Speech-to-Text.
 *  TTS: алдымен сервердегі /api/tts (сыртқы провайдер), болмаса браузердің speechSynthesis.
 *  STT: браузердің SpeechRecognition (kk-KZ), болмаса MediaRecorder → /api/stt.
 * `lipSync.value` (0..1) — аватардың ауыз ашылуы, оны 3D сахна әр кадр сайын оқиды.
 */
export const lipSync = { value: 0, speaking: false };
if (import.meta.env.DEV) (window as unknown as { __lipSync: typeof lipSync }).__lipSync = lipSync;

type Listener = (speaking: boolean) => void;
const listeners = new Set<Listener>();
export function onSpeakingChange(fn: Listener) {
  listeners.add(fn);
  return () => { listeners.delete(fn); };
}
function setSpeaking(v: boolean) {
  lipSync.speaking = v;
  if (!v) lipSync.value = 0;
  listeners.forEach((l) => l(v));
}

let serverTts: boolean | null = null;
// Сервердегі TTS бапталғанын алдын ала тексеру
if (import.meta.env.VITE_STATIC) serverTts = false;
else if (typeof window !== 'undefined') {
  fetch('/api/health').then((r) => r.json()).then((h) => { serverTts = Boolean(h.tts); }).catch(() => { serverTts = false; });
}
let audioEl: HTMLAudioElement | null = null;
let audioCtx: AudioContext | null = null;
let rafId = 0;
let procTimer = 0;

const VOWELS = 'аәоөұүыіеэиуюяё';

function pickVoice(): SpeechSynthesisVoice | null {
  const voices = window.speechSynthesis?.getVoices() || [];
  const by = (p: string) => voices.filter((v) => v.lang.toLowerCase().startsWith(p));
  const kk = by('kk');
  if (kk.length) return kk[0];
  const ru = by('ru');
  const male = ru.find((v) => /male|dmitr|pavel|yuri|maxim|муж/i.test(v.name) && !/female/i.test(v.name));
  return male || ru[0] || by('tr')[0] || voices[0] || null;
}

export function stopSpeaking() {
  window.speechSynthesis?.cancel();
  if (audioEl) { audioEl.pause(); audioEl = null; }
  cancelAnimationFrame(rafId);
  clearInterval(procTimer);
  setSpeaking(false);
}

function cleanForSpeech(text: string) {
  return text.replace(/[*_#>`«»"]/g, '').replace(/\n+/g, '. ').replace(/\s+/g, ' ').trim();
}

async function speakViaServer(text: string): Promise<boolean> {
  if (serverTts === false) return false;
  try {
    const res = await fetch('/api/tts', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text }) });
    if (!res.ok) { serverTts = false; return false; }
    serverTts = true;
    const url = URL.createObjectURL(await res.blob());
    audioEl = new Audio(url);
    audioCtx = audioCtx || new AudioContext();
    const src = audioCtx.createMediaElementSource(audioEl);
    const analyser = audioCtx.createAnalyser();
    analyser.fftSize = 512;
    src.connect(analyser);
    analyser.connect(audioCtx.destination);
    const data = new Uint8Array(analyser.fftSize);
    const tick = () => {
      analyser.getByteTimeDomainData(data);
      let sum = 0;
      for (let i = 0; i < data.length; i++) { const v = (data[i] - 128) / 128; sum += v * v; }
      const rms = Math.sqrt(sum / data.length);
      lipSync.value = Math.min(1, rms * 5.5);
      rafId = requestAnimationFrame(tick);
    };
    audioEl.onplay = () => { setSpeaking(true); tick(); };
    audioEl.onended = () => { cancelAnimationFrame(rafId); setSpeaking(false); URL.revokeObjectURL(url); };
    await audioEl.play();
    return true;
  } catch {
    return false;
  }
}

function speakViaBrowser(text: string) {
  const synth = window.speechSynthesis;
  if (!synth) return;
  const u = new SpeechSynthesisUtterance(text);
  const voice = pickVoice();
  if (voice) { u.voice = voice; u.lang = voice.lang; } else u.lang = 'kk-KZ';
  u.rate = 0.92;
  u.pitch = 0.8;
  // Сөз шекарасы бойынша фонемалық (дауысты/дауыссыз) ерін қозғалысы
  let word = '';
  let wordStart = 0;
  u.onboundary = (e) => {
    const rest = text.slice(e.charIndex);
    word = (rest.match(/^[\p{L}-]+/u) || [''])[0].toLowerCase();
    wordStart = performance.now();
  };
  u.onstart = () => {
    setSpeaking(true);
    clearInterval(procTimer);
    procTimer = window.setInterval(() => {
      const t = performance.now() - wordStart;
      const idx = Math.floor(t / 75);
      if (word && idx < word.length) {
        const ch = word[idx];
        const open = VOWELS.includes(ch) ? ('аәоө'.includes(ch) ? 0.95 : 0.7) : 'мбп'.includes(ch) ? 0.02 : 0.28;
        lipSync.value += (open - lipSync.value) * 0.6;
      } else {
        // Шекара оқиғасы болмаса — табиғи ырғақты процедуралық қозғалыс
        const p = performance.now() / 1000;
        const target = word ? 0.05 : 0.35 + 0.35 * Math.abs(Math.sin(p * 9.3) * Math.sin(p * 3.7));
        lipSync.value += (target - lipSync.value) * 0.4;
      }
    }, 40);
  };
  u.onend = u.onerror = () => { clearInterval(procTimer); setSpeaking(false); };
  synth.speak(u);
}

export async function speak(text: string) {
  stopSpeaking();
  const clean = cleanForSpeech(text);
  if (!clean) return;
  if (await speakViaServer(clean)) return;
  speakViaBrowser(clean);
}

export const ttsSupported = () => typeof window !== 'undefined' && ('speechSynthesis' in window);

// ───── Speech-to-Text ─────
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyRec = any;
export function sttSupported() {
  const w = window as AnyRec;
  return Boolean(w.SpeechRecognition || w.webkitSpeechRecognition || (navigator.mediaDevices && window.MediaRecorder));
}

export interface Listening { stop: () => void }

export function listen(onText: (text: string, final: boolean) => void, onEnd: (err?: string) => void): Listening {
  const w = window as AnyRec;
  const Rec = w.SpeechRecognition || w.webkitSpeechRecognition;
  if (Rec) {
    const rec = new Rec();
    rec.lang = 'kk-KZ';
    rec.interimResults = true;
    rec.continuous = false;
    rec.onresult = (e: AnyRec) => {
      let text = '';
      let final = false;
      for (let i = 0; i < e.results.length; i++) {
        text += e.results[i][0].transcript;
        if (e.results[i].isFinal) final = true;
      }
      onText(text, final);
    };
    rec.onerror = (e: AnyRec) => onEnd(e.error === 'not-allowed' ? 'Микрофонға рұқсат берілмеді' : 'Дауысты тану қатесі');
    rec.onend = () => onEnd();
    rec.start();
    return { stop: () => rec.stop() };
  }
  // Резерв: аудионы жазып, серверге жіберу
  let recorder: MediaRecorder | null = null;
  const chunks: Blob[] = [];
  navigator.mediaDevices.getUserMedia({ audio: true }).then((stream) => {
    recorder = new MediaRecorder(stream);
    recorder.ondataavailable = (e) => chunks.push(e.data);
    recorder.onstop = async () => {
      stream.getTracks().forEach((t) => t.stop());
      const form = new FormData();
      form.append('audio', new Blob(chunks, { type: recorder!.mimeType }), 'question.webm');
      try {
        const res = await fetch('/api/stt', { method: 'POST', body: form });
        if (!res.ok) return onEnd('Бұл браузерде дауысты тану қолжетімсіз. Chrome қолданыңыз немесе серверде STT баптаңыз.');
        const data = await res.json();
        onText(data.text || '', true);
        onEnd();
      } catch {
        onEnd('Серверге қосылу қатесі');
      }
    };
    recorder.start();
  }).catch(() => onEnd('Микрофонға рұқсат берілмеді'));
  return { stop: () => recorder?.state === 'recording' && recorder.stop() };
}
