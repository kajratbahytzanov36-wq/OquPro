import { CheckCircle2, TrendingUp, PencilLine, Bot } from 'lucide-react';
import type { Feedback } from '../lib/types';
import { Progress } from './ui';

export function FeedbackView({ fb }: { fb: Feedback }) {
  const total = Object.values(fb.scores).reduce((a, b) => a + b, 0);
  const max = Object.keys(fb.scores).length * 5;
  return (
    <div className="card space-y-5 p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-serif text-xl font-semibold">Бағалау нәтижесі</h3>
        <span className="chip"><Bot className="h-3 w-3" /> {fb.source === 'ai' ? 'AI мұғалім бағалауы' : 'Автоматты талдау'}</span>
      </div>
      <div className="flex items-end gap-2">
        <span className="h-display text-4xl gold-text">{total}</span><span className="pb-1 text-ivory/55">/ {max} балл</span>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {Object.entries(fb.scores).map(([k, v]) => (
          <div key={k}>
            <div className="mb-1 flex justify-between text-sm"><span className="capitalize text-ivory/75">{k}</span><span className="font-semibold text-gold">{v}/5</span></div>
            <Progress value={v} max={5} />
          </div>
        ))}
      </div>
      {fb.strengths.length > 0 && (
        <div>
          <p className="mb-2 flex items-center gap-2 font-semibold text-emerald-300"><CheckCircle2 className="h-4 w-4" /> Жетістіктер</p>
          <ul className="list-disc space-y-1 pl-6 text-sm text-ivory/80">{fb.strengths.map((s) => <li key={s}>{s}</li>)}</ul>
        </div>
      )}
      {fb.improvements.length > 0 && (
        <div>
          <p className="mb-2 flex items-center gap-2 font-semibold text-amber-300"><TrendingUp className="h-4 w-4" /> Жетілдіру керек</p>
          <ul className="list-disc space-y-1 pl-6 text-sm text-ivory/80">{fb.improvements.map((s) => <li key={s}>{s}</li>)}</ul>
        </div>
      )}
      {fb.corrections.length > 0 && (
        <div>
          <p className="mb-2 flex items-center gap-2 font-semibold text-rose-300"><PencilLine className="h-4 w-4" /> Түзетулер</p>
          <ul className="list-disc space-y-1 pl-6 text-sm text-ivory/80">{fb.corrections.map((s) => <li key={s}>{s}</li>)}</ul>
        </div>
      )}
      <p className="rounded-xl bg-white/[0.04] p-4 text-sm text-ivory/80">{fb.summary}</p>
    </div>
  );
}
