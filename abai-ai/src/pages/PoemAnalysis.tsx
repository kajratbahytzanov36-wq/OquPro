import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Microscope, Send, Loader2, Wand2 } from 'lucide-react';
import { PageHeader } from '../components/ui';
import { poems } from '../data/poems';
import { quoteById } from '../lib/corpus';
import { analyzePoem } from '../lib/kazakh';
import { terms } from '../data/terms';
import { FeedbackView } from '../components/FeedbackView';
import { useWorkSubmit } from '../hooks/useWorkSubmit';

const FIELDS = [
  { key: 'тақырып', label: 'Тақырыбы', ph: 'Өлең не туралы?' },
  { key: 'идея', label: 'Идеясы (негізгі ойы)', ph: 'Ақын не айтпақ?' },
  { key: 'жанр', label: 'Жанры', ph: 'Табиғат лирикасы, ғақлия...' },
  { key: 'құралдар', label: 'Көркемдегіш құралдар (мысалмен)', ph: 'Кейіптеу: «...»' },
  { key: 'көңіл күй', label: 'Лирикалық көңіл күй', ph: 'Сабырлы, мұңды, жігерлі...' },
  { key: 'пікір', label: 'Өз пікірің', ph: 'Өлең саған қалай әсер етті?' },
];

export default function PoemAnalysis() {
  const [params] = useSearchParams();
  const initial = poems.find((p) => p.id === params.get('poem'))?.id || poems[1].id;
  const [poemId, setPoemId] = useState<string>(initial);
  const poem = poems.find((p) => p.id === poemId);
  const [custom, setCustom] = useState('');
  const text = poemId === 'custom' ? custom : poem!.quoteIds.map((q) => quoteById(q)?.text).join('\n\n');
  const [form, setForm] = useState<Record<string, string>>({});
  const { submit, busy, feedback } = useWorkSubmit('analysis');
  const stanzas = analyzePoem(text);
  const devicesFound = terms.filter((t) => t.category === 'Көркемдегіш құрал').slice(0, 12);

  return (
    <>
      <PageHeader icon={Microscope} title="Өлең талдау" subtitle="Буын санау, ұйқас сызбасын анықтау автоматты жүреді. Талдау кестесін толтырып, AI бағалауын ал." crumbs={[{ label: 'Өлең талдау' }]} />
      <div className="container-x grid gap-6 py-8 lg:grid-cols-2">
        <div className="space-y-4">
          <div className="card p-5">
            <label className="label">Өлеңді таңда</label>
            <select value={poemId} onChange={(e) => setPoemId(e.target.value)} className="input">
              {poems.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
              <option value="custom">✍️ Өз өлеңім / басқа өлең</option>
            </select>
            {poemId === 'custom' && <textarea value={custom} onChange={(e) => setCustom(e.target.value)} rows={8} placeholder="Өлең мәтінін қойыңыз (шумақтарды бос жолмен бөліңіз)" className="input mt-3 font-serif" />}
          </div>
          <div className="card p-5">
            <p className="mb-3 flex items-center gap-2 font-semibold"><Wand2 className="h-5 w-5 text-gold" /> Автоматты талдау</p>
            {stanzas.length === 0 && <p className="text-sm text-ivory/50">Мәтін енгізіңіз.</p>}
            <div className="space-y-4">
              {stanzas.map((st, k) => (
                <div key={k} className="rounded-xl bg-white/[0.03] p-3">
                  <table className="w-full text-sm">
                    <tbody>
                      {st.lines.map((l, j) => (
                        <tr key={j} className="border-b border-white/5 last:border-0">
                          <td className="py-1.5 pr-2 font-serif italic text-ivory/90">{l.text}</td>
                          <td className="w-16 text-right text-xs text-ivory/50">{l.syllables} буын</td>
                          <td className="w-8 text-right font-bold text-gold">{st.scheme[j]}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <p className="mt-2 text-xs text-gold-light">{k + 1}-шумақ: {st.schemeName}</p>
                </div>
              ))}
            </div>
            <p className="mt-3 text-[11px] text-ivory/40">Буын саны дауысты дыбыстар бойынша, ұйқас сөз соңындағы дыбыстардың үндесуі бойынша есептеледі.</p>
          </div>
          <div className="card p-5">
            <p className="mb-2 text-sm font-semibold text-gold">Көркемдегіш құралдар анықтамасы</p>
            <div className="grid gap-2 sm:grid-cols-2">
              {devicesFound.map((t) => <details key={t.term} className="rounded-lg bg-white/[0.03] px-3 py-2 text-sm"><summary className="cursor-pointer font-medium">{t.term}</summary><p className="mt-1 text-ivory/65">{t.definition}</p></details>)}
            </div>
          </div>
        </div>
        <div className="space-y-4">
          <div className="card space-y-4 p-5">
            <p className="font-serif text-lg font-semibold">Талдау кестесі</p>
            {FIELDS.map((f) => (
              <div key={f.key}>
                <label className="label">{f.label}</label>
                <textarea rows={2} value={form[f.key] || ''} onChange={(e) => setForm({ ...form, [f.key]: e.target.value })} placeholder={f.ph} className="input resize-y" />
              </div>
            ))}
            <button disabled={busy} onClick={() => {
              const body = `Өлең: ${poemId === 'custom' ? 'оқушы таңдаған өлең' : poem?.title}\nӨлшем/ұйқас: ${stanzas.map((s) => s.schemeName).join('; ')}\n\n` + FIELDS.map((f) => `${f.label}: ${form[f.key] || '—'}`).join('\n');
              submit(`Талдау: ${poemId === 'custom' ? 'өз өлеңім' : poem?.title}`, body, `Өлең мәтіні:\n${text}`, 'analyses');
            }} className="btn-gold w-full">
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />} Талдауды тексерту
            </button>
          </div>
          {feedback && <FeedbackView fb={feedback} />}
        </div>
      </div>
    </>
  );
}
