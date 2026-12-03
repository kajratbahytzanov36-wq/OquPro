"use client";
import Link from "next/link";
import { GraduationCap, ArrowRight } from "lucide-react";
import { useStore } from "@/lib/store";
import { GRADE_META } from "@/data/curriculum";
import { GRADES } from "@/lib/types";
import { PageHeader, ProgressBar } from "@/components/ui";

export default function BioClassPage() {
  const { topics, data, user } = useStore();
  return (
    <div>
      <PageHeader title="BIO CLASS" subtitle="7–11 сыныптарға арналған биология курсы: тақырыптар, оқу мақсаттары, интерактивті тапсырмалар және тесттер" icon={<GraduationCap className="h-7 w-7" />} color="#3B82F6" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {GRADES.map((g) => {
          const list = topics.filter((t) => t.grade === g);
          const done = list.filter((t) => data.completedLessons.includes(t.id)).length;
          const meta = GRADE_META[g];
          return (
            <Link
              key={g}
              href={`/bio-class/${g}`}
              className="group relative overflow-hidden rounded-3xl border border-white/10 p-5 transition hover:-translate-y-1 hover:border-white/25"
              style={{ background: `linear-gradient(160deg, ${meta.color}40, #0B1220 75%)` }}
            >
              {user?.grade === g && <span className="absolute right-3 top-3 rounded-full bg-white/15 px-2 py-0.5 text-[10px] text-ink">Менің сыныбым</span>}
              <p className="font-display text-6xl font-bold" style={{ color: meta.color }}>{g}</p>
              <p className="font-display text-lg font-semibold text-ink">{meta.title}</p>
              <p className="mt-1 min-h-[40px] text-sm text-ink-3">{meta.subtitle}</p>
              <div className="mt-4 flex items-center justify-between text-xs text-ink-3">
                <span>{done}/{list.length} сабақ</span>
                <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
              </div>
              <ProgressBar value={list.length ? done / list.length : 0} color={meta.color} className="mt-2" />
            </Link>
          );
        })}
      </div>
      <p className="mt-6 text-xs text-ink-4">
        Тақырыптар ҚР жалпы орта білім берудің биология пәні бойынша үлгілік оқу бағдарламасының бөлімдері негізінде құрылған. Ресми оқу мақсаттарының кодтарын мұғалім «Мұғалім кабинеті → Тақырыптар» бөлімінде нақтылап, өзгерте алады.
      </p>
    </div>
  );
}
