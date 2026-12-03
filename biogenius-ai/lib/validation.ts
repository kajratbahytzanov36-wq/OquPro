import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().trim().email("Дұрыс email енгізіңіз"),
  password: z.string().min(6, "Құпиясөз кемінде 6 таңба"),
});

export const registerSchema = z
  .object({
    fullName: z.string().trim().min(3, "Аты-жөніңізді толық жазыңыз").max(80, "Тым ұзын"),
    email: z.string().trim().email("Дұрыс email енгізіңіз"),
    password: z.string().min(6, "Құпиясөз кемінде 6 таңба").max(72),
    confirm: z.string(),
    role: z.enum(["student", "teacher"]),
    grade: z.coerce.number().int().min(7).max(11),
    school: z.string().trim().max(100).optional(),
  })
  .refine((d) => d.password === d.confirm, { message: "Құпиясөздер сәйкес емес", path: ["confirm"] });

export const profileSchema = z.object({
  fullName: z.string().trim().min(3, "Кемінде 3 таңба").max(80),
  grade: z.coerce.number().int().min(7).max(11),
  school: z.string().trim().max(100).optional(),
});

export const researchSchema = z.object({
  title: z.string().trim().min(3, "Тақырыпты жазыңыз (кемінде 3 таңба)").max(150),
  question: z.string().trim().min(5, "Зерттеу сұрағын жазыңыз"),
  hypothesis: z.string().trim().min(5, "Болжамды (гипотезаны) жазыңыз"),
  objectives: z.string().trim().min(5, "Мақсаттарды жазыңыз"),
  methodology: z.string().trim().min(5, "Әдістемені сипаттаңыз"),
  results: z.string().trim(),
  conclusion: z.string().trim(),
});

export const researchCompleteSchema = researchSchema.extend({
  results: z.string().trim().min(10, "Нәтижелерді сипаттаңыз (кемінде 10 таңба)"),
  conclusion: z.string().trim().min(10, "Қорытынды жазыңыз (кемінде 10 таңба)"),
});

export const classSchema = z.object({
  name: z.string().trim().min(2, "Сынып атауын жазыңыз").max(60),
  grade: z.coerce.number().int().min(7).max(11),
});

export const assignmentSchema = z
  .object({
    classId: z.string().min(1, "Сыныпты таңдаңыз"),
    type: z.enum(["lesson", "quiz", "homework"]),
    title: z.string().trim().min(3, "Атауын жазыңыз").max(150),
    description: z.string().trim().max(2000),
    topicId: z.string().optional(),
    quizId: z.string().optional(),
    dueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Мерзімді таңдаңыз"),
  })
  .refine((a) => a.type !== "lesson" || !!a.topicId, { message: "Сабақты таңдаңыз", path: ["topicId"] })
  .refine((a) => a.type !== "quiz" || !!a.quizId, { message: "Тестті таңдаңыз", path: ["quizId"] });

export const studentAddSchema = z.object({
  fullName: z.string().trim().max(80).optional(),
  email: z.string().trim().email("Дұрыс email енгізіңіз"),
});

export function fieldErrors(err: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of err.issues) {
    const k = String(issue.path[0] ?? "_");
    if (!out[k]) out[k] = issue.message;
  }
  return out;
}
