import { useState } from 'react';
import { getFeedback } from '../lib/api';
import { db } from '../lib/backend';
import type { Essay, Feedback } from '../lib/types';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import type { Stats } from '../lib/achievements';

/** Жазба жұмысты AI-ға бағалатып, деректер базасына сақтау */
export function useWorkSubmit(kind: Essay['kind']) {
  const { user, grade, award } = useAuth();
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<Feedback | null>(null);

  async function submit(title: string, content: string, task?: string, statKey?: keyof Pick<Stats, 'essays' | 'creative' | 'analyses'>) {
    if (content.trim().split(/\s+/).length < 5) { toast({ kind: 'error', title: 'Мәтін тым қысқа' }); return; }
    setBusy(true);
    try {
      const fb = await getFeedback(kind, content, grade, task);
      setFeedback(fb);
      if (user) {
        await db.saveEssay({ userId: user.id, kind, title, content, feedback: fb });
        await award(15, (s) => { if (statKey) (s[statKey] as number) += 1; });
        toast({ kind: 'success', title: 'Жұмыс сақталды', text: '+15 ұпай' });
      }
    } catch {
      toast({ kind: 'error', title: 'Бағалау сервисі қолжетімсіз', text: 'Серверді іске қосыңыз: npm run dev' });
    } finally {
      setBusy(false);
    }
  }
  return { submit, busy, feedback, setFeedback };
}
