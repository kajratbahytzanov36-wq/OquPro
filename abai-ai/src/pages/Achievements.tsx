import { Award, Lock, Star } from 'lucide-react';
import { PageHeader, DynIcon, Progress, LoginRequired } from '../components/ui';
import { ACHIEVEMENTS, levelFromPoints } from '../lib/achievements';
import { useAuth } from '../context/AuthContext';

export default function Achievements() {
  const { user, stats } = useAuth();
  if (!user || !stats) return (<><PageHeader icon={Award} title="Жетістіктер жүйесі" crumbs={[{ label: 'Жетістіктер' }]} /><div className="container-x py-10"><LoginRequired text="Ұпай жинап, марапаттар алу үшін жүйеге кіріңіз." /></div></>);
  const lvl = levelFromPoints(user.points);
  const unlocked = ACHIEVEMENTS.filter((a) => user.achievements.includes(a.id)).length;

  return (
    <>
      <PageHeader icon={Award} title="Жетістіктер жүйесі" subtitle="Оқы, сұра, жаз, тест тапсыр — ұпай жинап, деңгейіңді көтер!" crumbs={[{ label: 'Жетістіктер' }]} />
      <div className="container-x py-8">
        <div className="card mb-8 grid gap-6 p-6 md:grid-cols-[auto_1fr] md:items-center">
          <div className="flex h-24 w-24 flex-col items-center justify-center rounded-3xl bg-gold-grad text-navy-900 shadow-gold">
            <span className="text-xs font-semibold">Деңгей</span><span className="font-serif text-4xl font-bold">{lvl.level}</span>
          </div>
          <div>
            <p className="font-serif text-2xl font-semibold">{lvl.name}</p>
            <p className="flex items-center gap-1 text-gold"><Star className="h-4 w-4" /> {user.points} ұпай · {unlocked}/{ACHIEVEMENTS.length} марапат</p>
            {lvl.next && (<><Progress value={user.points - lvl.current} max={lvl.next - lvl.current} className="mt-3" /><p className="mt-1 text-xs text-ivory/50">Келесі деңгейге {lvl.next - user.points} ұпай қалды</p></>)}
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {ACHIEVEMENTS.map((a) => {
            const got = user.achievements.includes(a.id);
            const pr = a.progress?.(stats, user.points);
            return (
              <div key={a.id} className={`card flex gap-4 p-5 ${got ? '!border-gold/50' : 'opacity-70'}`}>
                <div className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl ${got ? 'bg-gold-grad text-navy-900' : 'bg-white/5 text-ivory/40'}`}>
                  {got ? <DynIcon name={a.icon} className="h-7 w-7" /> : <Lock className="h-6 w-6" />}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold">{a.title}</p>
                  <p className="text-sm text-ivory/60">{a.description}</p>
                  {!got && pr && (<><Progress value={pr[0]} max={pr[1]} className="mt-2" /><p className="mt-1 text-[11px] text-ivory/45">{Math.min(pr[0], pr[1])} / {pr[1]}</p></>)}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}
