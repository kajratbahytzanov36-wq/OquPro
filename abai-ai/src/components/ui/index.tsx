import { useEffect, useState, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  ChevronRight, Lock, Inbox, X, Circle, Footprints, MessageCircle, MessagesSquare, ClipboardCheck, Target, Medal, BookOpen,
  Library, Feather, GraduationCap, PenTool, FileText, Microscope, Trophy, Landmark, BookMarked, Star, Crown, Mountain,
  Building2, Music, ScrollText, Languages, Globe, Sun, AudioLines, BookA, Blocks, Network, Sparkles, type LucideIcon,
} from 'lucide-react';

const ICONS: Record<string, LucideIcon> = {
  Footprints, MessageCircle, MessagesSquare, ClipboardCheck, Target, Medal, BookOpen, Library, Feather, GraduationCap, PenTool,
  FileText, Microscope, Trophy, Landmark, BookMarked, Star, Crown, Mountain, Building2, Music, ScrollText, Languages, Globe, Sun,
  AudioLines, BookA, Blocks, Network, Sparkles,
};
import { OrnamentDivider } from './Ornament';

export function PageHeader({ title, subtitle, icon: Icon, crumbs, children }: {
  title: string; subtitle?: string; icon?: LucideIcon; crumbs?: { to?: string; label: string }[]; children?: ReactNode;
}) {
  return (
    <header className="relative overflow-hidden border-b border-white/5 bg-gradient-to-b from-navy-700/60 to-transparent">
      <div className="ornament-bg absolute inset-0 opacity-60" />
      <div className="container-x relative py-8 sm:py-12">
        {crumbs && (
          <nav className="mb-4 flex flex-wrap items-center gap-1 text-xs text-ivory/50">
            <Link to="/" className="hover:text-gold">Басты бет</Link>
            {crumbs.map((c, i) => (
              <span key={i} className="flex items-center gap-1">
                <ChevronRight className="h-3 w-3" />
                {c.to ? <Link to={c.to} className="hover:text-gold">{c.label}</Link> : <span className="text-ivory/70">{c.label}</span>}
              </span>
            ))}
          </nav>
        )}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex items-start gap-4">
            {Icon && (
              <div className="hidden h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-gold/30 bg-gold/10 sm:flex">
                <Icon className="h-7 w-7 text-gold" />
              </div>
            )}
            <div>
              <h1 className="h-display text-3xl sm:text-4xl">{title}</h1>
              {subtitle && <p className="mt-2 max-w-2xl text-ivory/65">{subtitle}</p>}
            </div>
          </div>
          {children}
        </motion.div>
      </div>
    </header>
  );
}

export function Section({ title, subtitle, children, className = '' }: { title?: string; subtitle?: string; children: ReactNode; className?: string }) {
  return (
    <section className={`container-x py-10 sm:py-14 ${className}`}>
      {title && (
        <div className="mb-8 text-center">
          <h2 className="h-display text-2xl sm:text-3xl">{title}</h2>
          {subtitle && <p className="mx-auto mt-2 max-w-2xl text-ivory/60">{subtitle}</p>}
          <OrnamentDivider className="mt-4" />
        </div>
      )}
      {children}
    </section>
  );
}

export function Progress({ value, max = 100, className = '' }: { value: number; max?: number; className?: string }) {
  const pct = Math.max(0, Math.min(100, (value / (max || 1)) * 100));
  return (
    <div className={`h-2 w-full overflow-hidden rounded-full bg-white/[0.06] ${className}`}>
      <motion.div className="h-full rounded-full bg-gold-grad" initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 0.6 }} />
    </div>
  );
}

export function Empty({ icon: Icon = Inbox, title, text, action }: { icon?: LucideIcon; title: string; text?: string; action?: ReactNode }) {
  return (
    <div className="card flex flex-col items-center gap-3 px-6 py-12 text-center">
      <Icon className="h-10 w-10 text-gold/60" />
      <p className="font-semibold">{title}</p>
      {text && <p className="max-w-md text-sm text-ivory/60">{text}</p>}
      {action}
    </div>
  );
}

export function LoginRequired({ text = 'Бұл бөлімді пайдалану үшін жүйеге кіріңіз.' }: { text?: string }) {
  return (
    <Empty icon={Lock} title="Кіру қажет" text={text} action={<Link to="/kiru" className="btn-gold mt-2">Кіру / Тіркелу</Link>} />
  );
}

export function DynIcon({ name, className }: { name: string; className?: string }) {
  const Icon = ICONS[name] || Circle;
  return <Icon className={className} />;
}

export function Tabs<T extends string>({ value, onChange, items }: { value: T; onChange: (v: T) => void; items: { value: T; label: string }[] }) {
  return (
    <div className="flex gap-1 overflow-x-auto rounded-xl border border-white/10 bg-navy-900/50 p-1">
      {items.map((it) => (
        <button
          key={it.value}
          onClick={() => onChange(it.value)}
          className={`relative whitespace-nowrap rounded-lg px-3.5 py-2 text-sm font-medium transition ${value === it.value ? 'text-navy-900' : 'text-ivory/70 hover:text-ivory'}`}
        >
          {value === it.value && <motion.span layoutId={`tab-${items.map((i) => i.value).join()}`} className="absolute inset-0 rounded-lg bg-gold-grad" />}
          <span className="relative">{it.label}</span>
        </button>
      ))}
    </div>
  );
}

export function Modal({ open, onClose, title, children, wide }: { open: boolean; onClose: () => void; title: string; children: ReactNode; wide?: boolean }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[90] flex items-end justify-center bg-black/60 p-0 backdrop-blur-sm sm:items-center sm:p-4" onClick={onClose}>
      <motion.div
        initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}
        className={`card max-h-[92vh] w-full overflow-y-auto rounded-b-none p-5 sm:rounded-2xl sm:p-6 ${wide ? 'sm:max-w-3xl' : 'sm:max-w-lg'}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between gap-4">
          <h3 className="h-display text-xl">{title}</h3>
          <button onClick={onClose} className="rounded-lg p-1.5 text-ivory/60 hover:bg-white/5 hover:text-ivory" aria-label="Жабу"><X className="h-5 w-5" /></button>
        </div>
        {children}
      </motion.div>
    </div>
  );
}

export function GradePicker({ value, onChange, className = '' }: { value: number; onChange: (g: number) => void; className?: string }) {
  return (
    <div className={`flex flex-wrap gap-1.5 ${className}`}>
      {[5, 6, 7, 8, 9, 10, 11].map((g) => (
        <button key={g} onClick={() => onChange(g)}
          className={`h-9 min-w-9 rounded-lg px-2 text-sm font-semibold transition ${g === value ? 'bg-gold-grad text-navy-900' : 'border border-white/10 text-ivory/70 hover:border-gold/50'}`}>
          {g}
        </button>
      ))}
    </div>
  );
}

export function StatCard({ icon: Icon, label, value, hint }: { icon: LucideIcon; label: string; value: ReactNode; hint?: string }) {
  return (
    <div className="card flex items-center gap-3 p-3.5 sm:gap-4 sm:p-4">
      <div className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gold/10 sm:flex"><Icon className="h-5 w-5 text-gold" /></div>
      <div className="min-w-0">
        <p className="text-xs uppercase tracking-wide text-ivory/50">{label}</p>
        <p className="truncate text-xl font-bold">{value}</p>
        {hint && <p className="text-xs text-ivory/45">{hint}</p>}
      </div>
    </div>
  );
}

/** Екі қадамды растау батырмасы (браузердің confirm() терезесінсіз) */
export function ConfirmButton({ onConfirm, children, className = 'btn-danger', confirmLabel = 'Растау?' }: { onConfirm: () => void; children: ReactNode; className?: string; confirmLabel?: string }) {
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    if (!armed) return;
    const t = setTimeout(() => setArmed(false), 3000);
    return () => clearTimeout(t);
  }, [armed]);
  return (
    <button onClick={() => (armed ? (setArmed(false), onConfirm()) : setArmed(true))} className={className}>
      {armed ? confirmLabel : children}
    </button>
  );
}
