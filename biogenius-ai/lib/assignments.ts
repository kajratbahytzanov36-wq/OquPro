import type { Assignment, DB, StudentData } from "./types";

/** Оқушы тапсырманы орындады ма? */
export function assignmentDone(a: Assignment, studentId: string, db: DB, data: StudentData): boolean {
  if (a.type === "lesson") return !!a.topicId && data.completedLessons.includes(a.topicId);
  if (a.type === "quiz") return data.quizAttempts.some((q) => q.quizId === `custom:${a.quizId}`);
  return db.submissions.some((s) => s.assignmentId === a.id && s.studentId === studentId);
}

export function studentAssignments(db: DB, studentId: string): Assignment[] {
  const classes = db.classes.filter((c) => c.studentIds.includes(studentId)).map((c) => c.id);
  return db.assignments.filter((a) => classes.includes(a.classId)).sort((x, y) => x.dueDate.localeCompare(y.dueDate));
}

export function assignmentHref(a: Assignment): string {
  if (a.type === "lesson" && a.topicId) return `/bio-class/lesson/${a.topicId}`;
  if (a.type === "quiz" && a.quizId) return `/bio-quiz?quiz=custom:${a.quizId}`;
  return `/dashboard?assignment=${a.id}#assignments`;
}
