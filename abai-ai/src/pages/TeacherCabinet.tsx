import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Presentation, Users, Plus, Trash2, Copy, UserPlus, ClipboardList, FilePlus2, BarChart3, Download, Pencil, Star, TrendingUp, ClipboardCheck } from 'lucide-react';
import { PageHeader, Tabs, LoginRequired, Empty, Modal, StatCard } from '../components/ui';
import { BarChart } from '../components/BarChart';
import { TestBuilder } from '../components/TestBuilder';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { db } from '../lib/backend';
import type { Assignment, AssignmentKind, ClassRoom, Profile, Result, TestDef } from '../lib/types';
import { builtinTests } from '../data/tests';
import { curriculum } from '../data/curriculum';
import { downloadFile, fmtDate, toCSV } from '../lib/util';
import { gradeLabel } from '../lib/grading';
import { testTitleSync } from '../lib/testLookup';

type Tab = 'classes' | 'assign' | 'tests' | 'stats';

export default function TeacherCabinet() {
  const { user } = useAuth();
  const toast = useToast();
  const [tab, setTab] = useState<Tab>('classes');
  const [classes, setClasses] = useState<ClassRoom[]>([]);
  const [students, setStudents] = useState<Record<string, Profile[]>>({});
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [tests, setTests] = useState<TestDef[]>([]);
  const [results, setResults] = useState<Result[]>([]);
  const [newClass, setNewClass] = useState({ name: '', grade: 8 });
  const [addEmail, setAddEmail] = useState<Record<string, string>>({});
  const [editing, setEditing] = useState<TestDef | null | 'new'>(null);
  const [assignOpen, setAssignOpen] = useState(false);
  const [statClass, setStatClass] = useState('');

  const load = useCallback(async () => {
    if (!user || user.role !== 'teacher') return;
    const cls = await db.listTeacherClasses(user.id);
    setClasses(cls);
    const st: Record<string, Profile[]> = {};
    await Promise.all(cls.map(async (c) => { st[c.id] = await db.listClassStudents(c.id); }));
    setStudents(st);
    setAssignments(await db.listAssignments(cls.map((c) => c.id)));
    setTests(await db.listCustomTests(user.id));
    const ids = Array.from(new Set(Object.values(st).flat().map((s) => s.id)));
    setResults(await db.listResults(ids));
    setStatClass((s) => s || cls[0]?.id || '');
  }, [user]);
  useEffect(() => { load(); }, [load]);

  if (!user) return (<><PageHeader icon={Presentation} title="Мұғалім кабинеті" crumbs={[{ label: 'Мұғалім' }]} /><div className="container-x py-10"><LoginRequired text="Мұғалім ретінде тіркеліп немесе кіріп, сынып құрыңыз." /></div></>);
  if (user.role !== 'teacher') return (<><PageHeader icon={Presentation} title="Мұғалім кабинеті" /><div className="container-x py-10"><Empty title="Бұл бөлім мұғалімдерге арналған" text="Сіз оқушы ретінде кірдіңіз." action={<Link to="/kabinet" className="btn-gold">Оқушы кабинеті</Link>} /></div></>);

  const allStudents = Array.from(new Map(Object.values(students).flat().map((s) => [s.id, s])).values());
  const avgAll = results.length ? Math.round(results.reduce((s, r) => s + r.percent, 0) / results.length) : 0;

  async function createClass() {
    if (!newClass.name.trim()) return toast({ kind: 'error', title: 'Сынып атауын жазыңыз' });
    await db.createClass(user!.id, newClass.name.trim(), newClass.grade);
    setNewClass({ name: '', grade: newClass.grade });
    toast({ kind: 'success', title: 'Сынып құрылды' });
    load();
  }

  async function addStudent(classId: string) {
    try {
      const p = await db.addStudentByEmail(classId, addEmail[classId] || '');
      toast({ kind: 'success', title: `${p.name} сыныпқа қосылды` });
      setAddEmail({ ...addEmail, [classId]: '' });
      load();
    } catch (e) { toast({ kind: 'error', title: (e as Error).message }); }
  }

  return (
    <>
      <PageHeader icon={Presentation} title="Мұғалім кабинеті" subtitle={`${user.name} · сыныптар, тапсырмалар, тест құрастыру және үлгерім статистикасы`} crumbs={[{ label: 'Мұғалім кабинеті' }]} />
      <div className="container-x space-y-6 py-8">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatCard icon={Users} label="Сыныптар / оқушылар" value={`${classes.length} / ${allStudents.length}`} />
          <StatCard icon={ClipboardList} label="Тапсырмалар" value={assignments.length} />
          <StatCard icon={FilePlus2} label="Менің тесттерім" value={tests.length} />
          <StatCard icon={TrendingUp} label="Орташа үлгерім" value={`${avgAll}%`} hint={`${results.length} нәтиже`} />
        </div>

        <Tabs value={tab} onChange={setTab} items={[{ value: 'classes', label: 'Сыныптар' }, { value: 'assign', label: 'Тапсырмалар' }, { value: 'tests', label: 'Тест құрастыру' }, { value: 'stats', label: 'Статистика және есеп' }]} />

        {tab === 'classes' && (
          <div className="space-y-4">
            <div className="card flex flex-col gap-3 p-5 sm:flex-row sm:items-end">
              <div className="flex-1"><label className="label">Жаңа сынып атауы</label><input className="input" value={newClass.name} onChange={(e) => setNewClass({ ...newClass, name: e.target.value })} placeholder="Мысалы: 7 «А» сынып" /></div>
              <div><label className="label">Сынып</label><select className="input" value={newClass.grade} onChange={(e) => setNewClass({ ...newClass, grade: Number(e.target.value) })}>{[5, 6, 7, 8, 9, 10, 11].map((g) => <option key={g} value={g}>{g}</option>)}</select></div>
              <button onClick={createClass} className="btn-gold"><Plus className="h-4 w-4" /> Сынып құру</button>
            </div>
            {!classes.length && <Empty icon={Users} title="Әлі сынып жоқ" text="Сынып құрып, оқушыларға кодты беріңіз — олар кабинетінде код арқылы қосылады." />}
            {classes.map((c) => (
              <div key={c.id} className="card p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="font-serif text-xl font-semibold">{c.name}</h3>
                    <p className="text-sm text-ivory/55">{c.grade}-сынып · {students[c.id]?.length ?? 0} оқушы · құрылды {fmtDate(c.createdAt)}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={() => { navigator.clipboard?.writeText(c.code); toast({ kind: 'info', title: 'Код көшірілді', text: c.code }); }} className="flex items-center gap-2 rounded-xl border border-gold/40 bg-gold/10 px-3 py-2 font-mono text-lg font-bold tracking-[0.25em] text-gold">
                      {c.code} <Copy className="h-4 w-4" />
                    </button>
                    <button onClick={async () => { if (confirm(`«${c.name}» сыныбын жою керек пе?`)) { await db.deleteClass(c.id); load(); } }} className="btn-danger !px-3"><Trash2 className="h-4 w-4" /></button>
                  </div>
                </div>
                <div className="mt-4 flex gap-2">
                  <input className="input !py-2" type="email" placeholder="Оқушының email-і" value={addEmail[c.id] || ''} onChange={(e) => setAddEmail({ ...addEmail, [c.id]: e.target.value })} />
                  <button onClick={() => addStudent(c.id)} className="btn-ghost shrink-0"><UserPlus className="h-4 w-4 text-gold" /> Қосу</button>
                </div>
                {(students[c.id]?.length ?? 0) > 0 && (
                  <div className="mt-4 overflow-x-auto">
                    <table className="w-full min-w-[480px] text-sm">
                      <thead><tr className="border-b border-white/10 text-left text-xs uppercase tracking-wider text-ivory/45"><th className="py-2">Оқушы</th><th>Email</th><th className="text-right">Ұпай</th><th className="text-right">Тест</th><th className="text-right">Орташа</th><th /></tr></thead>
                      <tbody>
                        {students[c.id].map((s) => {
                          const rs = results.filter((r) => r.userId === s.id);
                          const avg = rs.length ? Math.round(rs.reduce((a, r) => a + r.percent, 0) / rs.length) : null;
                          return (
                            <tr key={s.id} className="border-b border-white/5">
                              <td className="py-2 font-medium">{s.name}</td><td className="text-ivory/55">{s.email}</td>
                              <td className="text-right tabular-nums"><Star className="mr-1 inline h-3 w-3 text-gold" />{s.points}</td>
                              <td className="text-right tabular-nums">{rs.length}</td>
                              <td className={`text-right font-semibold tabular-nums ${avg !== null ? gradeLabel(avg).color : 'text-ivory/40'}`}>{avg !== null ? `${avg}%` : '—'}</td>
                              <td className="text-right"><button onClick={async () => { await db.removeStudent(c.id, s.id); load(); }} className="p-1 text-ivory/40 hover:text-rose-300" title="Сыныптан шығару"><Trash2 className="h-4 w-4" /></button></td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {tab === 'assign' && (
          <div className="space-y-4">
            <button disabled={!classes.length} onClick={() => setAssignOpen(true)} className="btn-gold"><Plus className="h-4 w-4" /> Тапсырма беру</button>
            {!classes.length && <p className="text-sm text-ivory/55">Алдымен сынып құрыңыз.</p>}
            {assignments.map((a) => {
              const cls = classes.find((c) => c.id === a.classId);
              const st = students[a.classId] || [];
              const doneBy = st.filter((s) => results.some((r) => r.userId === s.id && (r.assignmentId === a.id || r.testId === a.refId || r.testId === `lesson-${a.refId}`)));
              return (
                <div key={a.id} className="card flex flex-wrap items-center gap-4 p-4">
                  <ClipboardCheck className="h-6 w-6 text-gold" />
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold">{a.title}</p>
                    <p className="text-xs text-ivory/55">{cls?.name} · {kindLabel[a.kind]} · {a.dueDate ? `мерзімі ${fmtDate(a.dueDate)}` : 'мерзімсіз'}{a.note ? ` · ${a.note}` : ''}</p>
                  </div>
                  <span className="chip">Орындады: {doneBy.length}/{st.length}</span>
                  <button onClick={async () => { await db.deleteAssignment(a.id); load(); }} className="p-2 text-ivory/40 hover:text-rose-300"><Trash2 className="h-4 w-4" /></button>
                </div>
              );
            })}
            <AssignModal open={assignOpen} onClose={() => setAssignOpen(false)} classes={classes} tests={tests} onCreate={async (a) => { await db.createAssignment({ ...a, teacherId: user.id }); toast({ kind: 'success', title: 'Тапсырма берілді' }); setAssignOpen(false); load(); }} />
          </div>
        )}

        {tab === 'tests' && (
          editing ? (
            <TestBuilder initial={editing === 'new' ? undefined : editing} authorId={user.id} onCancel={() => setEditing(null)}
              onSave={async (t) => { await db.saveCustomTest({ ...t, authorId: user.id }); toast({ kind: 'success', title: 'Тест сақталды' }); setEditing(null); load(); }} />
          ) : (
            <div className="space-y-4">
              <button onClick={() => setEditing('new')} className="btn-gold"><FilePlus2 className="h-4 w-4" /> Жаңа тест құрастыру</button>
              {!tests.length && <Empty icon={FilePlus2} title="Әлі тест құрастырылмаған" text="6 түрлі сұрақ: бір/бірнеше жауап, сәйкестендіру, бос орын, дұрыс/бұрыс, мәтін талдау. Уақыт шегін де қоюға болады." />}
              <div className="grid gap-3 md:grid-cols-2">
                {tests.map((t) => (
                  <div key={t.id} className="card p-5">
                    <p className="font-serif text-lg font-semibold">{t.title}</p>
                    <p className="text-sm text-ivory/55">{t.grade}-сынып · {t.questions.length} сұрақ{t.timeLimitSec ? ` · ${t.timeLimitSec / 60} мин` : ''}</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <button onClick={() => setEditing(t)} className="btn-ghost !py-1.5 text-xs"><Pencil className="h-3.5 w-3.5" /> Өңдеу</button>
                      <Link to={`/test/${t.id}`} className="btn-ghost !py-1.5 text-xs">Ашу</Link>
                      <button onClick={async () => { if (confirm('Тестті жою керек пе?')) { await db.deleteCustomTest(t.id); load(); } }} className="btn-danger !py-1.5 text-xs"><Trash2 className="h-3.5 w-3.5" /></button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )
        )}

        {tab === 'stats' && <Stats classes={classes} students={students} results={results} assignments={assignments} classId={statClass} setClassId={setStatClass} />}
      </div>
    </>
  );
}

const kindLabel: Record<AssignmentKind, string> = { lesson: 'Сабақ', test: 'Тест', 'custom-test': 'Мұғалім тесті', essay: 'Эссе' };

function AssignModal({ open, onClose, classes, tests, onCreate }: {
  open: boolean; onClose: () => void; classes: ClassRoom[]; tests: TestDef[];
  onCreate: (a: Omit<Assignment, 'id' | 'createdAt' | 'teacherId'>) => Promise<void>;
}) {
  const [classId, setClassId] = useState('');
  const [kind, setKind] = useState<AssignmentKind>('test');
  const [refId, setRefId] = useState('');
  const [due, setDue] = useState('');
  const [note, setNote] = useState('');
  const cls = classes.find((c) => c.id === (classId || classes[0]?.id));
  const options = useMemo(() => {
    if (kind === 'test') return builtinTests.map((t) => ({ id: t.id, title: t.title }));
    if (kind === 'custom-test') return tests.map((t) => ({ id: t.id, title: t.title }));
    if (kind === 'lesson') return curriculum.filter((l) => !cls || l.grade === cls.grade).map((l) => ({ id: l.id, title: `${l.grade}-сынып: ${l.title}` }));
    return [{ id: 'essay', title: 'Эссе жазу (тақырыпты ескертпеде көрсетіңіз)' }];
  }, [kind, tests, cls]);
  const ref = refId && options.some((o) => o.id === refId) ? refId : options[0]?.id || '';

  return (
    <Modal open={open} onClose={onClose} title="Тапсырма беру">
      <div className="space-y-3">
        <div><label className="label">Сынып</label><select className="input" value={cls?.id || ''} onChange={(e) => setClassId(e.target.value)}>{classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
        <div><label className="label">Түрі</label><select className="input" value={kind} onChange={(e) => { setKind(e.target.value as AssignmentKind); setRefId(''); }}>{Object.entries(kindLabel).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>
        <div><label className="label">Мазмұны</label><select className="input" value={ref} onChange={(e) => setRefId(e.target.value)}>{options.map((o) => <option key={o.id} value={o.id}>{o.title}</option>)}</select>
          {!options.length && <p className="mt-1 text-xs text-amber-300">Алдымен «Тест құрастыру» бөлімінде тест жасаңыз.</p>}</div>
        <div><label className="label">Мерзімі</label><input type="date" className="input" value={due} onChange={(e) => setDue(e.target.value)} /></div>
        <div><label className="label">Ескертпе</label><input className="input" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Оқушыларға нұсқау" /></div>
        <button disabled={!ref || !cls} onClick={() => onCreate({
          classId: cls!.id, kind, refId: ref, dueDate: due || null, note: note || undefined,
          title: options.find((o) => o.id === ref)?.title || testTitleSync(ref) || 'Тапсырма',
        })} className="btn-gold w-full">Тапсырманы жіберу</button>
      </div>
    </Modal>
  );
}

function Stats({ classes, students, results, assignments, classId, setClassId }: {
  classes: ClassRoom[]; students: Record<string, Profile[]>; results: Result[]; assignments: Assignment[]; classId: string; setClassId: (id: string) => void;
}) {
  const cls = classes.find((c) => c.id === classId);
  if (!cls) return <Empty icon={BarChart3} title="Статистика үшін сынып құрыңыз" />;
  const st = students[cls.id] || [];
  const rs = results.filter((r) => st.some((s) => s.id === r.userId));
  const byStudent = st.map((s) => {
    const mine = rs.filter((r) => r.userId === s.id);
    return { s, count: mine.length, avg: mine.length ? Math.round(mine.reduce((a, r) => a + r.percent, 0) / mine.length) : 0, best: mine.reduce((m, r) => Math.max(m, r.percent), 0) };
  }).sort((a, b) => b.avg - a.avg);
  const byTest = Array.from(new Set(rs.map((r) => r.testTitle))).map((title) => {
    const t = rs.filter((r) => r.testTitle === title);
    return { title, avg: Math.round(t.reduce((a, r) => a + r.percent, 0) / t.length), n: t.length };
  });
  const dist = [5, 4, 3, 2].map((mark) => ({ mark, n: rs.filter((r) => gradeLabel(r.percent).mark === mark).length }));
  const classAvg = rs.length ? Math.round(rs.reduce((a, r) => a + r.percent, 0) / rs.length) : 0;
  const quality = rs.length ? Math.round((rs.filter((r) => r.percent >= 65).length / rs.length) * 100) : 0;
  const success = rs.length ? Math.round((rs.filter((r) => r.percent >= 40).length / rs.length) * 100) : 0;

  function exportCSV() {
    const rows: (string | number)[][] = [
      ['ABAI AI — үлгерім есебі'], ['Сынып', cls!.name], ['Күні', fmtDate(new Date().toISOString())], [],
      ['Оқушы', 'Email', 'Ұпай', 'Тест саны', 'Орташа %', 'Ең жоғары %', 'Баға'],
      ...byStudent.map((b) => [b.s.name, b.s.email, b.s.points, b.count, b.avg, b.best, b.count ? gradeLabel(b.avg).mark : '—']),
      [], ['Тест', 'Орташа %', 'Тапсырғандар'], ...byTest.map((b) => [b.title, b.avg, b.n]),
      [], ['Барлық нәтижелер'], ['Оқушы', 'Тест', 'Ұпай', 'Макс', '%', 'Уақыт (сек)', 'Күні'],
      ...rs.map((r) => [st.find((s) => s.id === r.userId)?.name || '', r.testTitle, r.score, r.maxScore, r.percent, r.durationSec, fmtDate(r.createdAt)]),
      [], ['Сапа %', quality], ['Үлгерім %', success], ['Тапсырмалар', assignments.filter((a) => a.classId === cls!.id).length],
    ];
    downloadFile(`abai-ai-esep-${cls!.name.replace(/\s+/g, '_')}.csv`, toCSV(rows));
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <select className="input max-w-xs" value={cls.id} onChange={(e) => setClassId(e.target.value)}>{classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
        <button onClick={exportCSV} className="btn-gold"><Download className="h-4 w-4" /> Есепті жүктеу (CSV / Excel)</button>
        <button onClick={() => window.print()} className="btn-ghost">Басып шығару / PDF</button>
      </div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard icon={TrendingUp} label="Орташа балл" value={`${classAvg}%`} />
        <StatCard icon={Star} label="Білім сапасы (4–5)" value={`${quality}%`} />
        <StatCard icon={ClipboardCheck} label="Үлгерім (3–5)" value={`${success}%`} />
        <StatCard icon={Users} label="Нәтижелер саны" value={rs.length} />
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="card p-5"><BarChart title="Оқушылардың орташа нәтижесі (%)" data={byStudent.map((b) => ({ label: b.s.name.split(' ')[0], value: b.avg, hint: `${b.count} тест` }))} /></div>
        <div className="card p-5"><BarChart title="Тесттер бойынша орташа нәтиже (%)" data={byTest.map((b, i) => ({ label: `${i + 1}`, value: b.avg, hint: b.title }))} /></div>
      </div>
      <div className="card p-5">
        <p className="mb-3 text-sm font-semibold">Бағалар үлестірімі</p>
        <div className="grid grid-cols-4 gap-2">
          {dist.map((d) => (
            <div key={d.mark} className="rounded-xl bg-white/[0.03] p-3 text-center">
              <p className="font-serif text-2xl font-bold text-ivory">«{d.mark}»</p>
              <p className="text-sm text-ivory/60">{d.n} нәтиже</p>
            </div>
          ))}
        </div>
      </div>
      <div className="card overflow-x-auto p-5">
        <p className="mb-3 text-sm font-semibold">Оқушылар рейтингі</p>
        <table className="w-full min-w-[480px] text-sm">
          <thead><tr className="border-b border-white/10 text-left text-xs uppercase tracking-wider text-ivory/45"><th className="py-2">#</th><th>Оқушы</th><th className="text-right">Тест</th><th className="text-right">Орташа</th><th className="text-right">Ең жоғары</th><th className="text-right">Ұпай</th></tr></thead>
          <tbody>{byStudent.map((b, i) => (
            <tr key={b.s.id} className="border-b border-white/5"><td className="py-2 text-ivory/50">{i + 1}</td><td className="font-medium">{b.s.name}</td><td className="text-right tabular-nums">{b.count}</td><td className={`text-right font-semibold tabular-nums ${b.count ? gradeLabel(b.avg).color : ''}`}>{b.count ? `${b.avg}%` : '—'}</td><td className="text-right tabular-nums">{b.best}%</td><td className="text-right tabular-nums">{b.s.points}</td></tr>
          ))}</tbody>
        </table>
      </div>
    </div>
  );
}
