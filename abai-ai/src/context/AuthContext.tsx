import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { db, type SignUpInput } from '../lib/backend';
import type { Profile } from '../lib/types';
import { ACHIEVEMENTS, loadStats, saveStats, type Stats } from '../lib/achievements';
import { useToast } from './ToastContext';
import { local } from '../lib/storage';

interface AuthCtx {
  user: Profile | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (input: SignUpInput) => Promise<void>;
  signOut: () => Promise<void>;
  updateProfile: (patch: Partial<Pick<Profile, 'name' | 'grade'>>) => Promise<void>;
  /** Ұпай қосу және статистиканы жаңарту; жаңа жетістіктерді тексереді */
  award: (points: number, mutate?: (s: Stats) => void) => Promise<void>;
  stats: Stats | null;
  grade: number;
  setGuestGrade: (g: number) => void;
}

const Ctx = createContext<AuthCtx>(null as unknown as AuthCtx);

export function AuthProvider({ children }: { children: ReactNode }) {
  const toast = useToast();
  const [user, setUser] = useState<Profile | null>(null);
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const userRef = useRef<Profile | null>(null);
  userRef.current = user;
  const [guestGrade, setGuestGradeState] = useState<number>(() => Number(local.getItem('abai:guest-grade')) || 7);

  useEffect(() => {
    db.getSession().then((p) => {
      setUser(p);
      if (p) setStats(loadStats(p.id));
      setLoading(false);
    });
  }, []);

  const signIn = async (email: string, password: string) => {
    const p = await db.signIn(email, password);
    setUser(p);
    setStats(loadStats(p.id));
  };

  const signUp = async (input: SignUpInput) => {
    let p = await db.signUp(input);
    p = await db.updateProfile(p.id, { achievements: ['first-step'], points: 10 });
    setUser(p);
    setStats(loadStats(p.id));
    toast({ kind: 'achievement', title: 'Жаңа жетістік: Алғашқы қадам', text: '+10 ұпай' });
  };

  const signOut = async () => {
    await db.signOut();
    setUser(null);
    setStats(null);
  };

  const updateProfile = async (patch: Partial<Pick<Profile, 'name' | 'grade'>>) => {
    if (!user) return;
    setUser(await db.updateProfile(user.id, patch));
  };

  const award = useCallback(async (points: number, mutate?: (s: Stats) => void) => {
    const user = userRef.current;
    if (!user) return;
    const s = loadStats(user.id);
    mutate?.(s);
    saveStats(user.id, s);
    setStats({ ...s });
    const newPoints = user.points + points;
    const unlocked = ACHIEVEMENTS.filter((a) => !user.achievements.includes(a.id) && a.check(s, newPoints));
    if (points === 0 && !unlocked.length) return;
    const bonus = unlocked.length * 25;
    const updated = await db.updateProfile(user.id, {
      points: newPoints + bonus,
      achievements: [...user.achievements, ...unlocked.map((a) => a.id)],
    });
    userRef.current = updated;
    setUser(updated);
    unlocked.forEach((a) => toast({ kind: 'achievement', title: `Жаңа жетістік: ${a.title}`, text: `${a.description} · +25 ұпай` }));
  }, [toast]);

  const setGuestGrade = (g: number) => {
    setGuestGradeState(g);
    local.setItem('abai:guest-grade', String(g));
  };

  const grade = user?.grade ?? guestGrade;

  return (
    <Ctx.Provider value={{ user, loading, signIn, signUp, signOut, updateProfile, award, stats, grade, setGuestGrade }}>
      {children}
    </Ctx.Provider>
  );
}

export const useAuth = () => useContext(Ctx);
