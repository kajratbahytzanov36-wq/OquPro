import { useState } from 'react';
import { Plus, Trash2, Save, ChevronUp, ChevronDown, Eye } from 'lucide-react';
import type { Question, QuestionType, TestDef } from '../lib/types';
import { questionTypeLabel } from '../lib/grading';
import { Modal } from './ui';
import { TestRunner } from './test/TestRunner';

const blank = (t: QuestionType): Question => {
  switch (t) {
    case 'single': return { type: 'single', q: '', options: ['', '', '', ''], answer: 0 };
    case 'multiple': return { type: 'multiple', q: '', options: ['', '', '', ''], answers: [] };
    case 'match': return { type: 'match', q: 'Сәйкестендіріңіз.', left: ['', '', ''], right: ['', '', ''] };
    case 'fill': return { type: 'fill', q: '… ___ …', answers: [''] };
    case 'truefalse': return { type: 'truefalse', q: '', answer: true };
    case 'text': return { type: 'text', q: '', keywords: [], minWords: 30 };
  }
};

function validate(t: TestDef): string | null {
  if (!t.title.trim()) return 'Тест атауын жазыңыз';
  if (!t.questions.length) return 'Кемінде бір сұрақ қосыңыз';
  for (const [i, q] of t.questions.entries()) {
    const n = i + 1;
    if (!q.q.trim()) return `${n}-сұрақтың мәтіні бос`;
    if ((q.type === 'single' || q.type === 'multiple') && q.options.some((o) => !o.trim())) return `${n}-сұрақ: бос нұсқалар бар`;
    if (q.type === 'multiple' && !q.answers.length) return `${n}-сұрақ: дұрыс жауаптарды белгілеңіз`;
    if (q.type === 'match' && [...q.left, ...q.right].some((o) => !o.trim())) return `${n}-сұрақ: сәйкестендіру жұптары толық емес`;
    if (q.type === 'fill' && (!q.q.includes('___') || !q.answers.filter((a) => a.trim()).length)) return `${n}-сұрақ: мәтінде ___ белгісі және дұрыс жауап болуы керек`;
    if (q.type === 'text' && !q.keywords.length) return `${n}-сұрақ: негізгі ұғымдарды (кілт сөздерді) жазыңыз`;
  }
  return null;
}

export function TestBuilder({ initial, authorId, onSave, onCancel }: { initial?: TestDef; authorId: string; onSave: (t: TestDef) => Promise<void>; onCancel: () => void }) {
  const [t, setT] = useState<TestDef>(initial || { id: '', title: '', description: '', category: 'Мұғалім тесті', grade: 8, questions: [], authorId });
  const [err, setErr] = useState('');
  const [saving, setSaving] = useState(false);
  const [preview, setPreview] = useState(false);
  const setQ = (i: number, q: Question) => setT((x) => ({ ...x, questions: x.questions.map((y, k) => (k === i ? q : y)) }));
  const move = (i: number, d: number) => setT((x) => {
    const qs = [...x.questions]; const j = i + d;
    if (j < 0 || j >= qs.length) return x;
    [qs[i], qs[j]] = [qs[j], qs[i]];
    return { ...x, questions: qs };
  });

  async function save() {
    const e = validate(t);
    if (e) { setErr(e); return; }
    setErr(''); setSaving(true);
    try { await onSave(t); } catch (er) { setErr((er as Error).message); } finally { setSaving(false); }
  }

  return (
    <div className="space-y-4">
      <div className="card grid gap-4 p-5 md:grid-cols-2">
        <div className="md:col-span-2"><label className="label">Тест атауы</label><input className="input" value={t.title} onChange={(e) => setT({ ...t, title: e.target.value })} placeholder="Мысалы: Абай лирикасы – бақылау" /></div>
        <div className="md:col-span-2"><label className="label">Сипаттама</label><input className="input" value={t.description || ''} onChange={(e) => setT({ ...t, description: e.target.value })} /></div>
        <div><label className="label">Сынып</label><select className="input" value={t.grade ?? ''} onChange={(e) => setT({ ...t, grade: Number(e.target.value) })}>{[5, 6, 7, 8, 9, 10, 11].map((g) => <option key={g} value={g}>{g}-сынып</option>)}</select></div>
        <div><label className="label">Уақыт шегі (минут, 0 — шексіз)</label><input type="number" min={0} className="input" value={t.timeLimitSec ? t.timeLimitSec / 60 : 0} onChange={(e) => setT({ ...t, timeLimitSec: Number(e.target.value) > 0 ? Number(e.target.value) * 60 : undefined })} /></div>
      </div>

      {t.questions.map((q, i) => (
        <div key={i} className="card space-y-3 p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="chip">{i + 1} · {questionTypeLabel[q.type]}</span>
            <div className="flex gap-1">
              <button onClick={() => move(i, -1)} className="rounded p-1.5 hover:bg-white/5" aria-label="Жоғары"><ChevronUp className="h-4 w-4" /></button>
              <button onClick={() => move(i, 1)} className="rounded p-1.5 hover:bg-white/5" aria-label="Төмен"><ChevronDown className="h-4 w-4" /></button>
              <button onClick={() => setT({ ...t, questions: t.questions.filter((_, k) => k !== i) })} className="rounded p-1.5 text-rose-300 hover:bg-rose-500/10" aria-label="Жою"><Trash2 className="h-4 w-4" /></button>
            </div>
          </div>
          <textarea rows={2} className="input" placeholder={q.type === 'fill' ? 'Сөйлем, бос орынды ___ деп белгілеңіз' : 'Сұрақ мәтіні'} value={q.q} onChange={(e) => setQ(i, { ...q, q: e.target.value } as Question)} />

          {(q.type === 'single' || q.type === 'multiple') && (
            <div className="space-y-2">
              {q.options.map((o, k) => (
                <div key={k} className="flex items-center gap-2">
                  {q.type === 'single'
                    ? <input type="radio" checked={q.answer === k} onChange={() => setQ(i, { ...q, answer: k })} className="h-4 w-4 accent-[#D6AD62]" title="Дұрыс жауап" />
                    : <input type="checkbox" checked={q.answers.includes(k)} onChange={(e) => setQ(i, { ...q, answers: e.target.checked ? [...q.answers, k] : q.answers.filter((x) => x !== k) })} className="h-4 w-4 accent-[#D6AD62]" />}
                  <input className="input !py-2" value={o} placeholder={`${k + 1}-нұсқа`} onChange={(e) => setQ(i, { ...q, options: q.options.map((x, m) => (m === k ? e.target.value : x)) } as Question)} />
                  {q.options.length > 2 && <button onClick={() => {
                    const options = q.options.filter((_, m) => m !== k);
                    if (q.type === 'single') setQ(i, { ...q, options, answer: q.answer === k ? 0 : q.answer > k ? q.answer - 1 : q.answer });
                    else setQ(i, { ...q, options, answers: q.answers.filter((x) => x !== k).map((x) => (x > k ? x - 1 : x)) });
                  }} className="p-1 text-ivory/40 hover:text-rose-300"><Trash2 className="h-4 w-4" /></button>}
                </div>
              ))}
              {q.options.length < 6 && <button onClick={() => setQ(i, { ...q, options: [...q.options, ''] } as Question)} className="text-sm text-gold">+ нұсқа қосу</button>}
              <p className="text-xs text-ivory/45">{q.type === 'single' ? 'Дұрыс жауапты радио-батырмамен белгілеңіз.' : 'Барлық дұрыс жауапты белгілеңіз.'}</p>
            </div>
          )}

          {q.type === 'truefalse' && (
            <div className="flex gap-2">
              {[true, false].map((v) => <button key={String(v)} onClick={() => setQ(i, { ...q, answer: v })} className={`rounded-lg px-4 py-2 text-sm ${q.answer === v ? 'bg-gold-grad text-navy-900' : 'border border-white/10'}`}>{v ? 'Дұрыс' : 'Бұрыс'}</button>)}
            </div>
          )}

          {q.type === 'fill' && (
            <div><label className="label">Қабылданатын жауаптар (үтірмен)</label><input className="input" value={q.answers.join(', ')} onChange={(e) => setQ(i, { ...q, answers: e.target.value.split(',').map((s) => s.trim()) })} /></div>
          )}

          {q.type === 'match' && (
            <div className="space-y-2">
              {q.left.map((l, k) => (
                <div key={k} className="grid grid-cols-[1fr_1fr_auto] gap-2">
                  <input className="input !py-2" value={l} placeholder="Сол жақ" onChange={(e) => setQ(i, { ...q, left: q.left.map((x, m) => (m === k ? e.target.value : x)) })} />
                  <input className="input !py-2" value={q.right[k]} placeholder="Сәйкес жауап" onChange={(e) => setQ(i, { ...q, right: q.right.map((x, m) => (m === k ? e.target.value : x)) })} />
                  {q.left.length > 2 && <button onClick={() => setQ(i, { ...q, left: q.left.filter((_, m) => m !== k), right: q.right.filter((_, m) => m !== k) })} className="p-1 text-ivory/40 hover:text-rose-300"><Trash2 className="h-4 w-4" /></button>}
                </div>
              ))}
              {q.left.length < 6 && <button onClick={() => setQ(i, { ...q, left: [...q.left, ''], right: [...q.right, ''] })} className="text-sm text-gold">+ жұп қосу</button>}
              <p className="text-xs text-ivory/45">Оқушыға оң жақ бағана араласып көрсетіледі.</p>
            </div>
          )}

          {q.type === 'text' && (
            <div className="grid gap-3 sm:grid-cols-[1fr_160px]">
              <div><label className="label">Негізгі ұғымдар (үтірмен) — автоматты бағалау үшін</label><input className="input" value={q.keywords.join(', ')} onChange={(e) => setQ(i, { ...q, keywords: e.target.value.split(',').map((s) => s.trim()).filter(Boolean) })} /></div>
              <div><label className="label">Ең аз сөз саны</label><input type="number" className="input" value={q.minWords ?? 0} onChange={(e) => setQ(i, { ...q, minWords: Number(e.target.value) || undefined })} /></div>
              <div className="sm:col-span-2"><label className="label">Талдауға арналған мәтін (міндетті емес)</label><textarea rows={3} className="input" value={q.passage || ''} onChange={(e) => setQ(i, { ...q, passage: e.target.value })} /></div>
            </div>
          )}
        </div>
      ))}

      <div className="card p-4">
        <p className="mb-2 text-sm text-ivory/60">Сұрақ қосу:</p>
        <div className="flex flex-wrap gap-2">
          {(Object.keys(questionTypeLabel) as QuestionType[]).map((ty) => (
            <button key={ty} onClick={() => setT({ ...t, questions: [...t.questions, blank(ty)] })} className="btn-ghost !py-2 text-xs"><Plus className="h-3.5 w-3.5 text-gold" /> {questionTypeLabel[ty]}</button>
          ))}
        </div>
      </div>

      {err && <p className="rounded-lg bg-rose-500/10 px-3 py-2 text-sm text-rose-300">{err}</p>}
      <div className="flex flex-wrap justify-end gap-2">
        <button onClick={onCancel} className="btn-ghost">Болдырмау</button>
        <button onClick={() => { const e = validate(t); if (e) setErr(e); else setPreview(true); }} className="btn-ghost"><Eye className="h-4 w-4" /> Алдын ала қарау</button>
        <button onClick={save} disabled={saving} className="btn-gold"><Save className="h-4 w-4" /> Сақтау</button>
      </div>
      <Modal open={preview} onClose={() => setPreview(false)} title="Алдын ала қарау" wide>
        {preview && <TestRunner compact preview test={{ ...t, id: 'preview' }} />}
      </Modal>
    </div>
  );
}
