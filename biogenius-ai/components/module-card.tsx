"use client";
import Link from "next/link";
import { ArrowRight, type LucideIcon } from "lucide-react";
import { motion } from "framer-motion";

export interface ModuleInfo {
  href: string;
  title: string;
  subtitle: string;
  icon: LucideIcon;
  from: string;
  to: string;
  bullets?: string[];
}

export function ModuleCard({ m, index = 0 }: { m: ModuleInfo; index?: number }) {
  const I = m.icon;
  return (
    <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.04, duration: 0.35 }}>
      <Link
        href={m.href}
        className="group relative block h-full min-h-[150px] overflow-hidden rounded-2xl border border-white/10 p-5 transition-all duration-300 hover:-translate-y-1 hover:border-white/25"
        style={{ background: `linear-gradient(135deg, ${m.from}38 0%, ${m.to}1c 55%, #0B1220 100%)`, boxShadow: `0 14px 40px -24px ${m.from}` }}
      >
        <div className="absolute -right-6 -top-6 h-36 w-36 rounded-full blur-2xl transition-opacity group-hover:opacity-90" style={{ background: `${m.from}40`, opacity: 0.55 }} />
        <I className="absolute -bottom-3 right-3 h-24 w-24 opacity-20 transition-all duration-500 group-hover:scale-110 group-hover:opacity-35" style={{ color: m.from }} strokeWidth={1.2} />
        <div className="relative">
          <div className="mb-3 grid h-11 w-11 place-items-center rounded-xl" style={{ background: `${m.from}2a`, color: m.from, border: `1px solid ${m.from}55` }}>
            <I className="h-6 w-6" />
          </div>
          <h3 className="font-display text-lg font-bold tracking-tight text-ink">{m.title}</h3>
          <p className="text-sm text-ink-2">{m.subtitle}</p>
          {m.bullets && (
            <ul className="mt-2 space-y-0.5 text-xs text-ink-3">
              {m.bullets.map((b) => (
                <li key={b} className="flex items-center gap-1.5">
                  <span className="h-1 w-1 rounded-full" style={{ background: m.from }} />
                  {b}
                </li>
              ))}
            </ul>
          )}
        </div>
        <span className="absolute bottom-4 right-4 grid h-8 w-8 place-items-center rounded-full bg-white/10 text-ink transition group-hover:bg-white/20">
          <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
        </span>
      </Link>
    </motion.div>
  );
}
