// ─── Виртуалды зертхана модельдері ──────────────────────────────
// Оқу мақсатындағы жеңілдетілген, бірақ сапалық тұрғыдан дұрыс
// биологиялық тәуелділіктер. Әр функция таза — тестпен тексеріледі.

import { clamp, round } from "./utils";

/** Гаусс тәрізді қисық (оптимумы бар процестер үшін) */
function bell(x: number, opt: number, width: number): number {
  return Math.exp(-((x - opt) ** 2) / (2 * width ** 2));
}

/** Тұрақты «шу» — бірдей параметр бірдей нәтиже береді */
function noise(seed: number, amp: number): number {
  const s = Math.sin(seed * 12.9898) * 43758.5453;
  return (s - Math.floor(s) - 0.5) * 2 * amp;
}

// 1. Фотосинтез: элодеядан бөлінген O₂ көпіршіктері / минут
export interface PhotoParams {
  distanceCm: number; // шам мен өсімдік арасы 5..50
  co2: number; // NaHCO₃ % 0..1
  tempC: number; // 5..45
  lightColor: "white" | "red" | "blue" | "green";
}
export function photosynthesisRate(p: PhotoParams): number {
  // Жарық қарқындылығы ~ 1/d² (кері квадрат заңы)
  const intensity = clamp((10 / p.distanceCm) ** 2, 0, 4); // салыстырмалы
  const lightFactor = intensity / (intensity + 0.6); // қанығу
  const co2Factor = (p.co2 + 0.02) / (p.co2 + 0.25);
  const tempFactor = p.tempC > 40 ? bell(p.tempC, 30, 6) * 0.6 : bell(p.tempC, 30, 9);
  const colorFactor = { white: 1, red: 0.92, blue: 0.85, green: 0.25 }[p.lightColor];
  const rate = 60 * lightFactor * co2Factor * tempFactor * colorFactor;
  return Math.max(0, round(rate + noise(p.distanceCm + p.tempC + p.co2 * 10, 0.8), 0));
}

// 2. Осмос: картоп цилиндрінің массасының өзгерісі (%)
// Изотоникалық нүкте ≈ 0,30 М сахароза
export function osmosisMassChange(molarity: number, minutes = 30): number {
  const isotonic = 0.3;
  const timeFactor = 1 - Math.exp(-minutes / 25);
  const change = -38 * (molarity - isotonic) * timeFactor;
  return round(clamp(change, -25, 22), 1);
}
export function osmosisState(molarity: number): "hypotonic" | "isotonic" | "hypertonic" {
  if (molarity < 0.26) return "hypotonic";
  if (molarity > 0.34) return "hypertonic";
  return "isotonic";
}

// 3. Фермент белсенділігі
export type EnzymeId = "catalase" | "amylase" | "pepsin";
export const ENZYMES: Record<EnzymeId, { name: string; optT: number; optPH: number; substrate: string; product: string }> = {
  catalase: { name: "Каталаза (картоп)", optT: 37, optPH: 7, substrate: "Сутек асқын тотығы (H₂O₂)", product: "O₂ көпіршіктері" },
  amylase: { name: "Амилаза (сілекей)", optT: 37, optPH: 6.8, substrate: "Крахмал", product: "Мальтоза" },
  pepsin: { name: "Пепсин (асқазан)", optT: 37, optPH: 2, substrate: "Белок (жұмыртқа ағы)", product: "Пептидтер" },
};
export function enzymeActivity(enzyme: EnzymeId, tempC: number, pH: number, substratePct = 100): number {
  const e = ENZYMES[enzyme];
  let tFactor: number;
  if (tempC <= e.optT) tFactor = bell(tempC, e.optT, 14);
  else tFactor = tempC >= 60 ? 0 : Math.max(0, 1 - ((tempC - e.optT) / (60 - e.optT)) ** 1.6); // денатурация
  const pFactor = bell(pH, e.optPH, 1.3);
  const sFactor = substratePct / (substratePct + 20) / (100 / 120);
  return round(clamp(100 * tFactor * pFactor * sFactor, 0, 100), 1);
}

// 4. Жүрек соғу жиілігі
export type ActivityLevel = "rest" | "walk" | "jog" | "run" | "recovery";
export const ACTIVITY_LABEL: Record<ActivityLevel, string> = {
  rest: "Тыныштық",
  walk: "Жаяу жүру",
  jog: "Баяу жүгіру",
  run: "Жылдам жүгіру",
  recovery: "Қалпына келу (2 мин)",
};
export function heartRate(activity: ActivityLevel, age: number, fitness: "low" | "mid" | "high"): number {
  const resting = { low: 80, mid: 72, high: 60 }[fitness];
  const max = 220 - age;
  const reserve = max - resting;
  const intensity = { rest: 0, walk: 0.3, jog: 0.55, run: 0.82, recovery: 0 }[activity];
  let hr = resting + reserve * intensity;
  if (activity === "recovery") hr = resting + reserve * ({ low: 0.35, mid: 0.25, high: 0.15 }[fitness]);
  return Math.round(hr);
}
export function breathingRate(activity: ActivityLevel): number {
  return { rest: 16, walk: 22, jog: 30, run: 42, recovery: 24 }[activity];
}

// 5. Ашытқы тынысы (анаэробты): бөлінген CO₂ (мл)
export function yeastCO2(tempC: number, glucosePct: number, minutes: number): number {
  const tFactor = tempC >= 55 ? 0 : bell(tempC, 35, 9);
  const sFactor = glucosePct / (glucosePct + 3);
  const lag = Math.max(0, minutes - 2);
  return round(Math.max(0, 1.6 * tFactor * sFactor * lag * 4), 1);
}

// 6. Микроскоп
export const OBJECTIVES = [4, 10, 40] as const;
export function totalMagnification(eyepiece: number, objective: number): number {
  return eyepiece * objective;
}
/** Анықтық 0..1: фокус 50 нүктесінде ең жоғары, үлкен объективте сезімталырақ */
export function microscopeClarity(focus: number, objective: number): number {
  const optimal = objective === 4 ? 40 : objective === 10 ? 55 : 68;
  const tolerance = objective === 4 ? 18 : objective === 10 ? 11 : 6;
  return round(bell(focus, optimal, tolerance), 2);
}
export function microscopeOptimalFocus(objective: number): number {
  return objective === 4 ? 40 : objective === 10 ? 55 : 68;
}

// 7. Экожүйе популяциясы (дискретті Лотка–Вольтерра)
export interface EcoState {
  plants: number;
  herbivores: number;
  predators: number;
}
export function simulateEcosystem(start: EcoState, steps: number, drought = 0): EcoState[] {
  const out: EcoState[] = [start];
  let { plants, herbivores, predators } = start;
  const K = 1000 * (1 - drought * 0.5);
  for (let i = 0; i < steps; i++) {
    const growth = 0.35 * plants * (1 - plants / K);
    const eaten = 0.0012 * plants * herbivores;
    const hunted = 0.004 * herbivores * predators;
    const nPlants = plants + growth - eaten;
    const nHerb = herbivores + 0.25 * eaten - 0.08 * herbivores - hunted;
    const nPred = predators + 0.18 * hunted - 0.1 * predators;
    plants = Math.max(0, nPlants);
    herbivores = Math.max(0, nHerb);
    predators = Math.max(0, nPred);
    out.push({ plants: round(plants, 0), herbivores: round(herbivores, 0), predators: round(predators, 0) });
  }
  return out;
}
export function ecosystemStatus(series: EcoState[]): { ok: boolean; text: string } {
  const last = series[series.length - 1];
  if (last.predators < 1 && last.herbivores < 1) return { ok: false, text: "Экожүйе күйреді: тұтынушылар жойылды." };
  if (last.predators < 1) return { ok: false, text: "Жыртқыштар жойылды — шөпқоректілер бақылаусыз көбейеді." };
  if (last.herbivores < 1) return { ok: false, text: "Шөпқоректілер жойылды — жыртқыштар қорексіз қалды." };
  if (last.plants < 50) return { ok: false, text: "Өсімдіктер таусылды — продуценттер жетіспейді." };
  return { ok: true, text: "Экожүйе тұрақты: барлық трофикалық деңгей сақталды." };
}
