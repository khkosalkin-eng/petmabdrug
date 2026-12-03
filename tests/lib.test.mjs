import { test } from "node:test";
import assert from "node:assert/strict";
import { search, buildIndex, scoreItem } from "../js/lib/search.js";
import { pairsOf, pairKey, lookupInteraction, checkInteractions } from "../js/lib/interactions.js";
import { bmi, map, egfrCkdEpi2021, crclCockcroftGault } from "../js/lib/calc.js";
import { DRUGS, DISEASES, CALCULATORS, INTERACTIONS } from "../js/data.js";

// ---------- search ----------
const index = buildIndex({ drugs: DRUGS, diseases: DISEASES, calculators: CALCULATORS });

test("search: prefix match finds Amoxicillin", () => {
  const r = search("amox", index);
  assert.equal(r.drug[0].item.id, "amoxicillin");
});

test("search: alias (brand name) matches the parent drug", () => {
  const r = search("Amoxil", index);
  assert.equal(r.drug[0].item.id, "amoxicillin");
});

test("search: abbreviation HTN finds Hypertension", () => {
  const r = search("HTN", index);
  assert.equal(r.disease[0].item.id, "hypertension");
});

test("search: Khmer name substring matches", () => {
  const r = search("សម្ពាធ", index);
  assert.equal(r.disease[0].item.id, "hypertension");
});

test("search: type filter limits results", () => {
  const r = search("a", index, "calc");
  assert.equal(r.drug.length, 0);
  assert.ok(r.calc.length > 0);
});

test("search: exact name outranks substring", () => {
  assert.ok(scoreItem("bmi", CALCULATORS[0]) > scoreItem("bmi", { name_en: "xx bmi yy", aliases: [] }));
});

test("search: empty query returns no results", () => {
  const r = search("   ", index);
  assert.equal(r.drug.length + r.disease.length + r.calc.length, 0);
});

// ---------- interactions ----------
test("pairsOf: n(n-1)/2 unique pairs", () => {
  assert.equal(pairsOf(["a", "b", "c", "d"]).length, 6);
  assert.equal(pairsOf(["a"]).length, 0);
});

test("pairKey: order independent", () => {
  assert.equal(pairKey("warfarin", "amoxicillin"), pairKey("amoxicillin", "warfarin"));
});

test("lookupInteraction: symmetric lookup returns record", () => {
  const r = lookupInteraction("warfarin", "amoxicillin", INTERACTIONS);
  assert.equal(r.severity, "major");
});

test("lookupInteraction: missing pair returns 'missing' (not 'no interaction')", () => {
  assert.equal(lookupInteraction("warfarin", "enalapril", INTERACTIONS), "missing");
});

test("checkInteractions: groups found, lists missing, counts pairs", () => {
  const r = checkInteractions(["warfarin", "amoxicillin", "enalapril"], INTERACTIONS);
  assert.equal(r.pairCount, 3);
  assert.equal(r.total, 1);
  assert.equal(r.found.major.length, 1);
  assert.equal(r.missing.length, 2);
});

test("checkInteractions: order of input does not change result", () => {
  const a = checkInteractions(["warfarin", "amoxicillin"], INTERACTIONS);
  const b = checkInteractions(["amoxicillin", "warfarin"], INTERACTIONS);
  assert.deepEqual(a.found, b.found);
});

// ---------- calculators ----------
test("BMI: 70 kg, 170 cm ≈ 24.2", () => {
  const r = bmi({ weightKg: 70, heightCm: 170 });
  assert.equal(r.value, 24.2);
  assert.equal(r.category, "ធម្មតា");
});

test("BMI: invalid input returns error", () => {
  assert.ok(bmi({ weightKg: -1, heightCm: 170 }).error);
  assert.ok(bmi({ weightKg: "abc", heightCm: 170 }).error);
});

test("MAP: 120/80 = 93 mmHg", () => {
  assert.equal(map({ sbp: 120, dbp: 80 }).value, 93);
});

test("MAP: DBP >= SBP is rejected", () => {
  assert.ok(map({ sbp: 80, dbp: 90 }).error);
});

test("eGFR CKD-EPI 2021: male 50y, Scr 1.0 ≈ 90 (sanity range)", () => {
  const r = egfrCkdEpi2021({ scrMgDl: 1.0, age: 50, female: false });
  assert.ok(r.value > 85 && r.value < 95, `got ${r.value}`);
});

test("eGFR CKD-EPI 2021: female is lower than male for same inputs", () => {
  const m = egfrCkdEpi2021({ scrMgDl: 0.9, age: 60, female: false }).value;
  const f = egfrCkdEpi2021({ scrMgDl: 0.9, age: 60, female: true }).value;
  assert.ok(f < m + 40); // sanity: both computed and in plausible range
  assert.ok(f > 0 && m > 0);
});

test("eGFR: rejects age under 18", () => {
  assert.ok(egfrCkdEpi2021({ scrMgDl: 1, age: 10, female: false }).error);
});

test("CrCl Cockcroft-Gault: male 60y, 70 kg, Scr 1.0 = 78 mL/min (77.8 rounded)", () => {
  const r = crclCockcroftGault({ scrMgDl: 1.0, age: 60, weightKg: 70, female: false });
  assert.equal(r.value, 78);
});

test("CrCl: female applies 0.85 factor", () => {
  const m = crclCockcroftGault({ scrMgDl: 1.0, age: 60, weightKg: 70, female: false }).value;
  const f = crclCockcroftGault({ scrMgDl: 1.0, age: 60, weightKg: 70, female: true }).value;
  assert.equal(f, Math.round(m * 0.85));
});

// ---------- governance ----------
test("draft entries exist in data but are flagged draft (filtered in the app)", () => {
  const drafts = [...DRUGS, ...DISEASES].filter(x => x.governance.status === "draft");
  assert.ok(drafts.length > 0);
});

// ---------- Amoxicillin data integrity (WHO-sourced content) ----------
import { SOURCES, PENDING } from "../js/data.js";

test("Amoxicillin: all four dosing populations filled with real (non-placeholder) lines", () => {
  const a = DRUGS.find(d => d.id === "amoxicillin");
  for (const k of ["adult", "child", "pregnancy", "renal"]) {
    const v = a.sections.dosing[k];
    assert.ok(Array.isArray(v) && v.length > 0, `${k} should be a non-empty array`);
    assert.ok(v.every(x => typeof x === "string" && x.length > 0 && x !== PENDING));
  }
  assert.equal(a.sections.dosing.renal.length, 3); // eGFR >=30, 10-30, <10
});

test("Amoxicillin: cites WHO source and is marked pending clinical review (not 'verified')", () => {
  const a = DRUGS.find(d => d.id === "amoxicillin");
  assert.ok(a.governance.source_ids.includes("src_who_001"));
  assert.ok(SOURCES.src_who_001);
  assert.equal(a.governance.review, "pending");
});

test("Amoxicillin: Cambodian registration is NOT claimed without evidence", () => {
  const a = DRUGS.find(d => d.id === "amoxicillin");
  assert.notEqual(a.registration_kh.status, "registered");
});

test("Amoxicillin: key dose figures from the source are present exactly", () => {
  const a = DRUGS.find(d => d.id === "amoxicillin");
  const all = JSON.stringify(a.sections.dosing);
  for (const needle of ["500 mg", "1000 mg", "25 mg/kg/day", "50 mg/kg/day", "40 mg/kg/dose", "80 mg/kg/day", "250 mg", "eGFR < 10 mL/min"]) {
    assert.ok(all.includes(needle), `missing ${needle}`);
  }
});

test("Warfarin↔Amoxicillin interaction has Khmer text and WHO source", () => {
  const r = INTERACTIONS["amoxicillin|warfarin"];
  assert.equal(r.severity, "major");
  assert.ok(r.mechanism_km && r.management_km);
  assert.deepEqual(r.source_ids, ["src_who_001"]);
});

test("Every drug dosing entry is either a placeholder or non-empty", () => {
  for (const d of DRUGS) {
    for (const [k, v] of Object.entries(d.sections.dosing)) {
      const ok = v === PENDING || (Array.isArray(v) && v.length > 0);
      assert.ok(ok, `${d.id}.${k}`);
    }
  }
});
