import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Info, Trophy, XCircle } from 'lucide-react';

type Kind = 'success' | 'error' | 'info' | 'achievement';
interface Toast { id: number; kind: Kind; title: string; text?: string }
const Ctx = createContext<(t: Omit<Toast, 'id'>) => void>(() => {});

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const push = useCallback((t: Omit<Toast, 'id'>) => {
    const id = Date.now() + Math.random();
    setToasts((x) => [...x, { ...t, id }]);
    setTimeout(() => setToasts((x) => x.filter((y) => y.id !== id)), t.kind === 'achievement' ? 5000 : 3500);
  }, []);
  const icon = { success: CheckCircle2, error: XCircle, info: Info, achievement: Trophy };
  return (
    <Ctx.Provider value={push}>
      {children}
      <div className="pointer-events-none fixed bottom-4 right-4 left-4 sm:left-auto z-[100] flex flex-col gap-2 sm:w-96">
        <AnimatePresence>
          {toasts.map((t) => {
            const Icon = icon[t.kind];
            return (
              <motion.div
                key={t.id}
                initial={{ opacity: 0, y: 20, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, x: 40 }}
                className={`pointer-events-auto flex gap-3 rounded-xl border p-3.5 shadow-card backdrop-blur-md ${
                  t.kind === 'achievement' ? 'border-gold/60 bg-navy-700/95' : t.kind === 'error' ? 'border-rose-400/40 bg-navy-700/95' : 'border-white/10 bg-navy-700/95'
                }`}
              >
                <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${t.kind === 'error' ? 'text-rose-400' : t.kind === 'success' ? 'text-emerald-400' : 'text-gold'}`} />
                <div>
                  <p className="font-semibold text-ivory">{t.title}</p>
                  {t.text && <p className="text-sm text-ivory/70">{t.text}</p>}
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </Ctx.Provider>
  );
}

export const useToast = () => useContext(Ctx);
