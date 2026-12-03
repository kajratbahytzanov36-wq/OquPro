import { findBuiltinTest } from '../data/tests';
import { findLesson } from '../data/curriculum';
import { db } from './backend';
import type { TestDef } from './types';

/** Тестті ID бойынша табу: дайын тесттер, сабақ тесттері (lesson-<id>) немесе мұғалім құрастырған тесттер */
export async function loadTest(id: string): Promise<TestDef | null> {
  const builtin = findBuiltinTest(id);
  if (builtin) return builtin;
  if (id.startsWith('lesson-')) {
    const l = findLesson(id.slice(7));
    if (l) return { id, title: `${l.grade}-сынып: ${l.title}`, category: l.subject, grade: l.grade, questions: l.test };
  }
  return db.getCustomTest(id);
}

export function testTitleSync(id: string): string | null {
  const b = findBuiltinTest(id);
  if (b) return b.title;
  if (id.startsWith('lesson-')) {
    const l = findLesson(id.slice(7));
    if (l) return `${l.grade}-сынып: ${l.title}`;
  }
  return null;
}
