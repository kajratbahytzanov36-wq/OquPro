import { useState } from 'react';
import { Table2, BarChart3 } from 'lucide-react';

export interface BarDatum { label: string; value: number; hint?: string }

/** Бір серияға арналған тік бағаналы диаграмма (0–100%). Hover-tooltip және кесте көрінісі бар. */
export function BarChart({ data, title, max = 100, unit = '%', height = 200 }: { data: BarDatum[]; title: string; max?: number; unit?: string; height?: number }) {
  const [hover, setHover] = useState<number | null>(null);
  const [table, setTable] = useState(false);
  if (!data.length) return <p className="py-8 text-center text-sm text-ivory/50">Дерек әлі жоқ</p>;
  const ticks = [0, 25, 50, 75, 100].map((t) => (t / 100) * max);

  return (
    <figure>
      <div className="mb-3 flex items-center justify-between gap-2">
        <figcaption className="text-sm font-semibold text-ivory/85">{title}</figcaption>
        <button onClick={() => setTable(!table)} className="rounded-lg p-1.5 text-ivory/50 hover:bg-white/5 hover:text-ivory" title={table ? 'Диаграмма' : 'Кесте'}>
          {table ? <BarChart3 className="h-4 w-4" /> : <Table2 className="h-4 w-4" />}
        </button>
      </div>
      {table ? (
        <table className="w-full text-sm">
          <tbody>
            {data.map((d) => (
              <tr key={d.label} className="border-b border-white/5"><td className="py-1.5 text-ivory/75">{d.label}</td><td className="py-1.5 text-right font-semibold tabular-nums">{d.value}{unit}</td></tr>
            ))}
          </tbody>
        </table>
      ) : (
        <div className="relative flex gap-2" style={{ height }}>
          <div className="flex flex-col justify-between pb-6 text-right text-[10px] tabular-nums text-ivory/40">
            {[...ticks].reverse().map((t) => <span key={t}>{Math.round(t)}</span>)}
          </div>
          <div className="relative flex-1">
            <div className="absolute inset-x-0 top-0 bottom-6 flex flex-col justify-between">
              {ticks.map((t) => <div key={t} className="border-t border-white/[0.06]" />)}
            </div>
            <div className="absolute inset-x-0 top-0 bottom-6 flex items-end gap-[2px]">
              {data.map((d, i) => (
                <div key={d.label + i} className="relative flex h-full flex-1 items-end justify-center"
                  onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)} onFocus={() => setHover(i)} onBlur={() => setHover(null)} tabIndex={0}>
                  <div className={`w-full max-w-[36px] rounded-t-[4px] transition ${hover === null || hover === i ? 'bg-gold' : 'bg-gold/45'}`} style={{ height: `${Math.max(1, (d.value / max) * 100)}%` }} />
                  {hover === i && (
                    <div className="pointer-events-none absolute bottom-full z-10 mb-1 whitespace-nowrap rounded-lg border border-white/10 bg-navy-900 px-2.5 py-1.5 text-xs shadow-card">
                      <p className="font-semibold text-ivory">{d.label}</p>
                      <p className="tabular-nums text-ivory/75">{d.value}{unit}{d.hint ? ` · ${d.hint}` : ''}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
            <div className="absolute inset-x-0 bottom-0 flex h-6 gap-[2px]">
              {data.map((d, i) => <span key={i} className="flex-1 truncate pt-1 text-center text-[10px] text-ivory/50">{d.label}</span>)}
            </div>
          </div>
        </div>
      )}
    </figure>
  );
}
