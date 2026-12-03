import { test } from "node:test";
import assert from "node:assert/strict";
import { gradeQuestion, gradeQuiz, isAnswered } from "../lib/quiz.ts";
import type { Question } from "../lib/types.ts";

const qs: Question[] = [
  { id: "1", type: "mcq", prompt: "?", options: ["a", "b"], answer: 1, explanation: "", topicId: "t1" },
  { id: "2", type: "tf", prompt: "?", answer: false, explanation: "", topicId: "t1" },
  { id: "3", type: "match", prompt: "?", pairs: [{ left: "A", right: "1" }, { left: "B", right: "2" }], explanation: "", topicId: "t2" },
  { id: "4", type: "fill", prompt: "?", text: "___ және ___", blanks: [["хлорофилл"], ["оттек", "O2"]], explanation: "", topicId: "t2" },
  { id: "5", type: "short", prompt: "?", keywords: [["жарық"], ["глюкоза", "қант"]], minKeywords: 2, sample: "", explanation: "", topicId: "t2" },
  { id: "6", type: "image", prompt: "?", figure: "heart", options: ["x", "y", "z"], answer: 2, explanation: "" },
];

test("әр сұрақ түрі дұрыс тексеріледі", () => {
  assert.equal(gradeQuestion(qs[0], 1).correct, true);
  assert.equal(gradeQuestion(qs[0], 0).correct, false);
  assert.equal(gradeQuestion(qs[1], false).correct, true);
  assert.equal(gradeQuestion(qs[2], { A: "1", B: "2" }).correct, true);
  assert.equal(gradeQuestion(qs[2], { A: "2", B: "1" }).correct, false);
  assert.equal(gradeQuestion(qs[3], ["Хлорофилл ", "o2"]).correct, true);
  assert.equal(gradeQuestion(qs[3], ["хлорофилл", "азот"]).correct, false);
  assert.equal(gradeQuestion(qs[4], "Жарықта қант түзіледі").correct, true);
  assert.equal(gradeQuestion(qs[4], "жарық керек").correct, false);
  assert.equal(gradeQuestion(qs[5], 2).correct, true);
});

test("тест бағасы мен тақырып бойынша талдау", () => {
  const r = gradeQuiz(qs, { "1": 1, "2": true, "3": { A: "1", B: "2" }, "6": 2 });
  assert.equal(r.total, 6);
  assert.equal(r.score, 3);
  assert.equal(r.percent, 50);
  assert.deepEqual(r.topicBreakdown.t1, { correct: 1, total: 2 });
  assert.deepEqual(r.topicBreakdown.t2, { correct: 1, total: 3 });
});

test("жауап берілгенін анықтау", () => {
  assert.equal(isAnswered(qs[0], undefined), false);
  assert.equal(isAnswered(qs[1], false), true);
  assert.equal(isAnswered(qs[3], ["", ""]), false);
});
