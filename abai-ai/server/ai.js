import Anthropic from '@anthropic-ai/sdk';
import { systemPrompt, feedbackPrompt } from './prompt.js';
import { quotesById } from './corpus.js';
import { offlineAnswer, offlineFeedback } from './fallback.js';

const MODEL = process.env.ANTHROPIC_MODEL || 'claude-opus-5-5';
const hasKey = () => Boolean(process.env.ANTHROPIC_API_KEY);
let client = null;
function getClient() {
  if (!client) client = new Anthropic(); // кілт тек серверде, process.env.ANTHROPIC_API_KEY арқылы
  return client;
}

export const aiEnabled = hasKey;

const CHAT_SCHEMA = {
  type: 'object',
  properties: {
    answer: { type: 'string' },
    quote_ids: { type: 'array', items: { type: 'string' } },
    follow_up: { type: 'string' },
  },
  required: ['answer', 'quote_ids', 'follow_up'],
  additionalProperties: false,
};

const FEEDBACK_SCHEMA = {
  type: 'object',
  properties: {
    scores: {
      type: 'object',
      properties: {
        мазмұн: { type: 'integer' }, құрылым: { type: 'integer' }, сауаттылық: { type: 'integer' },
        'сөз байлығы': { type: 'integer' }, дәлелдеу: { type: 'integer' },
      },
      required: ['мазмұн', 'құрылым', 'сауаттылық', 'сөз байлығы', 'дәлелдеу'],
      additionalProperties: false,
    },
    strengths: { type: 'array', items: { type: 'string' } },
    improvements: { type: 'array', items: { type: 'string' } },
    corrections: { type: 'array', items: { type: 'string' } },
    summary: { type: 'string' },
  },
  required: ['scores', 'strengths', 'improvements', 'corrections', 'summary'],
  additionalProperties: false,
};

async function callClaude({ system, messages, schema, maxTokens = 4000 }) {
  const params = {
    model: MODEL,
    max_tokens: maxTokens,
    system,
    messages,
    output_config: { effort: 'low', format: { type: 'json_schema', schema } },
  };
  let response;
  try {
    // Қауіпсіздік фильтрі бас тартса — сервер жағындағы автоматты резервтік модель
    response = await getClient().beta.messages.create({
      ...params,
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
    });
  } catch (err) {
    if (err instanceof Anthropic.BadRequestError) {
      response = await getClient().messages.create(params);
    } else throw err;
  }
  if (response.stop_reason === 'refusal') {
    const e = new Error('refusal');
    e.code = 'refusal';
    throw e;
  }
  const text = response.content.filter((b) => b.type === 'text').map((b) => b.text).join('');
  return JSON.parse(text);
}

function sanitizeMessages(messages) {
  const list = (Array.isArray(messages) ? messages : [])
    .filter((m) => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string' && m.content.trim())
    .slice(-12)
    .map((m) => ({ role: m.role, content: m.content.slice(0, 4000) }));
  while (list.length && list[0].role !== 'user') list.shift();
  return list;
}

export async function chat({ messages, grade }) {
  const clean = sanitizeMessages(messages);
  const last = [...clean].reverse().find((m) => m.role === 'user');
  if (!last) return { answer: 'Сұрағыңды жазшы, қарағым.', quotes: [], follow_up: '', source: 'offline' };

  if (hasKey()) {
    try {
      const out = await callClaude({ system: systemPrompt(grade), messages: clean, schema: CHAT_SCHEMA });
      const quotes = (out.quote_ids || []).map((id) => quotesById.get(id)).filter(Boolean).slice(0, 2);
      return { answer: out.answer, quotes, follow_up: out.follow_up || '', source: 'ai' };
    } catch (err) {
      console.error('[ai] chat error, fallback to offline:', err?.status || '', err?.message);
    }
  }
  const off = offlineAnswer(last.content, grade);
  return {
    answer: off.answer,
    quotes: off.quotes.map((id) => quotesById.get(id)).filter(Boolean),
    follow_up: off.follow_up,
    source: 'offline',
  };
}

export async function feedback({ kind, text, grade, task }) {
  const body = String(text || '').slice(0, 12000);
  if (!body.trim()) return offlineFeedback('');
  if (hasKey()) {
    try {
      const out = await callClaude({
        system: feedbackPrompt(kind, grade || 8),
        messages: [{ role: 'user', content: `${task ? `Тапсырма: ${task}\n\n` : ''}Оқушы жұмысы:\n"""\n${body}\n"""` }],
        schema: FEEDBACK_SCHEMA,
      });
      return { ...out, source: 'ai' };
    } catch (err) {
      console.error('[ai] feedback error, fallback to offline:', err?.status || '', err?.message);
    }
  }
  return offlineFeedback(body);
}
