import { useState } from 'react';
import { BookOpenText, Volume2 } from 'lucide-react';
import { PageHeader } from '../components/ui';
import { readingTexts } from '../data/texts';
import { TestRunner } from '../components/test/TestRunner';
import { speak } from '../lib/speech';

export default function TextWork() {
  const [id, setId] = useState(readingTexts[0].id);
  const t = readingTexts.find((x) => x.id === id)!;
  return (
    <>
      <PageHeader icon={BookOpenText} title="Мәтінмен жұмыс" subtitle="Оқу сауаттылығы: мәтінді оқы, сөздікпен жұмыс жаса, сұрақтарға жауап бер." crumbs={[{ label: 'Мәтінмен жұмыс' }]} />
      <div className="container-x py-8">
        <div className="mb-6 flex gap-2 overflow-x-auto">
          {readingTexts.map((r) => (
            <button key={r.id} onClick={() => setId(r.id)} className={`shrink-0 rounded-xl px-4 py-2.5 text-left text-sm ${id === r.id ? 'bg-gold-grad text-navy-900' : 'border border-white/10'}`}>
              <span className="block font-semibold">{r.title}</span>
              <span className="text-xs opacity-70">{r.grades[0]}–{r.grades[1]} сынып</span>
            </button>
          ))}
        </div>
        <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
          <div className="space-y-4">
            <article className="card p-6">
              <div className="flex items-center justify-between gap-2">
                <span className="chip">{t.genre}</span>
                <button onClick={() => speak(t.text)} className="btn-ghost !py-1.5 text-xs"><Volume2 className="h-4 w-4 text-gold" /> Тыңдау</button>
              </div>
              <h2 className="h-display mt-3 text-2xl">{t.title}</h2>
              <div className="prose-abai mt-4 font-serif text-[17px]">{t.text.split('\n\n').map((p, i) => <p key={i}>{p}</p>)}</div>
            </article>
            <div className="card p-5">
              <p className="mb-3 font-semibold text-gold">Сөздік</p>
              <dl className="space-y-2 text-sm">{t.vocabulary.map((v) => <div key={v.word}><dt className="inline font-semibold">{v.word}</dt> — <dd className="inline text-ivory/70">{v.meaning}</dd></div>)}</dl>
            </div>
          </div>
          <TestRunner key={t.id} compact test={{ id: `text-${t.id}`, title: `Мәтін: ${t.title}`, category: 'Мәтінмен жұмыс', questions: t.questions }} />
        </div>
      </div>
    </>
  );
}
