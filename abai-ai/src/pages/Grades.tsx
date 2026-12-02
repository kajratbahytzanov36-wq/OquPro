import { Link, useNavigate, useParams } from 'react-router-dom';
import { GraduationCap, Languages, BookOpen, CheckCircle2, ArrowRight } from 'lucide-react';
import { PageHeader, Progress } from '../components/ui';
import { GRADES, lessonsByGrade } from '../data/curriculum';
import { useAuth } from '../context/AuthContext';

export default function Grades() {
  const { grade: gp } = useParams();
  const { grade: myGrade, stats } = useAuth();
  const nav = useNavigate();
  const grade = Number(gp) || myGrade;
  const lessons = lessonsByGrade(grade);
  const done = stats?.lessonsDone ?? [];
  const doneCount = lessons.filter((l) => done.includes(l.id)).length;

  return (
    <>
      <PageHeader icon={GraduationCap} title="5–11 сынып бағдарламасы" subtitle="Әр сабақта: мақсат, теория, түсіндірме, мысалдар, интерактивті тапсырма, тест, шығармашылық жұмыс және бағалау критерийлері." crumbs={[{ label: 'Сыныптар' }]} />
      <div className="container-x py-8">
        <div className="mb-8 grid grid-cols-4 gap-2 sm:grid-cols-7">
          {GRADES.map((g) => {
            const ls = lessonsByGrade(g);
            const d = ls.filter((l) => done.includes(l.id)).length;
            return (
              <button key={g} onClick={() => nav(`/synyp/${g}`)} className={`card flex flex-col items-center p-3 transition ${g === grade ? '!border-gold shadow-gold' : 'hover:border-gold/40'}`}>
                <span className={`font-serif text-3xl font-bold ${g === grade ? 'gold-text' : 'text-ivory/80'}`}>{g}</span>
                <span className="text-[11px] text-ivory/50">сынып</span>
                <span className="mt-1 text-[10px] text-gold/80">{d}/{ls.length}</span>
              </button>
            );
          })}
        </div>
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="h-display text-2xl">{grade}-сынып</h2>
          <div className="w-full sm:w-64"><p className="mb-1 text-xs text-ivory/55">Аяқталған сабақтар: {doneCount}/{lessons.length}</p><Progress value={doneCount} max={lessons.length} /></div>
        </div>
        {(['Қазақ тілі', 'Әдебиет'] as const).map((subj) => (
          <div key={subj} className="mb-8">
            <h3 className="mb-3 flex items-center gap-2 font-semibold text-gold">{subj === 'Қазақ тілі' ? <Languages className="h-5 w-5" /> : <BookOpen className="h-5 w-5" />} {subj}</h3>
            <div className="grid gap-3 md:grid-cols-2">
              {lessons.filter((l) => l.subject === subj).map((l, i) => (
                <Link key={l.id} to={`/sabaq/${l.id}`} className="card card-hover group flex items-start gap-4 p-5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gold/10 font-bold text-gold">{i + 1}</span>
                  <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-2 font-semibold">{l.title} {done.includes(l.id) && <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />}</p>
                    <p className="mt-1 line-clamp-2 text-sm text-ivory/60">{l.goals.join(' · ')}</p>
                  </div>
                  <ArrowRight className="mt-2 h-4 w-4 shrink-0 text-gold transition group-hover:translate-x-1" />
                </Link>
              ))}
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
