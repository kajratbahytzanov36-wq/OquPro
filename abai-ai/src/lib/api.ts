import type { Feedback, Quote } from './types';
import { searchQuotes } from './corpus';

export interface ChatMessage { role: 'user' | 'assistant'; content: string }
export interface ChatReply { answer: string; quotes: Quote[]; follow_up?: string; source: 'ai' | 'offline' | 'local' }

async function post<T>(url: string, body: unknown): Promise<T> {
  const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json() as Promise<T>;
}

export async function health(): Promise<{ ok: boolean; ai: boolean; tts: boolean; stt: boolean }> {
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
    const last = messages[messages.length - 1]?.content || '';
    return {
      answer:
        'Қарағым, қазір серверге қосыла алмадым. Сұрағыңа байланысты тексерілген сөздерімді ұсынамын. Толық сұхбат үшін серверді іске қосыңыз (npm run dev).',
      quotes: searchQuotes(last),
      source: 'local',
    };
  }
}

export async function getFeedback(kind: string, text: string, grade: number, task?: string): Promise<Feedback> {
  return post<Feedback>('/api/feedback', { kind, text, grade, task });
}
