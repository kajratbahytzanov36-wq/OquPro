// ─── Генетика есептеулері (таза функциялар, тестпен тексерілген) ───

export type Locus = [string, string];

export interface ParsedGenotype {
  ok: boolean;
  loci: Locus[];
  error?: string;
}

/** "AaBb" → [["A","a"],["B","b"]] */
export function parseGenotype(input: string): ParsedGenotype {
  const s = input.replace(/\s+/g, "");
  if (!s) return { ok: false, loci: [], error: "Генотипті енгізіңіз" };
  if (!/^[A-Za-z]+$/.test(s)) return { ok: false, loci: [], error: "Тек латын әріптерін қолданыңыз (мысалы, AaBb)" };
  if (s.length % 2 !== 0) return { ok: false, loci: [], error: "Әр ген екі аллельмен жазылады (жұп ұзындық)" };
  if (s.length > 6) return { ok: false, loci: [], error: "Ең көбі 3 ген (мысалы, AaBbCc)" };
  const loci: Locus[] = [];
  const seen = new Set<string>();
  for (let i = 0; i < s.length; i += 2) {
    const a = s[i];
    const b = s[i + 1];
    if (a.toLowerCase() !== b.toLowerCase())
      return { ok: false, loci: [], error: `"${a}${b}" — бір геннің аллельдері бір әріппен белгіленуі керек` };
    const letter = a.toLowerCase();
    if (seen.has(letter)) return { ok: false, loci: [], error: `"${letter.toUpperCase()}" гені қайталанып тұр` };
    seen.add(letter);
    loci.push(normalizePair(a, b));
  }
  return { ok: true, loci };
}

/** Доминантты аллель алдымен жазылады: aA → Aa */
export function normalizePair(a: string, b: string): Locus {
  if (a === a.toLowerCase() && b === b.toUpperCase()) return [b, a];
  return [a, b];
}

export function genotypeToString(loci: Locus[]): string {
  return loci.map(([a, b]) => a + b).join("");
}

/** Гаметалар (тәуелсіз тұқым қуалау заңы бойынша) */
export function gametes(loci: Locus[]): string[] {
  let res = [""];
  for (const [a, b] of loci) {
    const alleles = a === b ? [a] : [a, b];
    const next: string[] = [];
    for (const g of res) for (const al of alleles) next.push(g + al);
    res = next;
  }
  return res;
}

/** Гаметаларды ықтималдығымен (гомозиготада да 2 нұсқа тең ықтимал) */
export function gametesWithFreq(loci: Locus[]): string[] {
  let res = [""];
  for (const [a, b] of loci) {
    const next: string[] = [];
    for (const g of res) {
      next.push(g + a);
      next.push(g + b);
    }
    res = next;
  }
  return res;
}

export function combine(g1: string, g2: string): string {
  let out = "";
  for (let i = 0; i < g1.length; i++) {
    const [x, y] = normalizePair(g1[i], g2[i]);
    out += x + y;
  }
  return out;
}

/** Фенотип: әр ген үшін доминантты (D) не рецессивті (r) */
export function phenotypeKey(genotype: string): string {
  let key = "";
  for (let i = 0; i < genotype.length; i += 2) {
    const letter = genotype[i].toUpperCase();
    const dominant = genotype[i] === letter || genotype[i + 1] === letter;
    key += dominant ? letter + "_" : letter.toLowerCase() + letter.toLowerCase();
  }
  return key;
}

export interface CrossResult {
  gametes1: string[];
  gametes2: string[];
  grid: string[][];
  genotypes: { genotype: string; count: number; fraction: number }[];
  phenotypes: { phenotype: string; count: number; fraction: number }[];
  total: number;
  genotypeRatio: string;
  phenotypeRatio: string;
}

function gcd(a: number, b: number): number {
  return b === 0 ? a : gcd(b, a % b);
}

export function ratio(counts: number[]): string {
  const g = counts.reduce((acc, c) => gcd(acc, c), 0) || 1;
  return counts.map((c) => c / g).join(" : ");
}

export function cross(p1: Locus[], p2: Locus[]): CrossResult {
  if (p1.length !== p2.length) throw new Error("Ата-аналардың гендер саны бірдей болуы керек");
  const gam1 = gametes(p1);
  const gam2 = gametes(p2);
  // Ықтималдықты дұрыс есептеу үшін толық (жиілікпен) гаметалар
  const f1 = gametesWithFreq(p1);
  const f2 = gametesWithFreq(p2);
  const grid = gam1.map((a) => gam2.map((b) => combine(a, b)));
  const gCount = new Map<string, number>();
  const pCount = new Map<string, number>();
  for (const a of f1)
    for (const b of f2) {
      const g = combine(a, b);
      gCount.set(g, (gCount.get(g) ?? 0) + 1);
      const p = phenotypeKey(g);
      pCount.set(p, (pCount.get(p) ?? 0) + 1);
    }
  const total = f1.length * f2.length;
  const sortDesc = <T extends { count: number }>(arr: T[]) => arr.sort((x, y) => y.count - x.count);
  const genotypes = sortDesc(
    [...gCount.entries()].map(([genotype, count]) => ({ genotype, count, fraction: count / total })),
  ).sort((a, b) => b.count - a.count || a.genotype.localeCompare(b.genotype));
  const phenotypes = sortDesc(
    [...pCount.entries()].map(([phenotype, count]) => ({ phenotype, count, fraction: count / total })),
  );
  return {
    gametes1: gam1,
    gametes2: gam2,
    grid,
    genotypes,
    phenotypes,
    total,
    genotypeRatio: ratio(genotypes.map((g) => g.count)),
    phenotypeRatio: ratio(phenotypes.map((p) => p.count)),
  };
}

/** Бір ген бойынша нақты генотиптің ықтималдығы (көбейту ережесімен) */
export function probabilityOfGenotype(p1: Locus[], p2: Locus[], target: string): number {
  const t = parseGenotype(target);
  if (!t.ok || t.loci.length !== p1.length) return NaN;
  let prob = 1;
  for (let i = 0; i < p1.length; i++) {
    const res = cross([p1[i]], [p2[i]]);
    const want = genotypeToString([t.loci[i]]);
    prob *= res.genotypes.find((g) => g.genotype === want)?.fraction ?? 0;
  }
  return prob;
}

/** Фенотип ықтималдығы: dominant[i] = true → i-ші бойынша доминантты белгі */
export function probabilityOfPhenotype(p1: Locus[], p2: Locus[], dominant: boolean[]): number {
  let prob = 1;
  for (let i = 0; i < p1.length; i++) {
    const res = cross([p1[i]], [p2[i]]);
    const L = p1[i][0].toUpperCase();
    const domFrac = res.phenotypes.filter((p) => p.phenotype === L + "_").reduce((s, p) => s + p.fraction, 0);
    prob *= dominant[i] ? domFrac : 1 - domFrac;
  }
  return prob;
}

export function fractionString(p: number): string {
  if (!Number.isFinite(p)) return "—";
  if (p === 0) return "0";
  if (p === 1) return "1";
  for (const den of [2, 4, 8, 16, 32, 64]) {
    const num = p * den;
    if (Math.abs(num - Math.round(num)) < 1e-9) {
      const n = Math.round(num);
      const g = gcd(n, den);
      return `${n / g}/${den / g}`;
    }
  }
  return p.toFixed(4);
}

// ─── ДНҚ / РНҚ / Белок ───────────────────────────────────────────
const DNA_COMP: Record<string, string> = { A: "T", T: "A", G: "C", C: "G" };

export function cleanDna(s: string): string {
  return s.toUpperCase().replace(/[^ATGC]/g, "");
}

export function complementDna(s: string): string {
  return cleanDna(s)
    .split("")
    .map((c) => DNA_COMP[c])
    .join("");
}

/** Кодтаушы (мағыналық) тізбектен мРНҚ: T → U */
export function transcribe(codingStrand: string): string {
  return cleanDna(codingStrand).replace(/T/g, "U");
}

export const CODON_TABLE: Record<string, string> = {
  UUU: "Phe", UUC: "Phe", UUA: "Leu", UUG: "Leu",
  CUU: "Leu", CUC: "Leu", CUA: "Leu", CUG: "Leu",
  AUU: "Ile", AUC: "Ile", AUA: "Ile", AUG: "Met",
  GUU: "Val", GUC: "Val", GUA: "Val", GUG: "Val",
  UCU: "Ser", UCC: "Ser", UCA: "Ser", UCG: "Ser",
  CCU: "Pro", CCC: "Pro", CCA: "Pro", CCG: "Pro",
  ACU: "Thr", ACC: "Thr", ACA: "Thr", ACG: "Thr",
  GCU: "Ala", GCC: "Ala", GCA: "Ala", GCG: "Ala",
  UAU: "Tyr", UAC: "Tyr", UAA: "STOP", UAG: "STOP",
  CAU: "His", CAC: "His", CAA: "Gln", CAG: "Gln",
  AAU: "Asn", AAC: "Asn", AAA: "Lys", AAG: "Lys",
  GAU: "Asp", GAC: "Asp", GAA: "Glu", GAG: "Glu",
  UGU: "Cys", UGC: "Cys", UGA: "STOP", UGG: "Trp",
  CGU: "Arg", CGC: "Arg", CGA: "Arg", CGG: "Arg",
  AGU: "Ser", AGC: "Ser", AGA: "Arg", AGG: "Arg",
  GGU: "Gly", GGC: "Gly", GGA: "Gly", GGG: "Gly",
};

export const AMINO_KK: Record<string, string> = {
  Phe: "Фенилаланин", Leu: "Лейцин", Ile: "Изолейцин", Met: "Метионин", Val: "Валин",
  Ser: "Серин", Pro: "Пролин", Thr: "Треонин", Ala: "Аланин", Tyr: "Тирозин",
  His: "Гистидин", Gln: "Глутамин", Asn: "Аспарагин", Lys: "Лизин", Asp: "Аспарагин қышқылы",
  Glu: "Глутамин қышқылы", Cys: "Цистеин", Trp: "Триптофан", Arg: "Аргинин", Gly: "Глицин",
  STOP: "Стоп-кодон",
};

export interface Translation {
  start: number;
  codons: { codon: string; amino: string }[];
  protein: string[];
  stopped: boolean;
}

/** мРНҚ-ны алғашқы AUG-тен бастап стоп-кодонға дейін трансляциялау */
export function translate(mrna: string, fromStart = true): Translation {
  const seq = mrna.toUpperCase().replace(/[^AUGC]/g, "");
  const start = fromStart ? seq.indexOf("AUG") : 0;
  if (start < 0) return { start: -1, codons: [], protein: [], stopped: false };
  const codons: Translation["codons"] = [];
  const protein: string[] = [];
  let stopped = false;
  for (let i = start; i + 3 <= seq.length; i += 3) {
    const codon = seq.slice(i, i + 3);
    const amino = CODON_TABLE[codon];
    codons.push({ codon, amino });
    if (amino === "STOP") {
      stopped = true;
      break;
    }
    protein.push(amino);
  }
  return { start, codons, protein, stopped };
}

export function gcContent(dna: string): number {
  const s = cleanDna(dna);
  if (!s.length) return 0;
  return (s.split("").filter((c) => c === "G" || c === "C").length / s.length) * 100;
}

/** Харди–Вайнберг: q² рецессивті фенотип жиілігінен */
export function hardyWeinberg(recessivePhenotypeFreq: number) {
  const q = Math.sqrt(Math.max(0, Math.min(1, recessivePhenotypeFreq)));
  const p = 1 - q;
  return { p, q, AA: p * p, Aa: 2 * p * q, aa: q * q };
}
