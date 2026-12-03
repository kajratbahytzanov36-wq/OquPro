import { useMemo } from 'react';
import { Check, X, CircleDot } from 'lucide-react';
import type { Answer, Question } from '../../lib/types';
import { questionTypeLabel, type QuestionGrade } from '../../lib/grading';
import { shuffle } from '../../lib/util';

interface Props {
  q: Question;
  index: number;
  value: Answer;
  onChange: (v: Answer) => void;
  disabled?: boolean;
  result?: QuestionGrade;
}

function correctAnswerText(q: Question): string {
  switch (q.type) {
    case 'single': return q.options[q.answer];
    case 'multiple': return q.answers.map((i) => q.options[i]).join(', ');
    case 'truefalse': return q.answer ? 'Дұрыс' : 'Бұрыс';
    case 'fill': return q.answers[0];
    case 'match': return q.left.map((l, i) => `${l} → ${q.right[i]}`).join('; ');
    case 'text': return `Жауапта болуы тиіс ұғымдар: ${q.keywords.join(', ')}`;
  }
}

export function QuestionView({ q, index, value, onChange, disabled, result }: Props) {
  const rightOrder = useMemo(() => (q.type === 'match' ? shuffle(q.right.map((_, i) => i)) : []), [q]);
  const optBase = 'flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left transition';
  const optState = (selected: boolean, correct?: boolean) => {
    if (result && correct) return 'border-emerald-400/60 bg-emerald-400/10';
    if (result && selected && !correct) return 'border-rose-400/60 bg-rose-400/10';
    return selected ? 'border-gold bg-gold/10' : 'border-white/10 hover:border-gold/40 bg-white/[0.02]';
  };

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <span className="chip">{index + 1}-сұрақ</span>
        <span className="text-xs text-ivory/45">{questionTypeLabel[q.type]}</span>
      </div>
      {q.type === 'text' && q.passage && <p className="mb-3 rounded-xl bg-white/[0.04] p-4 font-serif italic text-ivory/85">{q.passage}</p>}
      <p className="mb-4 text-lg font-medium leading-snug">{q.type === 'fill' ? q.q.split('___').map((part, i, arr) => (
        <span key={i}>{part}{i < arr.length - 1 && <span className="mx-1 inline-block min-w-16 border-b-2 border-gold/60 text-center text-gold">{String(value ?? '') || '…'}</span>}</span>
      )) : q.q}</p>

      {q.type === 'single' && (
        <div className="grid gap-2">
          {q.options.map((o, i) => (
            <button key={i} disabled={disabled} onClick={() => onChange(i)} className={`${optBase} ${optState(value === i, i === q.answer)}`}>
              <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs ${value === i ? 'border-gold bg-gold text-navy-900' : 'border-white/25'}`}>{String.fromCharCode(1040 + i)}</span>
              {o}
            </button>
          ))}
        </div>
      )}

      {q.type === 'multiple' && (
        <div className="grid gap-2">
          <p className="-mt-2 mb-1 text-xs text-ivory/50">Бірнеше жауапты белгілеуге болады</p>
          {q.options.map((o, i) => {
            const sel = Array.isArray(value) && (value as number[]).includes(i);
            return (
              <button key={i} disabled={disabled} onClick={() => {
                const arr = Array.isArray(value) ? [...(value as number[])] : [];
                onChange(sel ? arr.filter((x) => x !== i) : [...arr, i]);
              }} className={`${optBase} ${optState(sel, q.answers.includes(i))}`}>
                <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border ${sel ? 'border-gold bg-gold text-navy-900' : 'border-white/25'}`}>{sel && <Check className="h-3.5 w-3.5" />}</span>
                {o}
              </button>
            );
          })}
        </div>
      )}

      {q.type === 'truefalse' && (
        <div className="grid grid-cols-2 gap-3">
          {[true, false].map((v) => (
            <button key={String(v)} disabled={disabled} onClick={() => onChange(v)} className={`${optBase} justify-center ${optState(value === v, v === q.answer)}`}>
              {v ? <Check className="h-5 w-5 text-emerald-400" /> : <X className="h-5 w-5 text-rose-400" />} {v ? 'Дұрыс' : 'Бұрыс'}
            </button>
          ))}
        </div>
      )}

      {q.type === 'fill' && (
        <input disabled={disabled} value={String(value ?? '')} onChange={(e) => onChange(e.target.value)} placeholder="Жауабыңды жаз…" className="input max-w-md" />
      )}

      {q.type === 'match' && (
        <div className="grid gap-2">
          {q.left.map((l, i) => {
            const sel = Array.isArray(value) ? (value as number[])[i] : undefined;
            const ok = result ? sel === i : undefined;
            return (
              <div key={i} className={`grid items-center gap-2 rounded-xl border p-2.5 sm:grid-cols-[1fr_auto_1fr] ${ok === true ? 'border-emerald-400/50' : ok === false ? 'border-rose-400/50' : 'border-white/10'}`}>
                <span className="px-1.5 font-medium">{l}</span>
                <CircleDot className="hidden h-4 w-4 text-gold sm:block" />
                <select disabled={disabled} value={sel ?? ''} onChange={(e) => {
                  const arr = Array.isArray(value) ? [...(value as number[])] : new Array(q.left.length).fill(-1);
                  arr[i] = Number(e.target.value);
                  onChange(arr);
                }} className="input !py-2">
                  <option value="" disabled>Таңдаңыз…</option>
                  {rightOrder.map((ri) => <option key={ri} value={ri}>{q.right[ri]}</option>)}
                </select>
              </div>
            );
          })}
        </div>
      )}

      {q.type === 'text' && (
        <div>
          <textarea disabled={disabled} value={String(value ?? '')} onChange={(e) => onChange(e.target.value)} rows={5} placeholder="Өз ойыңды толық жаз…" className="input resize-y" />
          <p className="mt-1 text-right text-xs text-ivory/45">
            Сөз саны: {String(value ?? '').split(/\s+/).filter(Boolean).length}{q.minWords ? ` / кемінде ${q.minWords}` : ''}
          </p>
        </div>
      )}

      {result && (
        <div className={`mt-3 rounded-xl border p-3 text-sm ${result.correct ? 'border-emerald-400/30 bg-emerald-400/5 text-emerald-200' : 'border-amber-400/30 bg-amber-400/5 text-amber-100'}`}>
          <p className="font-semibold">{result.correct ? 'Дұрыс! ' : `Ұпай: ${Math.round(result.score * 100)}%. `}{!result.correct && <span className="font-normal">Дұрыс жауап: {correctAnswerText(q)}</span>}</p>
          {result.detail && <p className="mt-1 text-ivory/65">{result.detail}</p>}
          {q.explain && <p className="mt-1 text-ivory/65">{q.explain}</p>}
        </div>
      )}
    </div>
  );
}
