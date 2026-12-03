"use client";
import dynamic from "next/dynamic";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Bot, Box, FlaskConical, ListChecks, Sparkles, Star } from "lucide-react";
import { useStore } from "@/lib/store";
import { Logo } from "@/components/logo";
import { RobotMascot } from "@/components/art";
import { ModuleCard } from "@/components/module-card";
import { MODULES } from "@/lib/modules";
import { With3D } from "@/components/three/webgl";
import { DnaFigure } from "@/components/figures";
import { TOPICS } from "@/data/curriculum";
import { LABS } from "@/data/labs";
import { QUESTS } from "@/data/quests";

const DnaHelix3D = dynamic(() => import("@/components/three/dna-helix"), { ssr: false });

const FEATURES = [
  { icon: Box, label: "3D модельдер" },
  { icon: FlaskConical, label: "Виртуалды зертхана" },
  { icon: Bot, label: "AI мұғалім" },
  { icon: ListChecks, label: "Интерактивті тесттер" },
  { icon: Star, label: "BIO POINTS" },
];

export default function Landing() {
  const { user, ready } = useStore();
  const startHref = ready && user ? "/dashboard" : "/login";
  return (
    <div className="min-h-screen overflow-x-hidden">
      <header className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-5 sm:px-6">
        <Logo />
        <nav className="hidden items-center gap-6 text-sm text-ink-2 md:flex">
          <a href="#modules" className="hover:text-ink">Бөлімдер</a>
          <a href="#about" className="hover:text-ink">Платформа туралы</a>
          <Link href="/bio-class" className="hover:text-ink">BIO CLASS</Link>
        </nav>
        <div className="flex items-center gap-2">
          {ready && user ? (
            <Link href="/dashboard" className="rounded-xl bg-gradient-to-r from-brand to-cyan px-4 py-2 text-sm font-semibold text-bg">Кабинетке өту</Link>
          ) : (
            <>
              <Link href="/login" className="rounded-xl px-4 py-2 text-sm text-ink-2 hover:bg-white/5 hover:text-ink">Кіру</Link>
              <Link href="/register" className="rounded-xl bg-gradient-to-r from-brand to-cyan px-4 py-2 text-sm font-semibold text-bg">Тіркелу</Link>
            </>
          )}
        </div>
      </header>

      <section className="relative mx-auto grid max-w-7xl gap-8 px-4 pb-10 pt-6 sm:px-6 lg:grid-cols-[1.15fr_1fr] lg:pt-12">
        <div className="relative z-10">
          <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mb-4 inline-flex items-center gap-2 rounded-full border border-brand/30 bg-brand/10 px-3 py-1 text-xs font-medium text-brand">
            <Sparkles className="h-3.5 w-3.5" /> Инновациялық білім платформасы · 7–11 сынып
          </motion.p>
          <motion.h1 initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="font-display text-4xl font-bold leading-[1.1] tracking-tight text-ink sm:text-5xl lg:text-6xl">
            Биологияны <br />
            <span className="text-gradient">жаңа деңгейде</span> үйрен!
          </motion.h1>
          <motion.p initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="mt-5 max-w-xl text-lg text-ink-2">
            AI мұғалім, 3D анатомия, виртуалды зертхана, генетика симуляциялары мен білімдік ойындар — бәрі бір платформада, қазақ тілінде.
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="mt-8 flex flex-wrap gap-3">
            <Link href={startHref} className="group inline-flex h-12 items-center gap-2 rounded-xl bg-gradient-to-r from-brand to-cyan px-6 font-semibold text-bg shadow-glow transition hover:brightness-110">
              Бастау <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
            </Link>
            <a href="#modules" className="inline-flex h-12 items-center rounded-xl border border-white/15 bg-white/5 px-6 font-medium text-ink hover:bg-white/10">Мүмкіндіктері</a>
          </motion.div>
          <div className="mt-10 flex flex-wrap gap-2">
            {FEATURES.map(({ icon: I, label }) => (
              <span key={label} className="glass inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-ink-2">
                <I className="h-4 w-4 text-cyan" /> {label}
              </span>
            ))}
          </div>
        </div>
        <div className="relative h-[380px] sm:h-[460px]">
          <div className="absolute inset-0">
            <With3D fallback={<DnaFigure className="mx-auto h-full opacity-80" />}>
              <DnaHelix3D />
            </With3D>
          </div>
          <div className="pointer-events-none absolute -bottom-2 right-0 w-40 animate-float sm:w-52">
            <div className="glass absolute -top-16 right-6 w-44 rounded-2xl rounded-br-sm p-3 text-xs text-ink">
              Сәлем! Мен — BIO AI мұғаліміңмін! Қандай тақырыпты қарастырайық?
            </div>
            <RobotMascot className="w-full drop-shadow-[0_0_30px_rgba(53,198,232,.35)]" />
          </div>
        </div>
      </section>

      <section id="about" className="mx-auto grid max-w-7xl grid-cols-2 gap-3 px-4 sm:px-6 md:grid-cols-4">
        {[
          { n: TOPICS.length, l: "тақырып (7–11 сынып)" },
          { n: LABS.length, l: "виртуалды зертхана" },
          { n: QUESTS.length, l: "білімдік ойын" },
          { n: "6", l: "сұрақ түрі тестте" },
        ].map((s) => (
          <div key={s.l} className="glass rounded-2xl p-5">
            <p className="font-display text-3xl font-bold text-ink">{s.n}</p>
            <p className="text-sm text-ink-3">{s.l}</p>
          </div>
        ))}
      </section>

      <section id="modules" className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <h2 className="font-display text-2xl font-bold text-ink sm:text-3xl">Платформа бөлімдері</h2>
        <p className="mt-2 text-ink-3">Әр бөлім — жеке жұмыс істейтін интерактивті модуль.</p>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {MODULES.map((m, i) => (
            <ModuleCard key={m.href} m={m} index={i} />
          ))}
        </div>
      </section>

      <footer className="border-t border-line py-8 text-center text-sm text-ink-4">
        <p>BIOGENIUS AI · Біл. Зертте. Тәжірибе жаса. Дәлелде.</p>
        <p className="mt-1">Педагогикалық инновациялар байқауына арналған демонстрациялық нұсқа.</p>
      </footer>
    </div>
  );
}
