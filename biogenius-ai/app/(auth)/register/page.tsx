"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { GraduationCap, UserPlus, UserRound } from "lucide-react";
import { useStore } from "@/lib/store";
import { fieldErrors, registerSchema } from "@/lib/validation";
import { Button, DemoNotice, Field, Input, Select } from "@/components/ui";
import { cn } from "@/lib/utils";
import type { Grade } from "@/lib/types";

export default function RegisterPage() {
  const { register, mode, user, ready } = useStore();
  const router = useRouter();
  const [form, setForm] = useState({ fullName: "", email: "", password: "", confirm: "", role: "student" as "student" | "teacher", grade: "8", school: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (ready && user) router.replace("/dashboard");
  }, [ready, user, router]);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setForm((f) => ({ ...f, [k]: e.target.value }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = registerSchema.safeParse(form);
    if (!parsed.success) return setErrors(fieldErrors(parsed.error));
    setErrors({});
    setBusy(true);
    const res = await register({ ...parsed.data, grade: parsed.data.grade as Grade });
    setBusy(false);
    if (!res.ok) setErrors({ _: res.error });
  }

  return (
    <div>
      <h1 className="font-display text-3xl font-bold text-ink">Тіркелу</h1>
      <p className="mt-2 text-ink-3">BIOGENIUS AI-ға қосылып, биологияны жаңаша үйреніңіз.</p>
      <form onSubmit={submit} className="mt-6 space-y-4" noValidate>
        <div className="grid grid-cols-2 gap-2">
          {([["student", "Оқушымын", UserRound], ["teacher", "Мұғаліммін", GraduationCap]] as const).map(([r, label, I]) => (
            <button
              type="button"
              key={r}
              onClick={() => setForm((f) => ({ ...f, role: r }))}
              className={cn("flex items-center justify-center gap-2 rounded-xl border px-3 py-3 text-sm transition", form.role === r ? "border-brand/60 bg-brand/15 text-ink" : "border-line text-ink-3 hover:bg-white/5")}
              aria-pressed={form.role === r}
            >
              <I className="h-4 w-4" /> {label}
            </button>
          ))}
        </div>
        <Field label="Аты-жөні" error={errors.fullName}>
          <Input value={form.fullName} onChange={set("fullName")} placeholder="Мысалы: Айдана Серікқызы" autoComplete="name" />
        </Field>
        <Field label="Email" error={errors.email}>
          <Input type="email" value={form.email} onChange={set("email")} placeholder="name@mektep.kz" autoComplete="email" />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={form.role === "student" ? "Сынып" : "Негізгі сынып"} error={errors.grade}>
            <Select value={form.grade} onChange={set("grade")}>
              {[7, 8, 9, 10, 11].map((g) => <option key={g} value={g}>{g}-сынып</option>)}
            </Select>
          </Field>
          <Field label="Мектеп (міндетті емес)" error={errors.school}>
            <Input value={form.school} onChange={set("school")} placeholder="№ 25 мектеп" />
          </Field>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Құпиясөз" error={errors.password}>
            <Input type="password" value={form.password} onChange={set("password")} autoComplete="new-password" />
          </Field>
          <Field label="Құпиясөзді қайталаңыз" error={errors.confirm}>
            <Input type="password" value={form.confirm} onChange={set("confirm")} autoComplete="new-password" />
          </Field>
        </div>
        {errors._ && <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300">{errors._}</p>}
        <Button type="submit" size="lg" className="w-full" disabled={busy}>
          <UserPlus className="h-4 w-4" /> {busy ? "Тіркелуде..." : "Тіркелу"}
        </Button>
        {mode === "demo" && <DemoNotice>Демо режим: аккаунт тек осы браузерде жасалады.</DemoNotice>}
      </form>
      <p className="mt-4 text-center text-sm text-ink-3">
        Аккаунтыңыз бар ма? <Link href="/login" className="font-medium text-brand hover:underline">Кіру</Link>
      </p>
    </div>
  );
}
