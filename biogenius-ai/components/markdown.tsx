// Қарапайым қауіпсіз markdown: **қалың**, *курсив*, тізімдер, <details> блогы.
// HTML енгізілмейді — тек React элементтері құрылады.
import type { ReactNode } from "react";

function inline(text: string): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /(\*\*[^*]+\*\*|\*[^*]+\*)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let k = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const tok = m[0];
    out.push(tok.startsWith("**") ? <strong key={k++} className="font-semibold text-ink">{tok.slice(2, -2)}</strong> : <em key={k++}>{tok.slice(1, -1)}</em>);
    last = m.index + tok.length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

function blocks(text: string): ReactNode[] {
  const lines = text.split("\n");
  const out: ReactNode[] = [];
  let list: string[] = [];
  const flush = () => {
    if (list.length) {
      out.push(
        <ul key={out.length} className="my-1 space-y-1">
          {list.map((l, i) => <li key={i} className="flex gap-2"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan" /><span>{inline(l)}</span></li>)}
        </ul>,
      );
      list = [];
    }
  };
  for (const raw of lines) {
    const l = raw.trimEnd();
    const bullet = l.match(/^\s*(?:[•\-*]|\d+[.)])\s+(.*)$/);
    if (bullet && !/^\s*\d+[.)]\s/.test(l)) list.push(bullet[1]);
    else if (/^\s*#{1,4}\s+/.test(l)) { flush(); out.push(<p key={out.length} className="mt-2 font-semibold text-ink">{inline(l.replace(/^\s*#{1,4}\s+/, ""))}</p>); }
    else if (!l.trim()) { flush(); out.push(<div key={out.length} className="h-2" />); }
    else { flush(); out.push(<p key={out.length}>{inline(l)}</p>); }
  }
  flush();
  return out;
}

export function Markdown({ text }: { text: string }) {
  const parts = text.split(/<details>([\s\S]*?)<\/details>/);
  return (
    <div className="space-y-0.5 text-sm leading-relaxed">
      {parts.map((p, i) =>
        i % 2 === 1 ? (
          <details key={i} className="my-2 rounded-lg border border-line bg-white/5 p-2">
            <summary className="cursor-pointer text-xs font-medium text-cyan">Жауаптарды көрсету</summary>
            <div className="mt-2">{blocks(p.trim())}</div>
          </details>
        ) : (
          <div key={i}>{blocks(p)}</div>
        ),
      )}
    </div>
  );
}
