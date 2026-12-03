import { test } from "node:test";
import assert from "node:assert/strict";
import { demoAnswer } from "../lib/ai-demo.ts";

test("демо-ассистент тақырып бойынша жауап береді", () => {
  const a = demoAnswer("Фотосинтез дегеніміз не?", 7);
  assert.ok(a.toLowerCase().includes("фотосинтез"));
});

test("демо-ассистент жаттығу сұрақтарын құрастырады", () => {
  const a = demoAnswer("Осмос бойынша сұрақтар құрастыр", 10);
  assert.ok(a.includes("<details>"));
});
