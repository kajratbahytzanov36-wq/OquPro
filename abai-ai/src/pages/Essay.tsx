import { useEffect, useState } from 'react';
import { FileText, Send, Loader2, ListChecks, Save } from 'lucide-react';
import { PageHeader } from '../components/ui';
import { essayTopics } from '../data/creative';
import { FeedbackView } from '../components/FeedbackView';
import { useWorkSubmit } from '../hooks/useWorkSubmit';
import { useAuth } from '../context/AuthContext';
import { local } from '../lib/storage';

const DRAFT = 'abai:essay-draft';

export default function Essay() {
  const { grade } = useAuth();
  const topics = essayTopics.filter((t) => grade >= t.grade[0] && grade <= t.grade[1]);
  const [title, setTitle] = useState(() => local.getItem(`${DRAFT}:title`) || topics[0]?.title || essayTopics[0].title);
  const [text, setText] = useState(() => local.getItem(DRAFT) || '');
  const { submit, busy, feedback } = useWorkSubmit('essay');

  useEffect(() => {
    const t = setTimeout(() => { local.setItem(DRAFT, text); local.setItem(`${DRAFT}:title`, title); }, 400);
    return () => clearTimeout(t);
  }, [text, title]);

  const words = text.split(/\s+/).filter(Boolean).length;
  const paragraphs = text.split(/\n\s*\n/).filter((p) => p.trim()).length;
  const checklist = [
    { ok: paragraphs >= 3, label: 'Кіріспе, негізгі бөлім, қорытынды (кемінде 3 абзац)' },
    { ok: words >= (grade <= 7 ? 120 : grade <= 9 ? 200 : 250), label: `Көлемі: кемінде ${grade <= 7 ? 120 : grade <= 9 ? 200 : 250} сөз` },
    { ok: /(себебі|өйткені|мысалы|дәлел)/i.test(text), label: 'Дәлел мен мысал келтірілген' },
    { ok: /(абай|қара сөз|өлең)/i.test(text), label: 'Әдеби шығармаға сілтеме бар' },
    { ok: /(қорыта|демек|сонымен|түйін)/i.test(text), label: 'Қорытынды түйін жасалған' },
  ];

  return (
    <>
      <PageHeader icon={FileText} title="Эссе жазу" subtitle="Тақырып таңда, құрылымды сақтап жаз, AI мұғалімнен 5 критерий бойынша баға мен кеңес ал." crumbs={[{ label: 'Эссе' }]} />
      <div className="container-x grid gap-6 py-8 lg:grid-cols-[1fr_320px]">
        <div className="space-y-5">
          <div className="card p-5">
            <label className="label">Тақырып</label>
            <input value={title} onChange={(e) => setTitle(e.target.value)} className="input font-serif text-lg" />
            <div className="mt-3 flex flex-wrap gap-1.5">
              {(topics.length ? topics : essayTopics).map((t) => <button key={t.title} onClick={() => setTitle(t.title)} className="rounded-full border border-white/10 px-3 py-1 text-xs text-ivory/70 hover:border-gold/50">{t.title}</button>)}
            </div>
          </div>
          <div className="card p-5">
            <textarea value={text} onChange={(e) => setText(e.target.value)} rows={18} placeholder={'Кіріспе: мәселені және өз тезисіңді жаз...\n\nНегізгі бөлім: дәлелдер мен мысалдар...\n\nҚорытынды: ...'} className="input resize-y font-serif text-[17px] leading-relaxed" />
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
              <span className="flex items-center gap-1 text-xs text-ivory/45"><Save className="h-3.5 w-3.5" /> Жоба автоматты сақталады · {words} сөз · {paragraphs} абзац</span>
              <button disabled={busy} onClick={() => submit(title, text, title, 'essays')} className="btn-gold">
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />} AI бағалау
              </button>
            </div>
          </div>
          {feedback && <FeedbackView fb={feedback} />}
        </div>
        <aside className="space-y-4">
          <div className="card p-5">
            <p className="mb-3 flex items-center gap-2 font-semibold"><ListChecks className="h-5 w-5 text-gold" /> Құрылым тексерісі</p>
            <ul className="space-y-2">
              {checklist.map((c) => (
                <li key={c.label} className={`flex gap-2 text-sm ${c.ok ? 'text-emerald-300' : 'text-ivory/55'}`}><span>{c.ok ? '✓' : '○'}</span>{c.label}</li>
              ))}
            </ul>
          </div>
          <div className="card p-5 text-sm text-ivory/70">
            <p className="mb-2 font-semibold text-gold">Эссе құрылымы</p>
            <ol className="list-decimal space-y-1 pl-5">
              <li>Кіріспе – мәселе және тезис</li>
              <li>Негізгі бөлім – 2–3 дәлел, мысал</li>
              <li>Қарсы пікір және оған жауап</li>
              <li>Қорытынды – түйін</li>
            </ol>
            <p className="mt-3 text-xs text-ivory/50">Абайдың сөзін келтірсеңіз, «Қара сөздер» және «Өлеңдер» бөліміндегі түпнұсқа мәтінді қолданыңыз.</p>
          </div>
        </aside>
      </div>
    </>
  );
}
