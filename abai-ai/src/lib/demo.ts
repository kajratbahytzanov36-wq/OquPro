/** Демо деректер (тек localStorage режимінде): мұғалім кабинетін бірден сынап көру үшін */
import { db } from './backend';
import { builtinTests } from '../data/tests';

const NAMES = ['Аружан Сәрсенова', 'Нұрислам Ахметов', 'Дария Қайратқызы', 'Әлихан Серікұлы', 'Томирис Болатқызы', 'Ерасыл Жұмабек'];

export async function seedDemo() {
  const teacherEmail = 'mugalim@demo.kz';
  try {
    await db.signIn(teacherEmail, 'demo123');
    return { email: teacherEmail, password: 'demo123', created: false };
  } catch { /* жоқ — құрамыз */ }

  const studentIds: string[] = [];
  for (let i = 0; i < NAMES.length; i++) {
    const s = await db.signUp({ email: `oqushy${i + 1}@demo.kz`, password: 'demo123', name: NAMES[i], role: 'student', grade: 8 });
    studentIds.push(s.id);
    let points = 10;
    for (const t of builtinTests.slice(0, 4)) {
      const percent = Math.round(45 + Math.random() * 55);
      const max = t.questions.length;
      await db.saveResult({
        userId: s.id, testId: t.id, testTitle: t.title, category: t.category, score: Math.round((percent / 100) * max * 10) / 10,
        maxScore: max, percent, durationSec: 120 + Math.floor(Math.random() * 400),
      });
      points += Math.round(percent / 5);
    }
    await db.updateProfile(s.id, { points, achievements: ['first-step', 'first-test'] });
  }
  const teacher = await db.signUp({ email: teacherEmail, password: 'demo123', name: 'Гүлнар Ержанқызы', role: 'teacher', grade: null });
  const cls = await db.createClass(teacher.id, '8 «Ә» сынып', 8);
  for (const sid of studentIds) await db.joinClassByCode(sid, cls.code);
  await db.createAssignment({ classId: cls.id, teacherId: teacher.id, title: 'Абайдың өмірбаяны – тест', kind: 'test', refId: 'abai-omirbayan', dueDate: null, note: 'Өмірбаян бөлімін оқып шығыңыз' });
  await db.createAssignment({ classId: cls.id, teacherId: teacher.id, title: '«Махамбет поэзиясы» сабағы', kind: 'lesson', refId: '8-makhambet', dueDate: null });
  return { email: teacherEmail, password: 'demo123', created: true };
}
