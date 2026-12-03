import type { Feedback, Quote } from './types';
import { quoteById } from './corpus';
import { offlineAnswer, offlineFeedback } from '../../shared/offline.js';

export interface ChatMessage { role: 'user' | 'assistant'; content: string }
export interface ChatReply { answer: string; quotes: Quote[]; follow_up?: string; source: 'ai' | 'offline' | 'local' }

const STATIC = Boolean(import.meta.env.VITE_STATIC);

async function post<T>(url: string, body: unknown): Promise<T> {
  if (STATIC) throw new Error('static build');
  const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json() as Promise<T>;
}

export async function health(): Promise<{ ok: boolean; ai: boolean; tts: boolean; stt: boolean }> {
  if (STATIC) return { ok: false, ai: false, tts: false, stt: false };
  try {
    const r = await fetch('/api/health');
    if (!r.ok) throw new Error();
    return await r.json();
  } catch {
    return { ok: false, ai: false, tts: false, stt: false };
  }
}

export async function askAbai(messages: ChatMessage[], grade: number): Promise<ChatReply> {
  try {
    return await post<ChatReply>('/api/chat', { messages, grade });
  } catch {
    // Сервер жоқ (мысалы, статикалық нұсқа) — браузердегі офлайн білім қоры
    const last = [...messages].reverse().find((m) => m.role === 'user')?.content || '';
    const off = offlineAnswer(last, grade);
    return { answer: off.answer, quotes: off.quotes.map((id) => quoteById(id)).filter((q): q is Quote => Boolean(q)), follow_up: off.follow_up, source: 'offline' };
  }
}

export async function getFeedback(kind: string, text: string, grade: number, task?: string): Promise<Feedback> {
  try {
    return await post<Feedback>('/api/feedback', { kind, text, grade, task });
  } catch {
    return offlineFeedback(text);
  }
}
