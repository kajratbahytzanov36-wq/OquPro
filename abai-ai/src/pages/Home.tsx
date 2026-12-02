import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useState } from 'react';
import {
  MessageCircle, ScrollText, Feather, Languages, ClipboardCheck, Library, LayoutGrid, Presentation, Volume2, ArrowRight,
  Sparkles, Mic, GraduationCap, Quote as QuoteIcon, Send,
} from 'lucide-react';
import { AbaiAvatar } from '../components/abai/AbaiAvatar';
import { OrnamentCorner, OrnamentDivider } from '../components/ui/Ornament';
import { Section } from '../components/ui';
import { speak, stopSpeaking } from '../lib/speech';
import { quotes } from '../lib/corpus';
import { useAuth } from '../context/AuthContext';

const SECTIONS = [
  { to: '/qara-sozder', icon: ScrollText, title: 'Қара сөздер', text: '45 ғақлия сөз: тақырыбы, түсіндірмесі, түпнұсқа үзінділер.' },
  { to: '/olender', icon: Feather, title: 'Өлеңдер әлемі', text: 'Абай лирикасы, көркемдегіш құралдар, талдау сұрақтары.' },
  { to: '/til', icon: Languages, title: 'Қазақ тілі', text: 'Фонетика, лексика, морфология, синтаксис — ереже мен жаттығу.' },
  { to: '/test', icon: ClipboardCheck, title: 'Білім сынағы', text: '6 түрлі тест, уақытпен сынақ, автоматты бағалау.' },
  { to: '/adebiet', icon: Library, title: 'Әдебиет әлемі', text: 'Ауыз әдебиетінен қазіргі әдебиетке дейін.' },
  { to: '/synyp', icon: GraduationCap, title: '5–11 сынып', text: 'Әр сыныпқа арналған жүйелі сабақтар мен тапсырмалар.' },
];

const GREETING = 'Ассалаумағалейкум, қарағым! Мен – Абаймын. Ғылым мен білім, адамгершілік пен еңбек туралы сұрағың болса, қымсынба, сұра.';

export default function Home() {
  const { user } = useAuth();
  const nav = useNavigate();
  const [q, setQ] = useState('');
  const dayQuote = quotes[new Date().getDate() % quotes.length];

  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden">
        <div className="ornament-bg absolute inset-0 opacity-70" />
        <div className="container-x relative grid items-center gap-8 py-8 lg:grid-cols-[1.05fr_1fr] lg:gap-12 lg:py-16">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }} className="order-2 lg:order-1">
            <span className="chip"><Sparkles className="h-3 w-3" /> Қазақ тілі мен әдебиеті · 5–11 сынып</span>
            <h1 className="h-display mt-5 text-4xl leading-[1.1] sm:text-5xl xl:text-6xl">
              <span className="gold-text">ABAI AI</span>
              <span className="mt-2 block text-3xl font-medium text-ivory/90 sm:text-4xl xl:text-[2.75rem]">Абаймен сөйлес, ойлан, ізден, үйрен!</span>
            </h1>
            <p className="mt-5 max-w-xl text-lg text-ivory/70">
              Ұлы ойшылдың сөйлейтін 3D бейнесімен сұхбаттас, қара сөздер мен өлеңдерді зертте, қазақ тілін үйреніп, біліміңді сынап көр.
            </p>

            <form
              onSubmit={(e) => { e.preventDefault(); nav(`/suhbat${q.trim() ? `?q=${encodeURIComponent(q.trim())}` : ''}`); }}
              className="mt-7 flex max-w-xl items-center gap-2 rounded-2xl border border-gold/30 bg-navy-900/70 p-2 shadow-gold"
            >
              <MessageCircle className="ml-2 h-5 w-5 shrink-0 text-gold" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Абайға сұрақ қой: «Толық адам деген кім?»" className="min-w-0 flex-1 bg-transparent px-1 py-2 text-ivory placeholder:text-ivory/40 focus:outline-none" />
              <button className="btn-gold !px-3" aria-label="Жіберу"><Send className="h-4 w-4" /></button>
            </form>

            <div className="mt-5 flex flex-wrap gap-3">
              <Link to="/suhbat" className="btn-gold !px-6 !py-3 text-base"><Mic className="h-5 w-5" /> Абаймен сұхбаттасу</Link>
              <Link to="/synyp" className="btn-ghost !px-5 !py-3 text-base">Сабақтарды бастау <ArrowRight className="h-4 w-4" /></Link>
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.9 }} className="order-1 lg:order-2">
            <div className="relative mx-auto aspect-[8/9] w-full max-w-[520px] overflow-hidden rounded-[28px] border border-gold/30 shadow-gold">
              <AbaiAvatar className="h-full w-full" />
              <OrnamentCorner className="absolute left-2 top-2" />
              <OrnamentCorner className="absolute right-2 top-2 -scale-x-100" />
              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 bg-gradient-to-t from-navy-900 via-navy-900/70 to-transparent p-4 pt-16">
                <div>
                  <p className="font-serif text-lg font-semibold">Абай Құнанбайұлы</p>
                  <p className="text-xs text-ivory/60">1845–1904 · ақын, ойшыл, ағартушы</p>
                </div>
                <button onClick={() => { stopSpeaking(); speak(GREETING); }} className="btn-ghost !bg-navy-900/70 !py-2 text-xs">
                  <Volume2 className="h-4 w-4 text-gold" /> Сәлемдесу
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* КҮН ДӘЙЕКСӨЗІ */}
      <section className="container-x">
        <div className="card relative overflow-hidden p-6 sm:p-8">
          <QuoteIcon className="absolute -right-2 -top-2 h-28 w-28 text-gold/[0.06]" />
          <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-gold">Күн дәйексөзі · түпнұсқа</p>
          <blockquote className="whitespace-pre-line font-serif text-xl italic leading-relaxed text-ivory sm:text-2xl">«{dayQuote.text}»</blockquote>
          <p className="mt-3 text-sm text-ivory/55">— Абай, {dayQuote.source}</p>
        </div>
      </section>

      {/* БӨЛІМДЕР */}
      <Section title="Платформа бөлімдері" subtitle="Оқу, зерттеу, шығармашылық және білімді тексеру — бір жерде">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {SECTIONS.map((s, i) => (
            <motion.div key={s.to} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.05 }}>
              <Link to={s.to} className="card card-hover group flex h-full flex-col p-6">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-gold/30 bg-gold/10 transition group-hover:bg-gold/20">
                  <s.icon className="h-6 w-6 text-gold" />
                </div>
                <h3 className="mt-4 font-serif text-xl font-semibold">{s.title}</h3>
                <p className="mt-1.5 flex-1 text-sm text-ivory/60">{s.text}</p>
                <span className="mt-4 flex items-center gap-1 text-sm font-semibold text-gold">Ашу <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" /></span>
              </Link>
            </motion.div>
          ))}
        </div>
      </Section>

      {/* КАБИНЕТТЕР */}
      <section className="container-x">
        <div className="grid gap-4 md:grid-cols-2">
          <Link to="/kabinet" className="card card-hover group relative overflow-hidden p-7">
            <LayoutGrid className="h-8 w-8 text-gold" />
            <h3 className="mt-4 font-serif text-2xl font-semibold">Оқушы кабинеті</h3>
            <p className="mt-2 text-ivory/60">Сыныбыңды таңда, сабақтарды аш, тапсырма орында, ұпай жинап, жетістіктеріңді бақыла.</p>
            <span className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-gold">{user?.role === 'student' ? 'Кабинетке өту' : 'Бастау'} <ArrowRight className="h-4 w-4" /></span>
          </Link>
          <Link to="/mugalim" className="card card-hover group relative overflow-hidden p-7">
            <Presentation className="h-8 w-8 text-gold" />
            <h3 className="mt-4 font-serif text-2xl font-semibold">Мұғалім кабинеті</h3>
            <p className="mt-2 text-ivory/60">Сынып құр, оқушыларды қос, тапсырма бер, тест құрастыр, үлгерім статистикасын бақылап, есеп жүкте.</p>
            <span className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-gold">{user?.role === 'teacher' ? 'Кабинетке өту' : 'Мұғалім ретінде кіру'} <ArrowRight className="h-4 w-4" /></span>
          </Link>
        </div>
      </section>

      <Section title="Қосымша бөлімдер">
        <div className="flex flex-wrap justify-center gap-2.5">
          {[
            ['/omirbayan', 'Өмірбаяны'], ['/muzey', 'Әдеби мұражай'], ['/sozdik', 'Терминдер сөздігі'], ['/viktorina', 'Викторина'],
            ['/shygarmashylyq', 'Шығармашылық шеберхана'], ['/esse', 'Эссе жазу'], ['/olen-taldau', 'Өлең талдау'], ['/matin', 'Мәтінмен жұмыс'], ['/jetistikter', 'Жетістіктер'],
          ].map(([to, label]) => (
            <Link key={to} to={to} className="btn-ghost">{label}</Link>
          ))}
        </div>
        <OrnamentDivider className="mt-10" />
      </Section>
    </>
  );
}
