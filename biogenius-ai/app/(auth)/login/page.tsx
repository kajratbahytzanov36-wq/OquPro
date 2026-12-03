"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { GraduationCap, LogIn, ShieldCheck, UserRound } from "lucide-react";
import { useStore } from "@/lib/store";
import { fieldErrors, loginSchema } from "@/lib/validation";
import { Button, DemoNotice, Field, Input } from "@/components/ui";
import { DEMO_PASSWORD } from "@/lib/seed";

function LoginForm() {
  const { login, demoLogin, mode, user, ready } = useStore();
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get("next") || "/dashboard";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (ready && user) router.replace(next.startsWith("/") ? next : "/dashboard");
  }, [ready, user, router, next]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = loginSchema.safeParse({ email, password });
    if (!parsed.success) return setErrors(fieldErrors(parsed.error));
    setErrors({});
    setBusy(true);
    const res = await login(parsed.data.email, parsed.data.password);
    setBusy(false);
    if (!res.ok) setErrors({ _: res.error });
  }

  return (
    <div>
      <h1 className="font-display text-3xl font-bold text-ink">Қош келдіңіз!</h1>
      <p className="mt-2 text-ink-3">Платформаға кіру үшін деректеріңізді енгізіңіз.</p>
      <form onSubmit={submit} className="mt-8 space-y-4" noValidate>
        <Field label="Email" error={errors.email}>
          <Input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@mektep.kz" />
        </Field>
        <Field label="Құпиясөз" error={errors.password}>
          <Input type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••" />
        </Field>
        {errors._ && <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300">{errors._}</p>}
        <Button type="submit" size="lg" className="w-full" disabled={busy}>
          <LogIn className="h-4 w-4" /> {busy ? "Кіру..." : "Кіру"}
        </Button>
      </form>
      <p className="mt-4 text-center text-sm text-ink-3">
        Аккаунтыңыз жоқ па? <Link href="/register" className="font-medium text-brand hover:underline">Тіркелу</Link>
      </p>

      {mode === "demo" && (
        <div className="mt-8 space-y-3 rounded-2xl border border-line bg-card/50 p-4">
          <DemoNotice>
            Демо режим: Supabase бапталмаған, сондықтан деректер тек осы браузерде сақталады. Демо аккаунттардың құпиясөзі: <b>{DEMO_PASSWORD}</b>
          </DemoNotice>
          <p className="text-sm font-medium text-ink-2">Жылдам демо кіру:</p>
          <div className="grid gap-2 sm:grid-cols-3">
            <Button variant="secondary" onClick={() => demoLogin("student")}><UserRound className="h-4 w-4" /> Оқушы</Button>
            <Button variant="secondary" onClick={() => demoLogin("teacher")}><GraduationCap className="h-4 w-4" /> Мұғалім</Button>
            <Button variant="secondary" onClick={() => demoLogin("admin")}><ShieldCheck className="h-4 w-4" /> Әкімші</Button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
