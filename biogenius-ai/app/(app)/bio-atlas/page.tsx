"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useMemo, useState } from "react";
import { BookMarked, Bot, Search } from "lucide-react";
import { ATLAS, type AtlasCategory } from "@/data/atlas";
import { useStore } from "@/lib/store";
import { cn, normalizeText } from "@/lib/utils";
import { Badge, Card, EmptyState, Input, LinkButton, Modal, PageHeader } from "@/components/ui";
import { Icon } from "@/components/icon";
import { Figure } from "@/components/figures";

const CATS: AtlasCategory[] = ["Жасуша", "Молекула", "Адам", "Өсімдік", "Жануар", "Микроағза", "Экология"];

function Atlas() {
  const { topics } = useStore();
  const params = useSearchParams();
  const router = useRouter();
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<AtlasCategory | "all">("all");
  const open = ATLAS.find((e) => e.id === params.get("entry")) ?? null;
  const setOpen = (id: string | null) => router.replace(id ? `/bio-atlas?entry=${id}` : "/bio-atlas", { scroll: false });

  const list = useMemo(() => {
    const n = normalizeText(q);
    return ATLAS.filter((e) => (cat === "all" || e.category === cat) && (!n || normalizeText(`${e.kazakhName} ${e.scientificName} ${e.definition}`).includes(n)));
  }, [q, cat]);

  return (
    <div>
      <PageHeader title="BIO ATLAS" subtitle={`Биологиялық энциклопедия: ${ATLAS.length} мақала — анықтама, құрылысы, қызметі, байланысты сабақтар`} icon={<BookMarked className="h-7 w-7" />} color="#F472B6" />
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-4" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Іздеу: митохондрия, Nucleus, фотосинтез..." className="pl-9" aria-label="Атлас бойынша іздеу" />
        </div>
      </div>
      <div className="mb-5 flex flex-wrap gap-2">
        {(["all", ...CATS] as const).map((c) => (
          <button key={c} onClick={() => setCat(c)} className={cn("rounded-xl border px-3 py-1.5 text-sm", cat === c ? "border-pink-400/60 bg-pink-400/15 text-ink" : "border-line text-ink-3 hover:text-ink")}>
            {c === "all" ? "Барлығы" : c} <span className="text-xs opacity-60">({c === "all" ? ATLAS.length : ATLAS.filter((e) => e.category === c).length})</span>
          </button>
        ))}
      </div>
      {list.length === 0 ? (
        <EmptyState icon={<Search className="h-8 w-8" />} title="Ештеңе табылмады" text="Басқа сөзбен іздеп көріңіз немесе BIO AI-дан сұраңыз." action={<LinkButton href={`/ai-teacher?q=${encodeURIComponent(`${q} дегеніміз не?`)}`} variant="secondary"><Bot className="h-4 w-4" /> BIO AI-дан сұрау</LinkButton>} />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {list.map((e) => (
            <button key={e.id} onClick={() => setOpen(e.id)} className="flex gap-3 rounded-2xl border border-line bg-card/70 p-4 text-left transition hover:border-white/25">
              <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-pink-400/15 text-pink-300"><Icon name={e.icon} className="h-5 w-5" /></div>
              <div className="min-w-0">
                <p className="font-semibold text-ink">{e.kazakhName}</p>
                <p className="text-xs italic text-ink-4">{e.scientificName}</p>
                <p className="mt-1 line-clamp-2 text-sm text-ink-3">{e.definition}</p>
              </div>
            </button>
          ))}
        </div>
      )}

      <Modal open={!!open} onClose={() => setOpen(null)} title={open?.kazakhName ?? ""} wide>
        {open && (
          <div className="grid gap-5 md:grid-cols-[1fr_240px]">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2"><Badge color="#F472B6">{open.category}</Badge><span className="text-sm italic text-ink-3">{open.scientificName}</span></div>
              <section><h3 className="text-xs font-semibold uppercase tracking-wide text-ink-4">Анықтама</h3><p className="text-ink-2">{open.definition}</p></section>
              <section><h3 className="text-xs font-semibold uppercase tracking-wide text-ink-4">Құрылысы</h3><p className="text-ink-2">{open.structure}</p></section>
              <section><h3 className="text-xs font-semibold uppercase tracking-wide text-ink-4">Қызметі</h3><p className="text-ink-2">{open.function}</p></section>
              {open.related.length > 0 && (
                <section>
                  <h3 className="mb-1 text-xs font-semibold uppercase tracking-wide text-ink-4">Байланысты сабақтар</h3>
                  <div className="flex flex-wrap gap-2">
                    {open.related.map((id) => {
                      const t = topics.find((x) => x.id === id);
                      return t ? <Link key={id} href={`/bio-class/lesson/${id}`} className="rounded-lg border border-line px-2 py-1 text-sm text-cyan hover:border-cyan/50">{t.grade}-сын. · {t.title}</Link> : null;
                    })}
                  </div>
                </section>
              )}
              <LinkButton size="sm" variant="ghost" href={`/ai-teacher?q=${encodeURIComponent(`${open.kazakhName} туралы толығырақ түсіндірші`)}`}><Bot className="h-4 w-4" /> BIO AI-дан толығырақ</LinkButton>
            </div>
            <div className="grid place-items-center rounded-2xl bg-bg2 p-3">
              {open.figure ? <Figure id={open.figure} className="w-full" /> : <Icon name={open.icon} className="h-24 w-24 text-pink-300/70" />}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

export default function BioAtlasPage() {
  return <Suspense><Atlas /></Suspense>;
}
