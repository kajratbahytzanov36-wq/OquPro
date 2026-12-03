import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { LogIn, UserPlus, GraduationCap, Presentation, Loader2, Database, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Logo, OrnamentDivider } from '../components/ui/Ornament';
import { GradePicker, Tabs } from '../components/ui';
import { db } from '../lib/backend';
import { seedDemo } from '../lib/demo';
import type { Role } from '../lib/types';

export default function Auth() {
  const { signIn, signUp } = useAuth();
  const toast = useToast();
  const nav = useNavigate();
  const [mode, setMode] = useState<'in' | 'up'>('in');
  const [role, setRole] = useState<Role>('student');
  const [grade, setGrade] = useState(7);
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErr('');
    if (mode === 'up' && form.name.trim().length < 2) return setErr('Аты-жөніңізді енгізіңіз');
    if (!/^\S+@\S+\.\S+$/.test(form.email)) return setErr('Email дұрыс емес');
    if (form.password.length < 6) return setErr('Құпиясөз кемінде 6 таңба болуы керек');
    setBusy(true);
    try {
      if (mode === 'in') await signIn(form.email, form.password);
      else await signUp({ ...form, role, grade: role === 'student' ? grade : null });
      toast({ kind: 'success', title: mode === 'in' ? 'Қош келдіңіз!' : 'Тіркелу сәтті өтті!' });
      nav(role === 'teacher' && mode === 'up' ? '/mugalim' : '/kabinet');
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function demo() {
    setBusy(true);
    try {
      const d = await seedDemo();
      await signIn(d.email, d.password);
      toast({ kind: 'success', title: 'Демо мұғалім кабинеті', text: `Оқушылар: oqushy1@demo.kz … (құпиясөз: demo123)` });
      nav('/mugalim');
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="container-x flex min-h-[calc(100vh-4rem)] items-center justify-center py-10">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="card w-full max-w-md p-6 sm:p-8">
        <div className="mb-6 text-center">
          <div className="flex justify-center"><Logo size={52} /></div>
          <h1 className="h-display mt-3 text-2xl">{mode === 'in' ? 'Жүйеге кіру' : 'Тіркелу'}</h1>
          <p className="mt-1 text-sm text-ivory/55">«Абаймен сөйлес, ойлан, ізден, үйрен!»</p>
        </div>
        <Tabs value={mode} onChange={(v) => { setMode(v); setErr(''); }} items={[{ value: 'in', label: 'Кіру' }, { value: 'up', label: 'Тіркелу' }]} />
        <form onSubmit={onSubmit} className="mt-5 space-y-4">
          {mode === 'up' && (
            <>
              <div className="grid grid-cols-2 gap-2">
                {([['student', 'Оқушы', GraduationCap], ['teacher', 'Мұғалім', Presentation]] as const).map(([r, label, Icon]) => (
                  <button type="button" key={r} onClick={() => setRole(r)} className={`flex flex-col items-center gap-1 rounded-xl border p-3 ${role === r ? 'border-gold bg-gold/10 text-gold' : 'border-white/10 text-ivory/70'}`}>
                    <Icon className="h-6 w-6" /> <span className="text-sm font-semibold">{label}</span>
                  </button>
                ))}
              </div>
              <div><label className="label">Аты-жөні</label><input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Мысалы: Айгерім Сапарова" /></div>
              {role === 'student' && <div><label className="label">Сыныбы</label><GradePicker value={grade} onChange={setGrade} /></div>}
            </>
          )}
          <div><label className="label">Email</label><input type="email" autoComplete="email" className="input" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@mail.kz" /></div>
          <div><label className="label">Құпиясөз</label><input type="password" autoComplete={mode === 'in' ? 'current-password' : 'new-password'} className="input" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="••••••" /></div>
          {err && <p className="rounded-lg bg-rose-500/10 px-3 py-2 text-sm text-rose-300">{err}</p>}
          <button disabled={busy} className="btn-gold w-full !py-3">
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : mode === 'in' ? <LogIn className="h-4 w-4" /> : <UserPlus className="h-4 w-4" />}
            {mode === 'in' ? 'Кіру' : 'Тіркелу'}
          </button>
        </form>
        <OrnamentDivider className="my-6" />
        <div className="flex items-start gap-2 rounded-xl bg-white/[0.03] p-3 text-xs text-ivory/55">
          <Database className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
          {db.mode === 'supabase' ? 'Деректер Supabase (PostgreSQL) базасында қауіпсіз сақталады.' : 'Демо режим: деректер осы браузерде (localStorage) сақталады. Supabase қосу үшін .env файлын баптаңыз.'}
        </div>
        {db.mode === 'local' && (
          <button onClick={demo} disabled={busy} className="btn-ghost mt-3 w-full"><Sparkles className="h-4 w-4 text-gold" /> Демо мұғалім кабинетін ашу</button>
        )}
      </motion.div>
    </div>
  );
}
