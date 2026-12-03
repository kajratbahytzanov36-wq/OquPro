import { test } from "node:test";
import assert from "node:assert/strict";
import { POINT_VALUES, levelFor, totalPoints, tryAward, earnedAchievements } from "../lib/points.ts";
import type { PointEntry, StudentData } from "../lib/types.ts";

test("ұпай мөлшерлері спецификацияға сай", () => {
  assert.deepEqual(POINT_VALUES, { lesson: 10, quiz: 20, lab: 30, challenge: 40, research: 100 });
});

test("бір кілт үшін ұпай екі рет берілмейді", () => {
  let ledger: PointEntry[] = [];
  const a = tryAward(ledger, "lesson:g7-cell", "lesson", "Жасуша");
  assert.ok(a);
  ledger = a!;
  assert.equal(totalPoints(ledger), 10);
  assert.equal(tryAward(ledger, "lesson:g7-cell", "lesson", "Жасуша"), null);
  ledger = tryAward(ledger, "research:x", "research", "Жоба")!;
  assert.equal(totalPoints(ledger), 110);
});

test("деңгейлер", () => {
  assert.equal(levelFor(0).level.name, "BIO STARTER");
  assert.equal(levelFor(149).level.name, "BIO STARTER");
  assert.equal(levelFor(150).level.name, "BIO EXPLORER");
  assert.equal(levelFor(400).level.name, "BIO EXPERT");
  assert.equal(levelFor(800).level.name, "BIO GENIUS");
  const m = levelFor(5000);
  assert.equal(m.level.name, "BIO MASTER");
  assert.equal(m.next, null);
  assert.equal(m.progress, 1);
  assert.ok(Math.abs(levelFor(275).progress - 0.5) < 1e-9);
});

test("жетістіктер күйден есептеледі", () => {
  const d: StudentData = {
    completedLessons: ["a"], points: [], quizAttempts: [], labResults: [], research: [], activity: [], chat: [], questProgress: { cell: 3 }, flags: { punnett: true },
  } as unknown as StudentData;
  const ids = earnedAchievements(d).map((a) => a.id);
  assert.ok(ids.includes("first-lesson"));
  assert.ok(ids.includes("geneticist"));
  assert.ok(ids.includes("quester"));
  assert.ok(!ids.includes("ecologist"));
});
