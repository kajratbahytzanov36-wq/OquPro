// Қазақ өлеңін талдауға арналған құралдар: буын санау, ұйқас анықтау.
const VOWELS = 'аәоөұүыіеэиуюя';

export function syllables(line: string): number {
  const w = line.toLowerCase();
  let n = 0;
  for (const ch of w) {
    if (VOWELS.includes(ch)) n += ch === 'ю' || ch === 'я' ? 1 : 1;
  }
  return n;
}

function ending(line: string, len = 3) {
  const words = line.toLowerCase().replace(/[^\p{L}\s-]/gu, ' ').trim().split(/\s+/);
  const last = words[words.length - 1] || '';
  return last.slice(-len);
}

export function rhymes(a: string, b: string) {
  const ea = ending(a, 3);
  const eb = ending(b, 3);
  if (!ea || !eb) return false;
  if (ea === eb) return true;
  return ending(a, 2) === ending(b, 2) && VOWELS.split('').some((v) => ea.includes(v) && eb.includes(v));
}

/** Шумақтың ұйқас сызбасын қайтарады, мысалы «ааба», «абаб», «аабб» */
export function rhymeScheme(lines: string[]): string {
  const letters = 'абвгдежзик';
  const labels: string[] = [];
  let next = 0;
  lines.forEach((line, i) => {
    for (let j = 0; j < i; j++) {
      if (rhymes(line, lines[j])) { labels[i] = labels[j]; return; }
    }
    labels[i] = letters[next++] || 'х';
  });
  // Қазақ өлеңінде ұйқаспайтын жол «б» деп белгіленеді
  return labels.join('');
}

export function schemeName(s: string) {
  if (/^ааба$/.test(s)) return 'Қара өлең ұйқасы (ааба)';
  if (/^абаб$/.test(s)) return 'Шалыс ұйқас (абаб)';
  if (/^аабб$/.test(s)) return 'Егіз ұйқас (аабб)';
  if (/^абба$/.test(s)) return 'Орама ұйқас (абба)';
  if (/^аааа$/.test(s)) return 'Тұтас ұйқас (аааа)';
  if (/^ааа?б?$/.test(s)) return 'Жыр ұйқасы';
  return `Еркін ұйқас (${s})`;
}

export function analyzePoem(text: string) {
  const stanzas = text.split(/\n\s*\n/).map((s) => s.split('\n').map((l) => l.trim()).filter(Boolean)).filter((s) => s.length);
  return stanzas.map((lines) => {
    const scheme = rhymeScheme(lines);
    return {
      lines: lines.map((l) => ({ text: l, syllables: syllables(l) })),
      scheme,
      schemeName: schemeName(scheme),
    };
  });
}
