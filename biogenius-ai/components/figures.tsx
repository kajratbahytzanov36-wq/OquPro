"use client";
// ─── Биологиялық иллюстрациялар (SVG) ────────────────────────────
// Әр сызбаның бөліктері <Part id> арқылы басылатын (MICRO WORLD,
// BIO LAB, BIO QUIZ суретті сұрақтарында қолданылады).

import type { ReactNode } from "react";
import type { FigureId } from "@/lib/types";

export interface FigureProps {
  active?: string | null;
  onPart?: (id: string) => void;
  found?: string[];
  className?: string;
  labels?: boolean;
}

function Part({ id, active, onPart, found, children, label }: { id: string; children: ReactNode; label?: string } & FigureProps) {
  const isActive = active === id;
  const isFound = found?.includes(id);
  return (
    <g
      data-part={id}
      role={onPart ? "button" : undefined}
      tabIndex={onPart ? 0 : undefined}
      aria-label={label ?? id}
      onClick={onPart ? (e) => { e.stopPropagation(); onPart(id); } : undefined}
      onKeyDown={onPart ? (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onPart(id); } } : undefined}
      style={{
        cursor: onPart ? "pointer" : undefined,
        filter: isActive ? "drop-shadow(0 0 6px #fff) brightness(1.25)" : isFound ? "brightness(1.1)" : undefined,
        transition: "filter .2s",
        outline: "none",
      }}
    >
      {children}
    </g>
  );
}

const Defs = () => (
  <defs>
    <radialGradient id="fg-cyto" cx="50%" cy="45%" r="60%">
      <stop offset="0" stopColor="#1d3b52" />
      <stop offset="1" stopColor="#12263a" />
    </radialGradient>
    <radialGradient id="fg-nuc" cx="40%" cy="35%" r="70%">
      <stop offset="0" stopColor="#a78bfa" />
      <stop offset="1" stopColor="#5b4bc4" />
    </radialGradient>
    <linearGradient id="fg-green" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor="#4ade80" />
      <stop offset="1" stopColor="#15803d" />
    </linearGradient>
    <linearGradient id="fg-mito" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor="#fb923c" />
      <stop offset="1" stopColor="#c2410c" />
    </linearGradient>
    <linearGradient id="fg-red" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor="#f87171" />
      <stop offset="1" stopColor="#991b1b" />
    </linearGradient>
    <linearGradient id="fg-blue" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor="#60a5fa" />
      <stop offset="1" stopColor="#1e40af" />
    </linearGradient>
  </defs>
);

function Mito({ x, y, r = 0, s = 1 }: { x: number; y: number; r?: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
      <ellipse rx="26" ry="13" fill="url(#fg-mito)" stroke="#fdba74" strokeWidth="1.5" />
      <path d="M-18 0 q4 -9 8 0 t8 0 t8 0 t8 0" stroke="#fed7aa" strokeWidth="2" fill="none" />
    </g>
  );
}

export function AnimalCell(p: FigureProps) {
  return (
    <svg viewBox="0 0 400 300" className={p.className} role="img" aria-label="Жануар жасушасы">
      <Defs />
      <Part id="membrane" label="Жасуша мембранасы" {...p}>
        <path d="M200 22c90 0 168 40 172 120 4 82-70 140-170 138C98 278 28 226 30 146 32 70 110 22 200 22Z" fill="url(#fg-cyto)" stroke="#5eead4" strokeWidth="4" />
      </Part>
      <Part id="cytoplasm" label="Цитоплазма" {...p}>
        <circle cx="90" cy="210" r="18" fill="#5eead4" opacity=".08" />
        <circle cx="300" cy="90" r="22" fill="#5eead4" opacity=".08" />
      </Part>
      <Part id="er" label="Эндоплазмалық тор" {...p}>
        <path d="M250 130c20-10 40 0 50 15s30 18 40 8M255 150c18-8 34 2 44 15s26 16 36 6M258 170c16-6 30 4 40 14" stroke="#38bdf8" strokeWidth="4" fill="none" strokeLinecap="round" />
      </Part>
      <Part id="golgi" label="Гольджи кешені" {...p}>
        <path d="M110 80q30-14 60 0M114 92q26-12 52 0M118 104q22-10 44 0" stroke="#f9a8d4" strokeWidth="5" fill="none" strokeLinecap="round" />
      </Part>
      <Part id="mitochondria" label="Митохондрия" {...p}>
        <Mito x={100} y={160} r={-20} />
        <Mito x={290} y={215} r={15} />
      </Part>
      <Part id="lysosome" label="Лизосома" {...p}>
        <circle cx="160" cy="235" r="11" fill="#fde047" stroke="#facc15" strokeWidth="2" />
        <circle cx="320" cy="170" r="9" fill="#fde047" stroke="#facc15" strokeWidth="2" />
      </Part>
      <Part id="ribosomes" label="Рибосомалар" {...p}>
        {[[230, 70], [245, 82], [140, 130], [180, 250], [260, 250], [70, 120], [335, 120]].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="3.5" fill="#e2e8f0" />
        ))}
      </Part>
      <Part id="centriole" label="Центриоль" {...p}>
        <rect x="222" y="98" width="20" height="8" rx="2" fill="#94a3b8" />
        <rect x="236" y="88" width="8" height="20" rx="2" fill="#94a3b8" />
      </Part>
      <Part id="nucleus" label="Ядро" {...p}>
        <circle cx="200" cy="155" r="46" fill="url(#fg-nuc)" stroke="#c4b5fd" strokeWidth="3" />
        <circle cx="212" cy="148" r="13" fill="#3b2f8f" />
      </Part>
    </svg>
  );
}

export function PlantCell(p: FigureProps) {
  return (
    <svg viewBox="0 0 400 300" className={p.className} role="img" aria-label="Өсімдік жасушасы">
      <Defs />
      <Part id="wall" label="Жасуша қабырғасы" {...p}>
        <rect x="20" y="18" width="360" height="264" rx="22" fill="#14532d" stroke="#86efac" strokeWidth="6" />
      </Part>
      <Part id="membrane" label="Жасуша мембранасы" {...p}>
        <rect x="32" y="30" width="336" height="240" rx="16" fill="url(#fg-cyto)" stroke="#5eead4" strokeWidth="2.5" />
      </Part>
      <Part id="vacuole" label="Вакуоль" {...p}>
        <path d="M120 70h170c30 0 40 20 40 50v60c0 30-14 48-44 48H128c-26 0-36-16-36-44v-70c0-28 6-44 28-44Z" fill="#38bdf8" opacity=".35" stroke="#7dd3fc" strokeWidth="2" />
      </Part>
      <Part id="chloroplast" label="Хлоропласт" {...p}>
        {[[70, 70, 30], [62, 220, -20], [345, 100, 70], [340, 230, -40], [200, 255, 0]].map(([x, y, r], i) => (
          <g key={i} transform={`translate(${x} ${y}) rotate(${r})`}>
            <ellipse rx="22" ry="12" fill="url(#fg-green)" stroke="#bbf7d0" strokeWidth="1.5" />
            <path d="M-12 -4h8M-2 -4h8M8 -4h6M-12 4h8M-2 4h8M8 4h6" stroke="#166534" strokeWidth="3" />
          </g>
        ))}
      </Part>
      <Part id="mitochondria" label="Митохондрия" {...p}>
        <Mito x={330} y={165} r={90} s={0.75} />
      </Part>
      <Part id="nucleus" label="Ядро" {...p}>
        <circle cx="72" cy="148" r="30" fill="url(#fg-nuc)" stroke="#c4b5fd" strokeWidth="3" />
        <circle cx="78" cy="143" r="9" fill="#3b2f8f" />
      </Part>
      <Part id="cytoplasm" label="Цитоплазма" {...p}>
        <circle cx="200" cy="45" r="6" fill="#5eead4" opacity=".3" />
        <circle cx="240" cy="44" r="4" fill="#5eead4" opacity=".3" />
      </Part>
    </svg>
  );
}

export function Bacterium(p: FigureProps) {
  return (
    <svg viewBox="0 0 400 260" className={p.className} role="img" aria-label="Бактерия">
      <Defs />
      <Part id="flagellum" label="Талшық" {...p}>
        <path d="M335 130c20-20 30 20 50 0" stroke="#fbbf24" strokeWidth="4" fill="none" strokeLinecap="round" />
        <path d="M330 140c22 10 20 40 46 34" stroke="#fbbf24" strokeWidth="4" fill="none" strokeLinecap="round" />
      </Part>
      <Part id="pili" label="Кірпікшелер (пилилер)" {...p}>
        {Array.from({ length: 14 }, (_, i) => {
          const a = (i / 14) * Math.PI * 2;
          return <line key={i} x1={190 + Math.cos(a) * 140} y1={130 + Math.sin(a) * 62} x2={190 + Math.cos(a) * 158} y2={130 + Math.sin(a) * 74} stroke="#94a3b8" strokeWidth="2" />;
        })}
      </Part>
      <Part id="capsule" label="Капсула" {...p}>
        <rect x="45" y="62" width="290" height="136" rx="68" fill="#0e7490" opacity=".25" stroke="#22d3ee" strokeWidth="2" strokeDasharray="6 5" />
      </Part>
      <Part id="wall" label="Жасуша қабырғасы" {...p}>
        <rect x="58" y="74" width="264" height="112" rx="56" fill="#155e75" stroke="#67e8f9" strokeWidth="5" />
      </Part>
      <Part id="cytoplasm" label="Цитоплазма" {...p}>
        <rect x="70" y="86" width="240" height="88" rx="44" fill="url(#fg-cyto)" />
      </Part>
      <Part id="nucleoid" label="Нуклеоид (ДНҚ)" {...p}>
        <path d="M140 130c10-30 40-30 50 0s40 30 50 0-30-34-50-8-50 34-50 8" stroke="#c084fc" strokeWidth="4" fill="none" />
      </Part>
      <Part id="plasmid" label="Плазмида" {...p}>
        <circle cx="270" cy="112" r="12" fill="none" stroke="#f472b6" strokeWidth="3.5" />
      </Part>
      <Part id="ribosomes" label="Рибосомалар" {...p}>
        {[[100, 110], [110, 150], [250, 155], [285, 145], [215, 100], [120, 128]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="4" fill="#e2e8f0" />)}
      </Part>
    </svg>
  );
}

export function Virus(p: FigureProps) {
  return (
    <svg viewBox="0 0 300 320" className={p.className} role="img" aria-label="Бактериофаг">
      <Defs />
      <Part id="tailfibers" label="Құйрық жіпшелері" {...p}>
        <path d="M130 250l-50 40-10 25M170 250l50 40 10 25M138 252l-30 50M162 252l30 50" stroke="#94a3b8" strokeWidth="4" fill="none" strokeLinecap="round" />
      </Part>
      <Part id="tail" label="Құйрық" {...p}>
        <rect x="136" y="140" width="28" height="100" rx="4" fill="#475569" stroke="#cbd5e1" strokeWidth="2" />
        {[155, 175, 195, 215].map((y) => <line key={y} x1="136" y1={y} x2="164" y2={y} stroke="#cbd5e1" strokeWidth="2" />)}
        <rect x="120" y="240" width="60" height="12" rx="3" fill="#64748b" />
      </Part>
      <Part id="capsid" label="Капсид (белок қабығы)" {...p}>
        <polygon points="150,20 210,55 210,120 150,150 90,120 90,55" fill="#7c3aed" opacity=".35" stroke="#c4b5fd" strokeWidth="4" />
      </Part>
      <Part id="dna" label="Нуклеин қышқылы (ДНҚ)" {...p}>
        <path d="M120 60c20 10 40-10 60 0s-40 20-60 30 40 20 60 30" stroke="#f472b6" strokeWidth="4" fill="none" strokeLinecap="round" />
      </Part>
    </svg>
  );
}

export function Heart(p: FigureProps) {
  return (
    <svg viewBox="0 0 300 300" className={p.className} role="img" aria-label="Жүрек">
      <Defs />
      <Part id="aorta" label="Қолқа" {...p}>
        <path d="M150 70c0-40 60-50 70-20" stroke="#ef4444" strokeWidth="18" fill="none" strokeLinecap="round" />
      </Part>
      <Part id="pulmonary" label="Өкпе артериясы" {...p}>
        <path d="M130 80c-10-30-50-40-70-20" stroke="#3b82f6" strokeWidth="14" fill="none" strokeLinecap="round" />
      </Part>
      <Part id="ra" label="Оң жүрекше" {...p}>
        <path d="M70 110c0-25 25-40 55-30l5 50H75Z" fill="url(#fg-blue)" stroke="#93c5fd" strokeWidth="2" />
      </Part>
      <Part id="la" label="Сол жүрекше" {...p}>
        <path d="M230 110c0-25-25-40-55-30l-5 50h55Z" fill="url(#fg-red)" stroke="#fca5a5" strokeWidth="2" />
      </Part>
      <Part id="rv" label="Оң қарынша" {...p}>
        <path d="M75 130h70l5 140C110 250 70 200 75 130Z" fill="url(#fg-blue)" stroke="#93c5fd" strokeWidth="2" />
      </Part>
      <Part id="lv" label="Сол қарынша" {...p}>
        <path d="M150 130h75c8 70-25 120-75 140Z" fill="url(#fg-red)" stroke="#fca5a5" strokeWidth="2" />
      </Part>
    </svg>
  );
}

export function Neuron(p: FigureProps) {
  return (
    <svg viewBox="0 0 420 200" className={p.className} role="img" aria-label="Нейрон">
      <Part id="dendrites" label="Дендриттер" {...p}>
        <path d="M70 100L20 50M70 100L15 105M70 100L30 160M40 70L20 75M30 140L10 135M55 85L45 30" stroke="#fde047" strokeWidth="4" fill="none" strokeLinecap="round" />
      </Part>
      <Part id="soma" label="Жасуша денесі" {...p}>
        <circle cx="80" cy="100" r="30" fill="#ca8a04" stroke="#fde047" strokeWidth="3" />
        <circle cx="80" cy="100" r="10" fill="#713f12" />
      </Part>
      <Part id="axon" label="Аксон" {...p}>
        <line x1="110" y1="100" x2="350" y2="100" stroke="#fde047" strokeWidth="5" />
      </Part>
      <Part id="myelin" label="Миелин қабығы" {...p}>
        {[140, 190, 240, 290].map((x) => <rect key={x} x={x} y="88" width="40" height="24" rx="12" fill="#e2e8f0" opacity=".85" />)}
      </Part>
      <Part id="terminals" label="Аксон ұштары (синапс)" {...p}>
        <path d="M350 100l40-30M350 100l45 0M350 100l40 30" stroke="#fde047" strokeWidth="4" strokeLinecap="round" />
        {[[392, 68], [397, 100], [392, 132]].map(([x, y]) => <circle key={x + y} cx={x} cy={y} r="7" fill="#f59e0b" />)}
      </Part>
    </svg>
  );
}

export function DnaFigure({ className }: FigureProps) {
  const rungs = Array.from({ length: 14 }, (_, i) => i);
  const pairs = ["#20C997", "#35C6E8", "#8B7CFF", "#F5B940"];
  return (
    <svg viewBox="0 0 200 320" className={className} role="img" aria-label="ДНҚ қос спиралі">
      {rungs.map((i) => {
        const y = 20 + i * 20;
        const x = Math.sin(i / 2.2) * 55;
        return <line key={i} x1={100 - x} y1={y} x2={100 + x} y2={y} stroke={pairs[i % 4]} strokeWidth="5" strokeLinecap="round" />;
      })}
      <path d={rungs.map((i) => `${i ? "L" : "M"}${100 - Math.sin(i / 2.2) * 55} ${20 + i * 20}`).join(" ")} stroke="#e2e8f0" strokeWidth="4" fill="none" />
      <path d={rungs.map((i) => `${i ? "L" : "M"}${100 + Math.sin(i / 2.2) * 55} ${20 + i * 20}`).join(" ")} stroke="#94a3b8" strokeWidth="4" fill="none" />
    </svg>
  );
}

export function MitoFigure({ className, ...p }: FigureProps) {
  return (
    <svg viewBox="0 0 360 200" className={className} role="img" aria-label="Митохондрия">
      <Defs />
      <Part id="outer" label="Сыртқы мембрана" {...p}>
        <ellipse cx="180" cy="100" rx="160" ry="80" fill="url(#fg-mito)" stroke="#fed7aa" strokeWidth="4" />
      </Part>
      <Part id="matrix" label="Матрикс" {...p}>
        <ellipse cx="180" cy="100" rx="140" ry="62" fill="#7c2d12" />
      </Part>
      <Part id="cristae" label="Кристалар (ішкі мембрана)" {...p}>
        <path d="M45 100 q15 -50 30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t20 0" stroke="#fdba74" strokeWidth="5" fill="none" />
      </Part>
    </svg>
  );
}

export function ChloroFigure({ className, ...p }: FigureProps) {
  return (
    <svg viewBox="0 0 360 200" className={className} role="img" aria-label="Хлоропласт">
      <Defs />
      <Part id="envelope" label="Қос мембрана" {...p}>
        <ellipse cx="180" cy="100" rx="165" ry="85" fill="#14532d" stroke="#bbf7d0" strokeWidth="4" />
      </Part>
      <Part id="stroma" label="Строма" {...p}>
        <ellipse cx="180" cy="100" rx="150" ry="72" fill="#166534" />
      </Part>
      <Part id="grana" label="Граналар (тилакоидтар)" {...p}>
        {[70, 130, 190, 250].map((x, i) => (
          <g key={x}>
            {[0, 1, 2, 3, 4].map((k) => <rect key={k} x={x} y={(i % 2 ? 62 : 80) + k * 11} width="40" height="9" rx="4" fill="url(#fg-green)" stroke="#dcfce7" strokeWidth="1" />)}
          </g>
        ))}
      </Part>
    </svg>
  );
}

export function LungsFigure({ className, ...p }: FigureProps) {
  return (
    <svg viewBox="0 0 300 300" className={className} role="img" aria-label="Өкпе">
      <Defs />
      <Part id="trachea" label="Кеңірдек" {...p}>
        <rect x="140" y="20" width="20" height="90" rx="8" fill="#e2e8f0" />
      </Part>
      <Part id="bronchi" label="Бронхтар" {...p}>
        <path d="M150 110L100 150M150 110L200 150M100 150L85 190M200 150L215 190" stroke="#e2e8f0" strokeWidth="8" fill="none" strokeLinecap="round" />
      </Part>
      <Part id="right-lung" label="Оң өкпе (3 бөлік)" {...p}>
        <path d="M130 90C70 80 40 170 50 250c40 15 80 5 85-20Z" fill="#fda4af" opacity=".75" stroke="#fecdd3" strokeWidth="3" />
      </Part>
      <Part id="left-lung" label="Сол өкпе (2 бөлік)" {...p}>
        <path d="M170 90c60-10 90 80 80 160-40 15-80 5-85-20Z" fill="#fda4af" opacity=".75" stroke="#fecdd3" strokeWidth="3" />
      </Part>
      <Part id="diaphragm" label="Диафрагма" {...p}>
        <path d="M40 262c60-40 160-40 220 0" stroke="#f97316" strokeWidth="8" fill="none" strokeLinecap="round" />
      </Part>
    </svg>
  );
}

// ─── Қарапайымдылар, саңырауқұлақтар, ұлпалар ───────────────────
export function Protists(p: FigureProps) {
  return (
    <svg viewBox="0 0 420 240" className={p.className} role="img" aria-label="Қарапайымдылар">
      <Defs />
      <Part id="amoeba" label="Амеба" {...p}>
        <path d="M30 120c0-40 30-70 60-60 20-30 60-10 60 20 30 10 25 50 0 60 0 30-40 40-60 20-30 20-70 0-60-40Z" fill="#0e7490" opacity=".55" stroke="#67e8f9" strokeWidth="3" />
        <circle cx="90" cy="125" r="14" fill="url(#fg-nuc)" />
        <circle cx="120" cy="100" r="8" fill="#38bdf8" opacity=".7" />
      </Part>
      <Part id="euglena" label="Эвглена" {...p}>
        <path d="M190 120c0-25 30-45 60-30 25 14 25 46 0 60-30 15-60-5-60-30Z" fill="#166534" stroke="#86efac" strokeWidth="3" />
        <path d="M190 112c-20-20-30 10-40-10" stroke="#86efac" strokeWidth="3" fill="none" />
        <circle cx="203" cy="110" r="5" fill="#ef4444" />
        <ellipse cx="235" cy="120" rx="10" ry="6" fill="url(#fg-green)" />
      </Part>
      <Part id="paramecium" label="Кірпікшелі кебісше" {...p}>
        <path d="M300 70c40-20 100 0 100 50s-60 70-100 50c-30-14-30-86 0-100Z" fill="#7c3aed" opacity=".4" stroke="#c4b5fd" strokeWidth="3" />
        {Array.from({ length: 18 }, (_, i) => <circle key={i} cx={300 + Math.cos((i / 18) * Math.PI * 2) * 52 + 40} cy={120 + Math.sin((i / 18) * Math.PI * 2) * 52} r="2" fill="#ddd6fe" />)}
        <circle cx="345" cy="115" r="12" fill="url(#fg-nuc)" />
        <circle cx="362" cy="128" r="5" fill="#a78bfa" />
      </Part>
    </svg>
  );
}

export function Fungi(p: FigureProps) {
  return (
    <svg viewBox="0 0 420 240" className={p.className} role="img" aria-label="Саңырауқұлақтар">
      <Part id="cap" label="Қалпақ" {...p}>
        <path d="M40 110c0-50 140-50 140 0Z" fill="#b45309" stroke="#fcd34d" strokeWidth="3" />
      </Part>
      <Part id="stem" label="Аяқша" {...p}>
        <rect x="98" y="110" width="24" height="70" rx="8" fill="#fde68a" />
      </Part>
      <Part id="mycelium" label="Мицелий (гифалар)" {...p}>
        <path d="M110 180c-30 20-60 10-90 30M110 180c20 25 50 15 80 35M110 180c0 25-10 40-5 55M60 200l-10 25M160 205l15 20" stroke="#e5e7eb" strokeWidth="2.5" fill="none" />
      </Part>
      <Part id="yeast" label="Ашытқы (бүршіктену)" {...p}>
        <ellipse cx="300" cy="110" rx="50" ry="40" fill="#fef3c7" opacity=".85" stroke="#fbbf24" strokeWidth="3" />
        <ellipse cx="358" cy="80" rx="22" ry="18" fill="#fef3c7" opacity=".85" stroke="#fbbf24" strokeWidth="3" />
        <circle cx="300" cy="110" r="12" fill="#a78bfa" />
      </Part>
    </svg>
  );
}

export function Tissues(p: FigureProps) {
  return (
    <svg viewBox="0 0 440 260" className={p.className} role="img" aria-label="Адам ұлпалары">
      <Part id="epithelial" label="Эпителий ұлпасы" {...p}>
        <rect x="10" y="10" width="200" height="110" rx="14" fill="#0f2a3d" stroke="#38bdf8" strokeWidth="2" />
        {Array.from({ length: 5 }, (_, i) => (
          <g key={i}>
            <rect x={20 + i * 37} y="40" width="34" height="50" fill="#38bdf8" opacity=".45" stroke="#7dd3fc" />
            <circle cx={37 + i * 37} cy="72" r="6" fill="#6d28d9" />
          </g>
        ))}
      </Part>
      <Part id="connective" label="Дәнекер ұлпа (қан)" {...p}>
        <rect x="230" y="10" width="200" height="110" rx="14" fill="#2a0f14" stroke="#f87171" strokeWidth="2" />
        {[[260, 50], [300, 80], [340, 45], [390, 85], [370, 60], [280, 95]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx="14" ry="10" fill="#ef4444" stroke="#fca5a5" />)}
        <circle cx="320" cy="55" r="12" fill="#e5e7eb" />
      </Part>
      <Part id="muscle" label="Бұлшықет ұлпасы" {...p}>
        <rect x="10" y="140" width="200" height="110" rx="14" fill="#2a0f1c" stroke="#fb7185" strokeWidth="2" />
        {[0, 1, 2].map((r) => (
          <g key={r}>
            <rect x="22" y={155 + r * 30} width="176" height="24" rx="12" fill="#e11d48" opacity=".7" />
            {Array.from({ length: 16 }, (_, i) => <line key={i} x1={30 + i * 11} y1={157 + r * 30} x2={30 + i * 11} y2={177 + r * 30} stroke="#fecdd3" strokeWidth="1" />)}
          </g>
        ))}
      </Part>
      <Part id="nervous" label="Жүйке ұлпасы" {...p}>
        <rect x="230" y="140" width="200" height="110" rx="14" fill="#2a2410" stroke="#fde047" strokeWidth="2" />
        <circle cx="280" cy="195" r="16" fill="#ca8a04" />
        <path d="M296 195h110M280 179l-20-20M268 205l-20 20M406 195l15-15M406 195l15 15" stroke="#fde047" strokeWidth="3" />
      </Part>
    </svg>
  );
}

export const FIGURES: Record<FigureId, (p: FigureProps) => React.JSX.Element> = {
  "animal-cell": AnimalCell,
  "plant-cell": PlantCell,
  heart: Heart,
  neuron: Neuron,
  dna: DnaFigure,
  mitochondrion: MitoFigure,
  chloroplast: ChloroFigure,
  bacterium: Bacterium,
  virus: Virus,
  lungs: LungsFigure,
};

export function Figure({ id, ...rest }: { id: FigureId } & FigureProps) {
  const F = FIGURES[id];
  return <F {...rest} />;
}
