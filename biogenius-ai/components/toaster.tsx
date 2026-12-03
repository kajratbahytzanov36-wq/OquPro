"use client";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, Info, Star, XCircle } from "lucide-react";
import { useStore } from "@/lib/store";

const TONE = {
  success: { icon: CheckCircle2, color: "#20C997" },
  info: { icon: Info, color: "#35C6E8" },
  error: { icon: XCircle, color: "#F87171" },
  points: { icon: Star, color: "#F5B940" },
};

export function Toaster() {
  const { toasts, dismissToast } = useStore();
  return (
    <div className="pointer-events-none fixed bottom-4 right-4 z-[60] flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2" aria-live="polite">
      <AnimatePresence>
        {toasts.map((t) => {
          const { icon: I, color } = TONE[t.tone];
          return (
            <motion.button
              key={t.id}
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, x: 40 }}
              onClick={() => dismissToast(t.id)}
              className="pointer-events-auto flex items-center gap-3 rounded-2xl border border-white/10 bg-bg2/95 px-4 py-3 text-left text-sm text-ink shadow-2xl backdrop-blur"
              style={{ boxShadow: `0 10px 30px -10px ${color}66` }}
            >
              <I className="h-5 w-5 shrink-0" style={{ color }} />
              <span>{t.text}</span>
            </motion.button>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
