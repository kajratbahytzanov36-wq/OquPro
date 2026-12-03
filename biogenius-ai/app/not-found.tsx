import Link from "next/link";
import { LogoMark } from "@/components/logo";

export default function NotFound() {
  return (
    <main className="grid min-h-screen place-items-center bg-bg px-4 text-center">
      <div>
        <div className="flex justify-center"><LogoMark size={64} /></div>
        <p className="mt-6 font-display text-6xl font-bold text-ink">404</p>
        <p className="mt-2 text-lg text-ink-2">Бұл бет табылмады</p>
        <p className="mt-1 text-sm text-ink-4">Сілтеме қате немесе бет жойылған болуы мүмкін.</p>
        <div className="mt-6 flex justify-center gap-3">
          <Link href="/dashboard" className="rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-bg">Басты бет</Link>
          <Link href="/" className="rounded-xl border border-line px-4 py-2.5 text-sm text-ink-2">BIOGENIUS AI</Link>
        </div>
      </div>
    </main>
  );
}
