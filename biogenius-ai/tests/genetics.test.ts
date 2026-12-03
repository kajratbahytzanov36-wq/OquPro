import { test } from "node:test";
import assert from "node:assert/strict";
import { complementDna, cross, fractionString, hardyWeinberg, parseGenotype, probabilityOfGenotype, probabilityOfPhenotype, transcribe, translate, gcContent } from "../lib/genetics.ts";

const L = (s: string) => parseGenotype(s).loci;

test("генотипті талдау және қателер", () => {
  assert.deepEqual(L("aA"), [["A", "a"]]);
  assert.equal(parseGenotype("Ab").ok, false);
  assert.equal(parseGenotype("AaA").ok, false);
  assert.equal(parseGenotype("AaAa").ok, false);
  assert.equal(parseGenotype("AaBbCcDd").ok, false);
  assert.equal(parseGenotype("").ok, false);
});

test("моногибридті будандастыру Aa × Aa → 1:2:1 және 3:1", () => {
  const r = cross(L("Aa"), L("Aa"));
  assert.equal(r.genotypeRatio.split(" : ").map(Number).sort().join(","), "1,1,2");
  assert.deepEqual(r.genotypes.map((g) => [g.genotype, g.count]).sort(), [["AA", 1], ["Aa", 2], ["aa", 1]]);
  assert.equal(r.phenotypeRatio, "3 : 1");
  assert.equal(r.grid.length, 2);
});

test("талдаушы будандастыру Aa × aa → 1:1", () => {
  const r = cross(L("Aa"), L("aa"));
  assert.equal(r.phenotypeRatio, "1 : 1");
});

test("дигибридті будандастыру AaBb × AaBb → 9:3:3:1", () => {
  const r = cross(L("AaBb"), L("AaBb"));
  assert.equal(r.phenotypeRatio, "9 : 3 : 3 : 1");
  assert.equal(r.total, 16);
  assert.equal(r.grid.length, 4);
  assert.equal(r.genotypes.length, 9);
});

test("тригибридті будандастыру: 27:9:9:9:3:3:3:1", () => {
  const r = cross(L("AaBbCc"), L("AaBbCc"));
  assert.equal(r.total, 64);
  assert.equal(r.phenotypeRatio, "27 : 9 : 9 : 9 : 3 : 3 : 3 : 1");
});

test("ықтималдықтар", () => {
  assert.equal(probabilityOfGenotype(L("AaBb"), L("AaBb"), "aabb"), 1 / 16);
  assert.equal(probabilityOfGenotype(L("AaBb"), L("Aabb"), "aabb"), 1 / 8);
  assert.equal(probabilityOfPhenotype(L("Aa"), L("Aa"), [true]), 3 / 4);
  assert.equal(fractionString(3 / 16), "3/16");
  assert.equal(fractionString(0.5), "1/2");
});

test("ДНҚ → мРНҚ → ақуыз", () => {
  assert.equal(complementDna("ATGC"), "TACG");
  assert.equal(transcribe("ATGGCC"), "AUGGCC");
  const t = translate(transcribe("CCATGTTTGGCTAAGG"));
  assert.equal(t.start, 2);
  assert.deepEqual(t.protein, ["Met", "Phe", "Gly"]);
  assert.equal(t.stopped, true);
  assert.equal(translate("CCCGGG").start, -1);
  assert.equal(gcContent("GGCC"), 100);
});

test("Харди–Вайнберг", () => {
  const h = hardyWeinberg(0.04);
  assert.ok(Math.abs(h.q - 0.2) < 1e-9);
  assert.ok(Math.abs(h.Aa - 0.32) < 1e-9);
  assert.ok(Math.abs(h.AA + h.Aa + h.aa - 1) < 1e-9);
});
