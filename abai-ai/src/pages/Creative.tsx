import { useState } from 'react';
import { PenTool, Lightbulb, Send, Loader2 } from 'lucide-react';
import { PageHeader } from '../components/ui';
import { creativeTasks } from '../data/creative';
import { FeedbackView } from '../components/FeedbackView';
import { useWorkSubmit } from '../hooks/useWorkSubmit';
import { useAuth } from '../context/AuthContext';
import { analyzePoem } from '../lib/kazakh';

export default function Creative() {
  const { grade } = useAuth();
  const sorted = [...creativeTasks].sort((a, b) => Number(!(grade >= a.grades[0] && grade <= a.grades[1])) - Number(!(grade >= b.grades[0] && grade <= b.grades[1])));
  const [taskId, setTaskId] = useState(sorted[0].id);
  const task = creativeTasks.find((t) => t.id === taskId)!;
  const [text, setText] = useState(task.template || '');
  const { submit, busy, feedback, setFeedback } = useWorkSubmit('creative');
  const isPoem = ['өлең', 'акростих', 'синквейн'].includes(task.type);
  const lines = isPoem ? analyzePoem(text) : [];

  return (
    <>
      <PageHeader icon={PenTool} title="Шығармашылық шеберхана" subtitle="Өлең, акростих, синквейн, хат, диалог, әңгіме жаз — AI мұғалім бағалап, кеңес береді." crumbs={[{ label: 'Шеберхана' }]} />
      <div className="container-x grid gap-6 py-8 lg:grid-cols-[300px_1fr]">
        <aside className="space-y-2">
          {sorted.map((t) => (
            <button key={t.id} onClick={() => { setTaskId(t.id); setText(t.template || ''); setFeedback(null); }}
              className={`w-full rounded-xl border p-3.5 text-left transition ${t.id === taskId ? 'border-gold bg-gold/10' : 'border-white/10 hover:border-gold/40'}`}>
              <p className="font-semibold">{t.title}</p>
              <p className="text-xs text-ivory/50">{t.type} · {t.grades[0]}–{t.grades[1]} сынып</p>
            </button>
          ))}
        </aside>
        <div className="space-y-5">
          <div className="card p-6">
            <span className="chip">{task.type}</span>
            <h2 className="h-display mt-3 text-2xl">{task.title}</h2>
            <p className="mt-2 text-ivory/80">{task.prompt}</p>
            <div className="mt-4 rounded-xl bg-gold/5 p-4">
              <p className="mb-2 flex items-center gap-2 text-sm font-semibold text-gold"><Lightbulb className="h-4 w-4" /> Кеңестер</p>
              <ul className="list-disc space-y-1 pl-5 text-sm text-ivory/70">{task.hints.map((h) => <li key={h}>{h}</li>)}</ul>
            </div>
          </div>
          <div className="card p-5">
            <textarea value={text} onChange={(e) => setText(e.target.value)} rows={12} className="input resize-y font-serif text-lg leading-relaxed" placeholder="Шығармаңды осында жаз…" />
            {isPoem && lines.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-3 text-xs text-ivory/60">
                {lines.map((st, k) => (
                  <span key={k} className="rounded-lg bg-white/5 px-2.5 py-1">{k + 1}-шумақ: буын {st.lines.map((l) => l.syllables).join('-')} · {st.schemeName}</span>
                ))}
              </div>
            )}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs text-ivory/45">Сөз саны: {text.split(/\s+/).filter(Boolean).length}</span>
              <button disabled={busy} onClick={() => submit(task.title, text, task.prompt, 'creative')} className="btn-gold">
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />} Бағалауға жіберу
              </button>
            </div>
          </div>
          {feedback && <FeedbackView fb={feedback} />}
        </div>
      </div>
    </>
  );
}
