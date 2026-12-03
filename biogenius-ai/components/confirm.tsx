"use client";
// Қолданба ішіндегі растау терезесі (браузердің confirm() орнына:
// ол кейбір ортада, мысалы sandbox iframe-де, бұғатталады).
import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import { Button, Modal } from "@/components/ui";

type Ask = (message: string, onYes: () => void, yesLabel?: string) => void;
const Ctx = createContext<Ask>((m, y) => y());

export function ConfirmProvider({ children }: { children: ReactNode }) {
  const [q, setQ] = useState<{ message: string; onYes: () => void; yesLabel: string } | null>(null);
  const ask = useCallback<Ask>((message, onYes, yesLabel = "Иә, өшіру") => setQ({ message, onYes, yesLabel }), []);
  return (
    <Ctx.Provider value={ask}>
      {children}
      <Modal open={!!q} onClose={() => setQ(null)} title="Растаңыз">
        <p className="text-ink-2">{q?.message}</p>
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="ghost" onClick={() => setQ(null)}>Болдырмау</Button>
          <Button variant="danger" onClick={() => { const f = q?.onYes; setQ(null); f?.(); }}>{q?.yesLabel}</Button>
        </div>
      </Modal>
    </Ctx.Provider>
  );
}

export const useConfirm = () => useContext(Ctx);
