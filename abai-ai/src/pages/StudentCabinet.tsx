import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { LayoutGrid, Star, ClipboardCheck, GraduationCap, Award, Users, KeyRound, CheckCircle2, Clock, FileText, ArrowRight } from 'lucide-react';
import { PageHeader, StatCard, LoginRequired, GradePicker, Empty, Progress } from '../components/ui';
import { BarChart } from '../components/BarChart';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { db } from '../lib/backend';
import type { Assignment, ClassRoom, Essay, Result } from '../lib/types';
import { fmtDate, fmtDuration } from '../lib/util';
import { levelFromPoints } from '../lib/achievements';
import { gradeLabel } from '../lib/grading';


export function assignmentLink(a: Assignment) {
  if (a.kind === 'lesson') return `/sabaq/${a.refId}`;
  if (a.kind === 'essay') return '/esse';
  return `/test/${a.refId}?a=${a.id}`;
}

export default function StudentCabinet() {
  const { user, stats, updateProfile } = useAuth();
  const toast = useToast();
  const [results, setResults] = useState<Result[]>([]);
  const [classes, setClasses] = useState<ClassRoom[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [essays, setEssays] = useState<Essay[]>([]);
  const [code, setCode] = useState('');

  const load = useCallback(async () => {
    if (!user) return;
    const [r, c, e] = await Promise.all([db.listResults([user.id]), db.listStudentClasses(user.id), db.listEssays(user.id)]);
    setResults(r); setClasses(c); setEssays(e);
    setAssignments(await db.listAssignments(c.map((x) => x.id)));
  }, [user]);
  useEffect(() => { load(); }, [load]);

  if (!user) return (<><PageHeader icon={LayoutGrid} title="Оқушы кабинеті" crumbs={[{ label: 'Кабинет' }]} /><div className="container-x py-10"><LoginRequired /></div></>);
  if (user.role === 'teacher') return (<><PageHeader icon={LayoutGrid} title="Оқушы кабинеті" /><div className="container-x py-10"><Empty title="Сіз мұғалім ретінде кірдіңіз" action={<Link to="/mugalim" className="btn-gold">Мұғалім кабинеті</Link>} /></div></>);

  const lvl = levelFromPoints(user.points);
  const avg = results.length ? Math.round(results.reduce((s, r) => s + r.percent, 0) / results.length) : 0;
  const doneAssign = (a: Assignment) => a.kind === 'lesson' ? stats?.lessonsDone.includes(a.refId) : results.some((r) => r.assignmentId === a.id || (a.kind !== 'essay' && r.testId === a.refId));

  async function join() {
    try {
      const c = await db.joinClassByCode(user!.id, code);
      toast({ kind: 'success', title: `«${c.name}» сыныбына қосылдыңыз` });
      setCode('');
      load();
    } catch (e) { toast({ kind: 'error', title: (e as Error).message }); }
  }

  return (
    <>
      <PageHeader icon={LayoutGrid} title={`Сәлем, ${user.name.split(' ')[0]}!`} subtitle={`${user.grade ?? '—'}-сынып · ${lvl.name} (${lvl.level}-деңгей)`} crumbs={[{ label: 'Оқушы кабинеті' }]}>
        <Link to={`/synyp/${user.grade ?? 7}`} className="btn-gold"><GraduationCap className="h-4 w-4" /> Сабақтарым</Link>
      </PageHeader>
      <div className="container-x space-y-8 py-8">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatCard icon={Star} label="Ұпай" value={user.points} hint={lvl.next ? `Келесі деңгейге: ${lvl.next - user.points}` : 'Ең жоғары деңгей'} />
          <StatCard icon={ClipboardCheck} label="Тест / орташа" value={`${results.length} / ${avg}%`} />
          <StatCard icon={GraduationCap} label="Аяқталған сабақ" value={stats?.lessonsDone.length ?? 0} />
          <StatCard icon={Award} label="Жетістіктер" value={user.achievements.length} />
        </div>

        <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
          <div className="card p-5">
            <h2 className="mb-4 font-serif text-xl font-semibold">Тапсырмалар</h2>
            {!assignments.length ? <p className="text-sm text-ivory/55">Мұғалім әлі тапсырма берген жоқ. Сыныпқа қосылу үшін мұғалімнен код сұраңыз.</p> : (
              <ul className="space-y-2">
                {assignments.map((a) => {
                  const ok = doneAssign(a);
                  return (
                    <li key={a.id}>
                      <Link to={assignmentLink(a)} className="flex items-center gap-3 rounded-xl border border-white/10 p-3 hover:border-gold/40">
                        {ok ? <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" /> : <Clock className="h-5 w-5 shrink-0 text-amber-300" />}
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-medium">{a.title}</p>
                          <p className="text-xs text-ivory/50">{classes.find((c) => c.id === a.classId)?.name} · {a.dueDate ? `мерзімі: ${fmtDate(a.dueDate)}` : 'мерзімсіз'}{a.note ? ` · ${a.note}` : ''}</p>
                        </div>
                        <ArrowRight className="h-4 w-4 text-gold" />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
          <div className="space-y-4">
            <div className="card p-5">
              <h2 className="mb-3 flex items-center gap-2 font-serif text-lg font-semibold"><Users className="h-5 w-5 text-gold" /> Менің сыныптарым</h2>
              {classes.map((c) => <p key={c.id} className="rounded-lg bg-white/[0.03] px-3 py-2 text-sm">{c.name} · {c.grade}-сынып</p>)}
              <div className="mt-3 flex gap-2">
                <input value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="Сынып коды" className="input !py-2 uppercase tracking-widest" maxLength={6} />
                <button onClick={join} disabled={code.length < 6} className="btn-gold !py-2"><KeyRound className="h-4 w-4" /> Қосылу</button>
              </div>
            </div>
            <div className="card p-5">
              <p className="mb-2 text-sm font-semibold">Сыныбымды өзгерту</p>
              <GradePicker value={user.grade ?? 7} onChange={(g) => updateProfile({ grade: g })} />
              <p className="mt-2 text-xs text-ivory/45">AI жауаптары мен сабақтар таңдалған сыныпқа бейімделеді.</p>
            </div>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <div className="card p-5">
            <BarChart title="Соңғы тест нәтижелері (%)" data={[...results].slice(0, 10).reverse().map((r, i) => ({ label: `${i + 1}`, value: r.percent, hint: r.testTitle }))} />
          </div>
          <div className="card p-5">
            <h2 className="mb-3 font-serif text-lg font-semibold">Деңгей прогресі</h2>
            <p className="text-sm text-ivory/60">{lvl.name} → {lvl.next ? levelFromPoints(lvl.next).name : '—'}</p>
            {lvl.next && <Progress value={user.points - lvl.current} max={lvl.next - lvl.current} className="mt-2" />}
            <div className="mt-4 grid grid-cols-2 gap-2 text-sm">
              {[['Сұхбат', stats?.chats ?? 0], ['Қара сөз оқылды', stats?.qaraRead.length ?? 0], ['Өлең оқылды', stats?.poemsRead.length ?? 0], ['Жазба жұмыс', essays.length]].map(([k, v]) => (
                <div key={k as string} className="rounded-lg bg-white/[0.03] p-3"><p className="text-xs text-ivory/50">{k}</p><p className="text-lg font-bold">{v}</p></div>
              ))}
            </div>
            <Link to="/jetistikter" className="btn-ghost mt-4 w-full">Жетістіктерім</Link>
          </div>
        </div>

        <div className="card overflow-x-auto p-5">
          <h2 className="mb-4 font-serif text-xl font-semibold">Нәтижелер тарихы</h2>
          {!results.length ? <p className="text-sm text-ivory/55">Әлі тест тапсырмадыңыз. <Link to="/test" className="text-gold">Тест тапсыру →</Link></p> : (
            <table className="w-full min-w-[560px] text-sm">
              <thead><tr className="border-b border-white/10 text-left text-xs uppercase tracking-wider text-ivory/45"><th className="py-2">Тест</th><th>Санат</th><th className="text-right">Ұпай</th><th className="text-right">%</th><th className="text-right">Уақыт</th><th className="text-right">Күні</th></tr></thead>
              <tbody>
                {results.map((r) => (
                  <tr key={r.id} className="border-b border-white/5">
                    <td className="py-2.5 font-medium">{r.testTitle}</td><td className="text-ivory/60">{r.category}</td>
                    <td className="text-right tabular-nums">{r.score}/{r.maxScore}</td>
                    <td className={`text-right font-semibold tabular-nums ${gradeLabel(r.percent).color}`}>{r.percent}%</td>
                    <td className="text-right tabular-nums text-ivory/60">{fmtDuration(r.durationSec)}</td>
                    <td className="text-right text-ivory/60">{fmtDate(r.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {essays.length > 0 && (
          <div className="card p-5">
            <h2 className="mb-4 flex items-center gap-2 font-serif text-xl font-semibold"><FileText className="h-5 w-5 text-gold" /> Жазба жұмыстарым</h2>
            <div className="grid gap-2 md:grid-cols-2">
              {essays.map((e) => {
                const sc = e.feedback ? Object.values(e.feedback.scores).reduce((a, b) => a + b, 0) : null;
                return (
                  <details key={e.id} className="rounded-xl border border-white/10 p-3">
                    <summary className="cursor-pointer"><span className="font-medium">{e.title}</span> <span className="text-xs text-ivory/50">· {fmtDate(e.createdAt)}{sc !== null ? ` · ${sc}/25` : ''}</span></summary>
                    <p className="mt-2 whitespace-pre-line text-sm text-ivory/70">{e.content}</p>
                    {e.feedback && <p className="mt-2 rounded-lg bg-gold/5 p-2 text-sm text-gold-light">{e.feedback.summary}</p>}
                  </details>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </>
  );
}
