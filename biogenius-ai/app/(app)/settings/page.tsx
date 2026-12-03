"use client";
import { useEffect, useState } from "react";
import { Bot, Database, Globe, RotateCcw, Save, Settings, ShieldCheck, User, Users } from "lucide-react";
import { useStore } from "@/lib/store";
import { LANGS, useT } from "@/lib/i18n";
import { fieldErrors, profileSchema } from "@/lib/validation";
import { GRADES, type Grade, type Role } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Avatar, Badge, Button, Card, Field, Input, PageHeader, Select } from "@/components/ui";
import { useConfirm } from "@/components/confirm";

const ROLE_LABEL: Record<Role, string> = { student: "Оқушы", teacher: "Мұғалім", admin: "Әкімші" };

export default function SettingsPage() {
  const ask = useConfirm();
  const { user, db, mode, updateProfile, setLang, resetDemo, setUserRole, joinClass } = useStore();
  const t = useT();
  const [f, setF] = useState({ fullName: user?.fullName ?? "", grade: String(user?.grade ?? 8), school: user?.school ?? "" });
  const [hue, setHue] = useState(user?.avatarHue ?? 160);
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [saved, setSaved] = useState(false);
  const [health, setHealth] = useState<{ ai: string; supabase: string } | null>(null);
  const [code, setCode] = useState("");
  const [codeMsg, setCodeMsg] = useState<string | null>(null);

  useEffect(() => { fetch("/api/health").then((r) => r.json()).then(setHealth).catch(() => setHealth(null)); }, []);
  if (!user) return null;

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    const r = profileSchema.safeParse(f);
    if (!r.success) return setErrs(fieldErrors(r.error));
    setErrs({});
    updateProfile({ fullName: r.data.fullName, grade: r.data.grade as Grade, school: r.data.school || undefined, avatarHue: hue });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader title={t("nav.settings")} subtitle="Профиль, тіл, қосылған қызметтер және деректер" icon={<Settings className="h-7 w-7" />} color="#94A3B8" />
      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <h2 className="mb-4 flex items-center gap-2 font-display text-lg font-semibold text-ink"><User className="h-5 w-5 text-brand" /> Профиль</h2>
          <form onSubmit={save} className="space-y-4">
            <div className="flex items-center gap-4">
              <Avatar name={f.fullName || user.fullName} hue={hue} size={56} />
              <label className="flex-1 text-sm text-ink-2">Аватар түсі
                <input type="range" min={0} max={359} value={hue} onChange={(e) => setHue(Number(e.target.value))} className="mt-1 w-full" style={{ accentColor: `hsl(${hue} 70% 55%)` }} />
              </label>
            </div>
            <Field label="Аты-жөні" error={errs.fullName}><Input value={f.fullName} onChange={(e) => setF({ ...f, fullName: e.target.value })} /></Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label={user.role === "student" ? "Сынып" : "Негізгі сынып"} error={errs.grade}><Select value={f.grade} onChange={(e) => setF({ ...f, grade: e.target.value })}>{GRADES.map((g) => <option key={g} value={g}>{g}-сынып</option>)}</Select></Field>
              <Field label="Рөлі"><Input value={ROLE_LABEL[user.role]} disabled /></Field>
            </div>
            <Field label="Мектеп" error={errs.school}><Input value={f.school} onChange={(e) => setF({ ...f, school: e.target.value })} placeholder="№ 1 мектеп-гимназия" /></Field>
            <Field label="Email"><Input value={user.email} disabled /></Field>
            <Button type="submit"><Save className="h-4 w-4" /> {saved ? "Сақталды ✓" : "Сақтау"}</Button>
          </form>
        </Card>

        <div className="space-y-5">
          <Card>
            <h2 className="mb-3 flex items-center gap-2 font-display text-lg font-semibold text-ink"><Globe className="h-5 w-5 text-cyan" /> Интерфейс тілі</h2>
            <div className="grid grid-cols-3 gap-2">
              {LANGS.map((l) => (
                <button key={l.id} onClick={() => setLang(l.id)} className={cn("rounded-xl border px-3 py-2 text-sm", db.lang === l.id ? "border-cyan bg-cyan/15 text-ink" : "border-line text-ink-3 hover:text-ink")}>{l.label}</button>
              ))}
            </div>
            <p className="mt-2 text-xs text-ink-4">Навигация мен негізгі элементтер аударылады. Оқу мазмұны әзірге қазақ тілінде; аударма құрылымы (lib/i18n.ts) орыс және ағылшын тілдеріне дайын.</p>
          </Card>

          <Card>
            <h2 className="mb-3 flex items-center gap-2 font-display text-lg font-semibold text-ink"><ShieldCheck className="h-5 w-5 text-brand" /> Қызметтер күйі</h2>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start gap-3">
                <Database className="mt-0.5 h-4 w-4 text-ink-3" />
                <div className="flex-1">
                  <p className="text-ink">Дерекқор</p>
                  <p className="text-xs text-ink-4">{mode === "supabase" ? "Supabase-ке қосылған: деректер серверде сақталады." : "Supabase бапталмаған: деректер тек осы браузерде (localStorage) сақталады."}</p>
                </div>
                <Badge color={mode === "supabase" ? "#20C997" : "#F5B940"}>{mode === "supabase" ? "Supabase" : "Демо"}</Badge>
              </li>
              <li className="flex items-start gap-3">
                <Bot className="mt-0.5 h-4 w-4 text-ink-3" />
                <div className="flex-1">
                  <p className="text-ink">BIO AI</p>
                  <p className="text-xs text-ink-4">{health === null ? "Тексерілуде..." : health.ai === "live" ? "Серверде AI кілті бапталған: нақты модель жауап береді." : "AI кілті бапталмаған: платформа материалдарына негізделген демо-ассистент жұмыс істейді."}</p>
                </div>
                <Badge color={health?.ai === "live" ? "#20C997" : "#F5B940"}>{health?.ai === "live" ? "Қосулы" : "Демо"}</Badge>
              </li>
            </ul>
          </Card>

          {user.role === "student" && (
            <Card>
              <h2 className="mb-3 flex items-center gap-2 font-display text-lg font-semibold text-ink"><Users className="h-5 w-5 text-violet" /> Сыныпқа қосылу</h2>
              <form className="flex gap-2" onSubmit={async (e) => { e.preventDefault(); const r = await joinClass(code); setCodeMsg(r.ok ? "Сыныпқа қосылдыңыз!" : r.error ?? "Қате"); if (r.ok) setCode(""); }}>
                <Input value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="Мұғалім берген код" maxLength={8} className="font-mono uppercase tracking-widest" aria-label="Сынып коды" />
                <Button type="submit" disabled={code.trim().length < 4}>Қосылу</Button>
              </form>
              {codeMsg && <p className="mt-2 text-sm text-ink-2">{codeMsg}</p>}
              <p className="mt-2 text-xs text-ink-4">Сыныптарым: {db.classes.filter((c) => c.studentIds.includes(user.id)).map((c) => c.name).join(", ") || "жоқ"}</p>
            </Card>
          )}

          {mode === "demo" && (
            <Card>
              <h2 className="mb-2 flex items-center gap-2 font-display text-lg font-semibold text-ink"><RotateCcw className="h-5 w-5 text-amber-300" /> Демо деректер</h2>
              <p className="mb-3 text-sm text-ink-3">Барлық жергілікті өзгерістерді өшіріп, бастапқы демо деректерді қалпына келтіреді. Сіз жүйеден шығасыз.</p>
              <Button variant="danger" onClick={() => ask("Барлық жергілікті деректер өшіріліп, демо қалпына келтірілсін бе?", () => resetDemo())}><RotateCcw className="h-4 w-4" /> Демоны қалпына келтіру</Button>
            </Card>
          )}
        </div>
      </div>

      {user.role === "admin" && (
        <Card className="mt-5 overflow-x-auto">
          <h2 className="mb-3 flex items-center gap-2 font-display text-lg font-semibold text-ink"><ShieldCheck className="h-5 w-5 text-red-300" /> Әкімші: пайдаланушылар рөлдері</h2>
          <table className="w-full min-w-[560px] text-sm">
            <thead><tr className="border-b border-line text-left text-ink-3"><th className="py-2 pr-3 font-medium">Пайдаланушы</th><th className="pr-3 font-medium">Email</th><th className="pr-3 font-medium">Сынып</th><th className="font-medium">Рөлі</th></tr></thead>
            <tbody>
              {db.users.map((u) => (
                <tr key={u.id} className="border-b border-line/50 text-ink-2">
                  <td className="py-2 pr-3"><span className="flex items-center gap-2"><Avatar name={u.fullName} hue={u.avatarHue} size={26} />{u.fullName}</span></td>
                  <td className="pr-3 text-ink-3">{u.email}</td>
                  <td className="pr-3">{u.grade}</td>
                  <td>
                    <Select value={u.role} disabled={u.id === user.id} onChange={(e) => setUserRole(u.id, e.target.value as Role)} className="!w-auto !py-1.5" aria-label={`${u.fullName} рөлі`}>
                      {(Object.keys(ROLE_LABEL) as Role[]).map((r) => <option key={r} value={r}>{ROLE_LABEL[r]}</option>)}
                    </Select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-2 text-xs text-ink-4">Өз рөліңізді өзгерте алмайсыз. Supabase режимінде рөлді тек әкімші өзгерте алады (дерекқор деңгейінде тексеріледі).</p>
        </Card>
      )}
    </div>
  );
}
