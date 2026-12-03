// Мазмұн тұтастығы: сілтемелер бар тақырыптарға сілтейді, қоректік тізбек тексерісі
import { test } from "node:test";
import assert from "node:assert/strict";
import { TOPICS } from "../data/curriculum.ts";
import { ATLAS } from "../data/atlas.ts";
import { LABS } from "../data/labs.ts";
import { BODY_SYSTEMS } from "../data/anatomy.ts";
import { QUESTS } from "../data/quests.ts";
import { EXTRA_QUESTIONS } from "../data/quizBank.ts";
import { FEEDING, ORGANISMS, validateChain } from "../data/eco.ts";
import { GRADES } from "../lib/types.ts";

const ids = new Set(TOPICS.map((t) => t.id));

test("барлық сыныптарда тақырыптар бар, id бірегей", () => {
  assert.equal(ids.size, TOPICS.length);
  for (const g of GRADES) assert.ok(TOPICS.filter((t) => t.grade === g).length >= 8, `${g}-сынып`);
});

test("әр тақырыпта мақсат, теория және сұрақ бар", () => {
  for (const t of TOPICS) {
    assert.ok(t.objectives.length && t.summary.length, t.id);
    assert.ok(t.questions.length >= 2, `${t.id}: сұрақ аз`);
  }
});

test("сұрақ id-лары бірегей", () => {
  const all = [...TOPICS.flatMap((t) => t.questions), ...EXTRA_QUESTIONS, ...BODY_SYSTEMS.flatMap((b) => b.quiz), ...QUESTS.flatMap((q) => q.levels.flatMap((l) => l.questions))];
  const seen = new Set<string>();
  for (const q of all) {
    assert.ok(!seen.has(q.id), `қайталанған: ${q.id}`);
    seen.add(q.id);
    if (q.type === "mcq" || q.type === "image") assert.ok(q.answer >= 0 && q.answer < q.options.length, q.id);
  }
});

test("сілтемелер бар тақырыптарға бағытталған", () => {
  for (const a of ATLAS) for (const r of a.related) assert.ok(ids.has(r), `atlas ${a.id} → ${r}`);
  for (const l of LABS) assert.ok(ids.has(l.topicId), `lab ${l.id} → ${l.topicId}`);
  for (const b of BODY_SYSTEMS) if (b.lessonId) assert.ok(ids.has(b.lessonId), `body ${b.id} → ${b.lessonId}`);
  for (const q of EXTRA_QUESTIONS) if (q.topicId) assert.ok(ids.has(q.topicId), `bank ${q.id} → ${q.topicId}`);
});

test("квесттер: 3 деңгей, әрқайсысында 3 сұрақ", () => {
  for (const q of QUESTS) {
    assert.equal(q.levels.length, 3, q.id);
    for (const l of q.levels) assert.equal(l.questions.length, 3, `${q.id}: ${l.title}`);
  }
});

test("қоректік тізбекті тексеру", () => {
  assert.equal(validateChain(["betege", "saryshunak", "zhylan", "kyran"]).ok, true);
  assert.equal(validateChain(["betege", "koyan", "kaskyr"]).ok, true);
  const bad = validateChain(["saryshunak", "betege", "kyran"]);
  assert.equal(bad.ok, false);
  assert.ok(bad.errors.some((e) => e.index === 0));
  assert.equal(validateChain(["betege", "koyan"]).ok, false);
  for (const [f, e] of FEEDING) assert.ok(ORGANISMS.some((o) => o.id === f) && ORGANISMS.some((o) => o.id === e), `${f}→${e}`);
});
