/**
 * Дауыс модулі: дыбыссыз ерін анимациясы және Speech-to-Text (микрофон).
 *  Дыбыс (TTS) өшірілген — Абай жауапты мәтінмен береді, 3D бейне ернін қозғайды.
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

let procTimer = 0;

const VOWELS = 'аәоөұүыіеэиуюяё';

export function stopSpeaking() {
  clearInterval(procTimer);
  setSpeaking(false);
}

function cleanForSpeech(text: string) {
  return text.replace(/[*_#>`«»"]/g, '').replace(/\n+/g, '. ').replace(/\s+/g, ' ').trim();
}

export async function speak(text: string) {
  // Дыбыс өшірілген: Абай дыбыссыз «сөйлейді» — тек ерін анимациясы, мәтін ұзындығына қарай
  stopSpeaking();
  const clean = cleanForSpeech(text);
  if (!clean) return;
  const words = clean.split(/\s+/);
  const msPerWord = 260;
  const started = performance.now();
  const total = Math.min(words.length * msPerWord, 14000);
  setSpeaking(true);
  procTimer = window.setInterval(() => {
    const t = performance.now() - started;
    if (t >= total) { clearInterval(procTimer); setSpeaking(false); return; }
    const word = words[Math.floor(t / msPerWord)] || '';
    const ch = word[Math.floor((t % msPerWord) / Math.max(1, msPerWord / Math.max(1, word.length)))] || '';
    const open = VOWELS.includes(ch.toLowerCase()) ? 0.75 : 0.15;
    lipSync.value += (open - lipSync.value) * 0.5;
  }, 40);
}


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
