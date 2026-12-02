import { motion } from 'framer-motion';
import { User, Volume2 } from 'lucide-react';
import { PageHeader, Section } from '../components/ui';
import { timeline, family } from '../data/biography';
import { facts } from '../lib/corpus';
import { speak } from '../lib/speech';
import { Link } from 'react-router-dom';
import portrait from '../lib/portrait';

export default function Biography() {
  return (
    <>
      <PageHeader icon={User} title="Абайдың өмірбаяны" subtitle="Ибраһим Құнанбайұлы (1845–1904) — ақын, ойшыл, ағартушы, композитор, аудармашы." crumbs={[{ label: 'Өмірбаяны' }]}>
        <button onClick={() => speak(facts.filter((f) => f.topic === 'өмірбаян').map((f) => f.text).join(' '))} className="btn-gold"><Volume2 className="h-4 w-4" /> Абайдың өзі айтып берсін</button>
      </PageHeader>
      <div className="container-x grid gap-8 py-10 lg:grid-cols-[360px_1fr]">
        <aside className="space-y-4">
          <div className="card overflow-hidden">
            <img src={portrait} alt="Абай Құнанбайұлы" className="aspect-[8/9] w-full object-cover" />
            <div className="p-5">
              <p className="font-serif text-xl font-semibold">Абай Құнанбайұлы</p>
              <dl className="mt-3 space-y-2 text-sm">
                {[['Шын аты', 'Ибраһим'], ['Туған жылы', '1845'], ['Туған жері', 'Шыңғыстау'], ['Қайтыс болуы', '1904, Жидебай'], ['Шығармалары', '45 қара сөз, 170-тен астам өлең, поэмалар, аудармалар, әндер']].map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-3 border-b border-white/5 pb-2"><dt className="text-ivory/50">{k}</dt><dd className="text-right">{v}</dd></div>
                ))}
              </dl>
            </div>
          </div>
          <Link to="/test/abai-omirbayan" className="btn-gold w-full">Өмірбаян бойынша тест</Link>
        </aside>
        <div>
          <h2 className="h-display mb-6 text-2xl">Өмір жолы</h2>
          <ol className="relative space-y-6 border-l border-gold/30 pl-6">
            {timeline.map((e, i) => (
              <motion.li key={e.year} initial={{ opacity: 0, x: -10 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.03 }} className="relative">
                <span className="absolute -left-[31px] top-1 h-3.5 w-3.5 rounded-full border-2 border-gold bg-navy" />
                <p className="font-serif text-lg font-bold text-gold">{e.year}</p>
                <p className="font-semibold">{e.title}</p>
                <p className="mt-1 text-ivory/70">{e.text}</p>
              </motion.li>
            ))}
          </ol>
        </div>
      </div>
      <Section title="Абайдың ортасы">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {family.map((f) => (
            <div key={f.name} className="card p-5">
              <p className="chip">{f.role}</p>
              <p className="mt-3 font-serif text-lg font-semibold">{f.name}</p>
              <p className="mt-1 text-sm text-ivory/65">{f.text}</p>
            </div>
          ))}
        </div>
      </Section>
    </>
  );
}
