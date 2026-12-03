import { test } from "node:test";
import assert from "node:assert/strict";
import { enzymeActivity, heartRate, microscopeClarity, microscopeOptimalFocus, osmosisMassChange, osmosisState, photosynthesisRate, simulateEcosystem, totalMagnification, yeastCO2 } from "../lib/sims.ts";

test("фотосинтез: шам жақын болса жылдамдық жоғары, жасыл жарық әлсіз", () => {
  const base = { co2: 0.5, tempC: 25, lightColor: "white" as const };
  assert.ok(photosynthesisRate({ ...base, distanceCm: 10 }) > photosynthesisRate({ ...base, distanceCm: 40 }));
  assert.ok(photosynthesisRate({ ...base, distanceCm: 10, lightColor: "green" }) < photosynthesisRate({ ...base, distanceCm: 10 }));
  assert.ok(photosynthesisRate({ ...base, distanceCm: 10, tempC: 45 }) < photosynthesisRate({ ...base, distanceCm: 10, tempC: 30 }));
});

test("осмос: изотоникалық нүкте ~0,3 М", () => {
  assert.ok(osmosisMassChange(0) > 0);
  assert.ok(osmosisMassChange(1) < 0);
  assert.equal(Math.abs(osmosisMassChange(0.3)), 0);
  assert.equal(osmosisState(0.1), "hypotonic");
  assert.equal(osmosisState(0.3), "isotonic");
  assert.equal(osmosisState(0.8), "hypertonic");
});

test("фермент: оптимумда ең белсенді, 60 °C-та денатурация", () => {
  assert.ok(enzymeActivity("amylase", 37, 7) > enzymeActivity("amylase", 15, 7));
  assert.equal(enzymeActivity("amylase", 70, 7), 0);
  assert.ok(enzymeActivity("pepsin", 37, 2) > enzymeActivity("pepsin", 37, 8));
});

test("жүрек соғуы мен ашытқы", () => {
  assert.ok(heartRate("run", 14, "mid") > heartRate("rest", 14, "mid"));
  assert.ok(heartRate("rest", 14, "high") < heartRate("rest", 14, "low"));
  assert.ok(heartRate("run", 14, "mid") <= 220 - 14);
  assert.ok(yeastCO2(35, 5, 20) > yeastCO2(10, 5, 20));
  assert.equal(yeastCO2(60, 5, 20), 0);
  assert.equal(yeastCO2(35, 0, 20), 0);
});

test("микроскоп", () => {
  assert.equal(totalMagnification(10, 40), 400);
  assert.ok(microscopeClarity(microscopeOptimalFocus(40), 40) > 0.99);
  assert.ok(microscopeClarity(20, 40) < 0.1);
});

test("экожүйе симуляциясы теріс сан бермейді", () => {
  const s = simulateEcosystem({ plants: 700, herbivores: 120, predators: 18 }, 50, 0.8);
  assert.equal(s.length, 51);
  assert.ok(s.every((x) => x.plants >= 0 && x.herbivores >= 0 && x.predators >= 0));
});
