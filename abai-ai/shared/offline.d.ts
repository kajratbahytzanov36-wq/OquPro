import type { Feedback } from '../src/lib/types';
export function offlineAnswer(question: string, grade: number): { answer: string; quotes: string[]; follow_up: string };
export function offlineFeedback(text: string): Feedback;
