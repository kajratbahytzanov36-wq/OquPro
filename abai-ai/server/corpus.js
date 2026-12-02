import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const here = path.dirname(fileURLToPath(import.meta.url));
export const corpus = JSON.parse(readFileSync(path.join(here, '..', 'shared', 'abai-corpus.json'), 'utf8'));
export const quotesById = new Map(corpus.quotes.map((q) => [q.id, q]));
