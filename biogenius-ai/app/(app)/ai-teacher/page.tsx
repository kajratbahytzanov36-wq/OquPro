"use client";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { Bot, Eraser, Info, Send, Sparkles } from "lucide-react";
import { useStore } from "@/lib/store";
import { GRADES, type Grade } from "@/lib/types";
import { cn, timeAgo } from "@/lib/utils";
import { Avatar, Badge, Button, Card, DemoNotice, PageHeader, Select } from "@/components/ui";
import { useConfirm } from "@/components/confirm";
import { RobotMascot } from "@/components/art";
import { Markdown } from "@/components/markdown";

const PROMPTS = [
  "Фотосинтез дегеніміз не?",
  "Митоз бен мейоздың айырмашылығы неде?",
  "Мендель заңдарын мысалмен түсіндірші",
  "Жүрек қалай жұмыс істейді?",
  "Осмос бойынша сұрақтар құрастыр",
  "ДНҚ репликациясын түсіндір",
];

function Chat() {
  const ask = useConfirm();
  const { data, user, addChat, clearChat } = useStore();
  const params = useSearchParams();
  const [input, setInput] = useState(params.get("q") ?? "");
  const [grade, setGrade] = useState<Grade>(user?.grade ?? 8);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mode, setMode] = useState<"live" | "demo" | null>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch("/api/ai").then((r) => r.json()).then((j) => setMode(j.mode)).catch(() => setMode("demo"));
  }, []);
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" }); }, [data.chat.length, busy]);

  async function send(text: string) {
    const content = text.trim();
    if (!content || busy) return;
    setError(null);
    setInput("");
    addChat({ role: "user", content });
    setBusy(true);
    try {
      const history = [...data.chat, { role: "user" as const, content }].slice(-20).map((m) => ({ role: m.role, content: m.content }));
      const res = await fetch("/api/ai", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ grade, messages: history }) });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Қате");
      addChat({ role: "assistant", content: json.content, mode: json.mode });
      setMode(json.mode);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex h-[calc(100vh-8rem)] flex-col">
      <PageHeader
        title="BIO AI мұғалімі"
        subtitle="Биология сұрақтарына қазақ тілінде жауап, түсіндірме және жаттығу сұрақтары"
        icon={<Bot className="h-7 w-7" />}
        color="#35C6E8"
        actions={
          <div className="flex items-center gap-2">
            {mode && <Badge color={mode === "live" ? "#20C997" : "#F5B940"}>{mode === "live" ? "AI қосулы" : "Демо-ассистент"}</Badge>}
            <Select value={grade} onChange={(e) => setGrade(Number(e.target.value) as Grade)} className="!w-auto" aria-label="Түсіндіру деңгейі">
              {GRADES.map((g) => <option key={g} value={g}>{g}-сынып деңгейі</option>)}
            </Select>
            <Button variant="ghost" onClick={() => ask("Сөйлесу тарихын өшіресіз бе?", () => clearChat())} disabled={!data.chat.length}><Eraser className="h-4 w-4" /> Тазалау</Button>
          </div>
        }
      />
      {mode === "demo" && (
        <div className="mb-3">
          <DemoNotice>
            Серверде ANTHROPIC_API_KEY бапталмаған, сондықтан бұл — <b>демо-ассистент</b>: ол нақты жасанды интеллект емес, жауаптарды тек платформаның оқу материалдарынан (BIO CLASS, BIO ATLAS) құрастырады.
          </DemoNotice>
        </div>
      )}
      <Card className="flex min-h-0 flex-1 flex-col !p-0">
        <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-6">
          {data.chat.length === 0 && (
            <div className="flex flex-col items-center py-6 text-center">
              <RobotMascot className="w-36" />
              <p className="mt-3 font-display text-xl font-semibold text-ink">Сәлем! Мен — BIO AI мұғалімімін!</p>
              <p className="mt-1 max-w-md text-sm text-ink-3">Қандай тақырыпты қарастырайық? Төмендегі сұрақтардың бірін таңдаңыз немесе өз сұрағыңызды жазыңыз.</p>
              <div className="mt-5 flex max-w-2xl flex-wrap justify-center gap-2">
                {PROMPTS.map((p) => (
                  <button key={p} onClick={() => send(p)} className="rounded-xl border border-line bg-white/[0.03] px-3 py-2 text-sm text-ink-2 transition hover:border-cyan/50 hover:text-ink">
                    <Sparkles className="mr-1.5 inline h-3.5 w-3.5 text-cyan" />{p}
                  </button>
                ))}
              </div>
            </div>
          )}
          {data.chat.map((m) => (
            <div key={m.id} className={cn("flex gap-3", m.role === "user" && "flex-row-reverse")}>
              {m.role === "user" ? <Avatar name={user!.fullName} hue={user!.avatarHue} size={32} /> : <div className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-gradient-to-br from-cyan to-violet"><Bot className="h-4 w-4 text-white" /></div>}
              <div className={cn("max-w-[85%] rounded-2xl px-4 py-3", m.role === "user" ? "rounded-tr-sm bg-gradient-to-br from-brand/30 to-cyan/20 text-ink" : "rounded-tl-sm border border-line bg-bg2 text-ink-2")}>
                {m.role === "assistant" ? <Markdown text={m.content} /> : <p className="whitespace-pre-wrap text-sm">{m.content}</p>}
                <p className="mt-1.5 text-[10px] text-ink-4">{timeAgo(m.at)}{m.mode === "demo" && " · демо"}</p>
              </div>
            </div>
          ))}
          {busy && (
            <div className="flex gap-3">
              <div className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-gradient-to-br from-cyan to-violet"><Bot className="h-4 w-4 text-white" /></div>
              <div className="flex items-center gap-1 rounded-2xl border border-line bg-bg2 px-4 py-3">
                {[0, 1, 2].map((i) => <span key={i} className="h-2 w-2 animate-bounce rounded-full bg-cyan" style={{ animationDelay: `${i * 0.15}s` }} />)}
              </div>
            </div>
          )}
          {error && <p className="flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300"><Info className="h-4 w-4" /> {error}</p>}
          <div ref={endRef} />
        </div>
        <form onSubmit={(e) => { e.preventDefault(); send(input); }} className="flex items-end gap-2 border-t border-line p-3">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(input); } }}
            rows={1}
            maxLength={2000}
            placeholder="Сұрағыңызды жазыңыз... (Enter — жіберу)"
            className="max-h-40 min-h-[44px] flex-1 resize-none rounded-xl border border-line bg-bg2 px-4 py-3 text-sm text-ink placeholder:text-ink-4 outline-none focus:border-cyan/50"
            aria-label="Хабарлама"
          />
          <Button type="submit" size="lg" disabled={!input.trim() || busy} aria-label="Жіберу"><Send className="h-4 w-4" /></Button>
        </form>
      </Card>
    </div>
  );
}

export default function AiTeacherPage() {
  return (
    <Suspense>
      <Chat />
    </Suspense>
  );
}
