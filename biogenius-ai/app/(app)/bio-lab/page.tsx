"use client";
import Link from "next/link";
import { CheckCircle2, FlaskConical } from "lucide-react";
import { LABS } from "@/data/labs";
import { useStore } from "@/lib/store";
import { Badge, PageHeader } from "@/components/ui";
import { Icon } from "@/components/icon";

export default function BioLabPage() {
  const { data } = useStore();
  const done = new Set(data.labResults.map((r) => r.labId));
  return (
    <div>
      <PageHeader title="BIO LAB" subtitle="Виртуалды зертхана: параметрлерді өзгертіп, өлшемдерді кестеге жазып, график құрып, қорытынды жасаңыз. Әр жұмыс +30 BIO POINTS." icon={<FlaskConical className="h-7 w-7" />} color="#20C997" />
      <p className="mb-5 text-sm text-ink-3">Орындалды: <b className="text-ink">{done.size} / {LABS.length}</b></p>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {LABS.map((l) => (
          <Link key={l.id} href={`/bio-lab/${l.id}`} className="group rounded-2xl border border-line bg-card/70 p-5 transition hover:-translate-y-0.5 hover:border-white/25">
            <div className="flex items-start justify-between">
              <div className="grid h-12 w-12 place-items-center rounded-xl" style={{ background: `${l.color}22`, color: l.color }}><Icon name={l.icon} className="h-6 w-6" /></div>
              {done.has(l.id) ? <Badge color="#20C997"><CheckCircle2 className="h-3 w-3" /> Орындалды</Badge> : <Badge color="#94A3B8">+30</Badge>}
            </div>
            <h2 className="mt-4 font-display text-lg font-semibold text-ink group-hover:text-brand">{l.title}</h2>
            <p className="mt-1 text-sm text-ink-3">{l.short}</p>
            <p className="mt-3 text-xs text-ink-4">{l.grade} · {l.steps.length} қадам</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
