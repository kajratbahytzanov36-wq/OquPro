import data from '../../shared/abai-corpus.json';
import type { Quote } from './types';

export const quotes: Quote[] = data.quotes;
export const facts: { id: string; topic: string; text: string }[] = data.facts;
export const quoteById = (id: string) => quotes.find((q) => q.id === id);

export function searchQuotes(text: string, limit = 2): Quote[] {
  const t = text.toLowerCase();
  return quotes
    .map((q) => ({ q, s: q.tags.reduce((s, tag) => (t.includes(tag) ? s + 1 : s), 0) }))
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s)
    .slice(0, limit)
    .map((x) => x.q);
}
