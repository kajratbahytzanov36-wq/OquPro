import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Mic, MicOff, Send, Volume2, VolumeX, Trash2, Box, BookMarked, Bot, Info, Square, Upload } from 'lucide-react';
import { AbaiAvatar } from '../components/abai/AbaiAvatar';
import { avatarState, setModelFile, subscribeAvatar } from '../components/abai/avatarStore';
import { askAbai, health, type ChatMessage } from '../lib/api';
import { listen, speak, stopSpeaking, sttSupported, onSpeakingChange, type Listening } from '../lib/speech';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { GradePicker, Modal } from '../components/ui';
import type { Quote } from '../lib/types';
import portrait from '../lib/portrait';
import { session } from '../lib/storage';

interface Msg { role: 'user' | 'assistant'; content: string; quotes?: Quote[]; follow?: string; source?: string }

const TOPICS = [
  'Өмірбаяның туралы айтып берші', 'Қара сөздерің не туралы?', 'Ғылым мен білім неге керек?', 'Адамгершілік деген не?',
  'Еңбек туралы не айтасыз?', 'Бала тәрбиесі туралы кеңес беріңізші', 'Нағыз дос қандай болады?', 'Мінезді қалай түзеуге болады?',
  '«Толық адам» деген кім?', 'Өлең жазуға қалай үйренемін?', 'Қазақ әдебиетіндегі орныңыз қандай?',
];

const STORE_KEY = 'abai:chat';

export default function Chat() {
  const { grade, setGuestGrade, user, updateProfile, award } = useAuth();
  const toast = useToast();
  const [params] = useSearchParams();
  const [msgs, setMsgs] = useState<Msg[]>(() => {
    try { return JSON.parse(session.getItem(STORE_KEY) || '[]'); } catch { return []; }
  });
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [listening, setListening] = useState(false);
  const [voiceOn, setVoiceOn] = useState(true);
  const [speaking, setSpeaking] = useState(false);
  const [status, setStatus] = useState<{ ai: boolean; ok: boolean } | null>(null);
  const [modelOpen, setModelOpen] = useState(false);
  const [modelName, setModelName] = useState(avatarState.modelName);
  const rec = useRef<Listening | null>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const autoSent = useRef(false);

  useEffect(() => { health().then(setStatus); }, []);
  useEffect(() => onSpeakingChange(setSpeaking), []);
  useEffect(() => subscribeAvatar(() => setModelName(avatarState.modelName)), []);
  useEffect(() => { session.setItem(STORE_KEY, JSON.stringify(msgs.slice(-40))); endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }); }, [msgs, busy]);
  useEffect(() => () => { stopSpeaking(); rec.current?.stop(); }, []);

  const changeGrade = (g: number) => (user ? updateProfile({ grade: g }) : setGuestGrade(g));

  async function send(text: string) {
    const content = text.trim();
    if (!content || busy) return;
    stopSpeaking();
    const next: Msg[] = [...msgs, { role: 'user', content }];
    setMsgs(next);
    setInput('');
    setBusy(true);
    const history: ChatMessage[] = next.map((m) => ({ role: m.role, content: m.content }));
    const reply = await askAbai(history, grade);
    setMsgs((m) => [...m, { role: 'assistant', content: reply.answer, quotes: reply.quotes, follow: reply.follow_up, source: reply.source }]);
    setBusy(false);
    if (voiceOn) speak(reply.answer);
    award(2, (s) => { s.chats += 1; });
  }

  useEffect(() => {
    const q = params.get('q');
    if (q && !autoSent.current) { autoSent.current = true; send(q); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function toggleMic() {
    if (listening) { rec.current?.stop(); return; }
    if (!sttSupported()) { toast({ kind: 'error', title: 'Дауысты тану қолжетімсіз', text: 'Chrome немесе Edge браузерін қолданыңыз.' }); return; }
    stopSpeaking();
    setListening(true);
    let finalText = '';
    rec.current = listen(
      (text, final) => { setInput(text); if (final) finalText = text; },
      (err) => {
        setListening(false);
        if (err) toast({ kind: 'error', title: err });
        else if (finalText.trim()) send(finalText);
      },
    );
  }

  return (
    <div className="container-x grid gap-4 py-4 lg:h-[calc(100vh-4rem)] lg:grid-cols-[minmax(320px,0.9fr)_1.4fr] lg:gap-6 lg:py-6">
      {/* АВАТАР */}
      <aside className="flex flex-col gap-3 lg:min-h-0">
        <div className="relative h-[38vh] min-h-[260px] overflow-hidden rounded-3xl border border-gold/30 shadow-gold lg:h-auto lg:flex-1">
          <AbaiAvatar listening={listening} className="h-full w-full" />
          <div className="absolute left-3 top-3 flex items-center gap-2">
            <span className={`chip ${status?.ai ? '' : '!border-white/15 !bg-white/5 !text-ivory/70'}`}>
              <Bot className="h-3 w-3" /> {status === null ? 'Тексерілуде…' : status.ai ? 'AI режимі' : 'Офлайн білім қоры'}
            </span>
          </div>
          <button onClick={() => setModelOpen(true)} className="absolute right-3 top-3 rounded-lg border border-white/10 bg-navy-900/70 p-2 text-ivory/80 backdrop-blur hover:text-gold" title="3D модель">
            <Box className="h-4 w-4" />
          </button>
        </div>
        <div className="card flex flex-wrap items-center justify-between gap-3 p-3">
          <div>
            <p className="mb-1.5 text-xs text-ivory/55">Сыныбың (жауап деңгейі):</p>
            <GradePicker value={grade} onChange={changeGrade} />
          </div>
          <div className="flex gap-2">
            <button onClick={() => { setVoiceOn(!voiceOn); if (voiceOn) stopSpeaking(); }} className="btn-ghost !px-3" title="Дауыспен жауап">
              {voiceOn ? <Volume2 className="h-4 w-4 text-gold" /> : <VolumeX className="h-4 w-4" />}
            </button>
            {speaking && <button onClick={stopSpeaking} className="btn-ghost !px-3" title="Тоқтату"><Square className="h-4 w-4" /></button>}
            <button onClick={() => { setMsgs([]); stopSpeaking(); }} className="btn-ghost !px-3" title="Тазалау"><Trash2 className="h-4 w-4" /></button>
          </div>
        </div>
      </aside>

      {/* СҰХБАТ */}
      <section className="card flex min-h-[60vh] flex-col overflow-hidden lg:min-h-0">
        <div className="flex items-center justify-between border-b border-white/5 px-4 py-3 sm:px-5">
          <div>
            <h1 className="font-serif text-lg font-semibold">Абаймен сұхбат</h1>
            <p className="text-xs text-ivory/50">Микрофонды басып сөйле немесе жаз · {grade}-сынып деңгейі</p>
          </div>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto px-4 py-5 sm:px-5">
          {msgs.length === 0 && (
            <div className="py-4 text-center">
              <p className="font-serif text-xl">Сәлем, қарағым! Не туралы сөйлесеміз?</p>
              <p className="mt-1 text-sm text-ivory/55">Төмендегі тақырыптардың бірін таңда немесе өз сұрағыңды қой.</p>
              <div className="mt-5 flex flex-wrap justify-center gap-2">
                {TOPICS.map((t) => (
                  <button key={t} onClick={() => send(t)} className="rounded-full border border-gold/25 bg-gold/[0.06] px-3.5 py-1.5 text-sm text-ivory/85 transition hover:border-gold/60 hover:bg-gold/15">{t}</button>
                ))}
              </div>
            </div>
          )}
          <AnimatePresence initial={false}>
            {msgs.map((m, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                {m.role === 'user' ? (
                  <div className="max-w-[85%] rounded-2xl rounded-br-md bg-gold-grad px-4 py-2.5 text-navy-900">{m.content}</div>
                ) : (
                  <div className="flex max-w-[95%] gap-2.5 sm:max-w-[88%]">
                    <img src={portrait} alt="" className="mt-1 h-9 w-9 shrink-0 rounded-full border border-gold/40 object-cover object-[50%_20%]" />
                    <div className="space-y-3">
                      <div className="rounded-2xl rounded-tl-md border border-white/10 bg-navy-600/50 px-4 py-3">
                        <div className="mb-1.5 flex items-center gap-2 text-[11px] uppercase tracking-wider text-ivory/45">
                          <Info className="h-3 w-3" /> {m.source === 'ai' ? 'AI түсіндірмесі' : 'Түсіндірме (білім қоры)'}
                        </div>
                        <p className="whitespace-pre-line leading-relaxed text-ivory/90">{m.content}</p>
                        <button onClick={() => speak(m.content)} className="mt-2 inline-flex items-center gap-1 text-xs text-gold hover:underline"><Volume2 className="h-3.5 w-3.5" /> Тыңдау</button>
                      </div>
                      {m.quotes?.map((q) => (
                        <div key={q.id} className="quote-box text-[15px]">
                          <p className="mb-1 flex items-center gap-1.5 font-sans text-[11px] font-semibold not-italic uppercase tracking-wider text-gold"><BookMarked className="h-3 w-3" /> Түпнұсқа дәйексөз</p>
                          «{q.text}»
                          <p className="mt-1.5 font-sans text-xs not-italic text-ivory/55">— {q.source}</p>
                        </div>
                      ))}
                      {m.follow && (
                        <button onClick={() => setInput(m.follow!)} className="rounded-xl border border-dashed border-gold/30 px-3 py-2 text-left text-sm text-gold-light hover:bg-gold/5">💭 {m.follow}</button>
                      )}
                    </div>
                  </div>
                )}
              </motion.div>
            ))}
          </AnimatePresence>
          {busy && (
            <div className="flex items-center gap-2 text-sm text-ivory/60">
              <span className="flex gap-1">{[0, 1, 2].map((i) => <span key={i} className="h-2 w-2 animate-bounce rounded-full bg-gold" style={{ animationDelay: `${i * 150}ms` }} />)}</span>
              Абай ойланып отыр…
            </div>
          )}
          <div ref={endRef} />
        </div>

        <form onSubmit={(e) => { e.preventDefault(); send(input); }} className="border-t border-white/5 p-3 sm:p-4">
          <div className="flex items-end gap-2">
            <button type="button" onClick={toggleMic}
              className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl transition ${listening ? 'animate-pulse bg-rose-500 text-white' : 'bg-gold-grad text-navy-900 hover:brightness-110'}`}
              aria-label={listening ? 'Тоқтату' : 'Микрофон'}>
              {listening ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
            </button>
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(input); } }}
              rows={1}
              placeholder={listening ? 'Тыңдап тұрмын…' : 'Абайға сұрағыңды жаз…'}
              className="input max-h-32 min-h-[48px] flex-1 resize-none"
            />
            <button disabled={busy || !input.trim()} className="btn-gold h-12 w-12 !p-0" aria-label="Жіберу"><Send className="h-5 w-5" /></button>
          </div>
          <p className="mt-2 text-center text-[11px] text-ivory/40">Тырнақшадағы алтын жиекті мәтін — Абайдың тексерілген түпнұсқа сөзі; қалғаны — AI түсіндірмесі.</p>
        </form>
      </section>

      <Modal open={modelOpen} onClose={() => setModelOpen(false)} title="3D Абай моделі">
        <p className="text-sm text-ivory/70">
          Қазір: <b className="text-gold">{modelName || 'Фото-портрет негізіндегі 3D бас (placeholder)'}</b>
        </p>
        <p className="mt-3 text-sm text-ivory/60">
          GLB/GLTF моделін жүктеңіз. Ерін синхроны үшін модельде <code className="text-gold">jawOpen</code>, <code className="text-gold">mouthOpen</code> немесе <code className="text-gold">viseme_aa</code>,
          көз үшін <code className="text-gold">eyeBlinkLeft/Right</code> морф-таргеттері болуы керек (ARKit / Ready Player Me стандарты). Тұрақты қосу үшін файлды <code>public/models/abai.glb</code> ретінде сақтаңыз.
        </p>
        <label className="btn-gold mt-4 w-full cursor-pointer">
          <Upload className="h-4 w-4" /> GLB файлын таңдау
          <input type="file" accept=".glb,.gltf,model/gltf-binary" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) { setModelFile(f); setModelOpen(false); toast({ kind: 'success', title: '3D модель жүктелді' }); } }} />
        </label>
        {modelName && <button onClick={() => setModelFile(null)} className="btn-ghost mt-2 w-full">Портретке қайту</button>}
      </Modal>
    </div>
  );
}
