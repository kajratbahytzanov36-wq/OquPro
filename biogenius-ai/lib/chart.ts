// Диаграмма палитрасы: қараңғы бетке (#17253A) тексерілген категориялық реттілік
// (жарықтық диапазоны, түсті ажырата алмаушылыққа төзімділік, контраст ≥ 3:1).
export const SERIES = ["#17A884", "#8B7CFF", "#C98A1E", "#E0559B"] as const;
export const AXIS = { stroke: "#64748B", fontSize: 12, tickLine: false, axisLine: false } as const;
export const GRID = "rgba(148,163,184,0.12)";
export const TOOLTIP = {
  contentStyle: { background: "#111C2E", border: "1px solid rgba(255,255,255,0.12)", borderRadius: 12, color: "#F8FAFC", fontSize: 12 },
  labelStyle: { color: "#CBD5E1" },
  itemStyle: { color: "#F8FAFC" },
  cursor: { stroke: "rgba(148,163,184,0.4)", strokeWidth: 1 },
} as const;
