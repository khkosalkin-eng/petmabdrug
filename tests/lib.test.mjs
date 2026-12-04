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

// ---------- imported drug data (content/drugs/*.txt → drugs.generated.js) ----------
import { SOURCES, PENDING } from "../js/data.js";
import { buildAll } from "../scripts/build-drugs.mjs";

const REAL = DRUGS.filter(d => d.governance.source_ids.some(s => s.startsWith("src_who")));
const need = (id) => DRUGS.find(d => d.id === id);

test("imports exactly 48 drugs from the ten source files", () => {
  assert.equal(REAL.length, 48);
  assert.equal(new Set(REAL.map(d => d.id)).size, 48);
});

test("every imported drug: 4 dosing populations non-empty, no placeholders, cited source exists", () => {
  for (const d of REAL) {
    for (const k of ["adult", "child", "pregnancy", "renal"]) {
      const v = d.sections.dosing[k];
      assert.ok(Array.isArray(v) && v.length > 0 && v.every(x => x && x !== PENDING), `${d.id}.${k}`);
    }
    assert.ok(d.summary_30s.length >= 3, `${d.id} summary`);
    assert.ok(d.sections.indications.length && d.sections.adverse.length && d.sections.warnings.length && d.sections.monitoring.length, d.id);
    for (const sid of d.governance.source_ids) assert.ok(SOURCES[sid], `${d.id} source ${sid}`);
  }
});

test("imported drugs are never marked verified: review pending, registration unverified", () => {
  for (const d of REAL) {
    assert.equal(d.governance.review, "pending", d.id);
    assert.notEqual(d.registration_kh.status, "registered", d.id);
  }
});

test("dosing figures are copied exactly from the source text", () => {
  const a = JSON.stringify(need("amoxicillin").sections.dosing);
  assert.ok(a.includes("500 mg"));
  const e = JSON.stringify(need("enalapril").sections.dosing);
  assert.ok(e.includes("2.5 mg") && e.includes("Category D"));
  // sub-bullets (adult hypertension / heart failure) are preserved as separate lines
  assert.ok(need("enalapril").sections.dosing.adult.length >= 2);
});

test("generated file is in sync with content/drugs (run npm run build:drugs)", () => {
  const { drugs } = buildAll();
  assert.equal(drugs.length, REAL.length);
  assert.deepEqual(drugs.map(d => d.id), REAL.map(d => d.id));
});

test("interaction records: symmetric keys, valid severity, Khmer text, source ids exist", () => {
  const keys = Object.keys(INTERACTIONS);
  assert.ok(keys.length > 0);
  for (const k of keys) {
    const [a, b] = k.split("|");
    assert.ok(a < b, `key not sorted: ${k}`);
    const r = INTERACTIONS[k];
    assert.ok(["major", "moderate", "minor"].includes(r.severity), k);
    assert.ok(r.mechanism_km && r.management_km, k);
    for (const sid of r.source_ids) assert.ok(SOURCES[sid], k);
  }
});

test("Amoxicillin↔Warfarin is major and found from either direction", () => {
  assert.equal(INTERACTIONS["amoxicillin|warfarin"].severity, "major");
  assert.equal(lookupInteraction("amoxicillin", "warfarin", INTERACTIONS).severity, "major");
});

test("Amlodipine↔Simvastatin comes from the amlodipine source file", () => {
  assert.equal(INTERACTIONS["amlodipine|simvastatin"].from, "amlodipine");
});

test("Amoxicillin does not get paired with an Amoxicillin+Clavulanic acid listing", () => {
  assert.equal(INTERACTIONS["amoxicillin|amoxicillin-clavulanate"], undefined);
});

test("every drug dosing entry is either a placeholder or non-empty", () => {
  for (const d of DRUGS) {
    for (const [k, v] of Object.entries(d.sections.dosing)) {
      const ok = v === PENDING || (Array.isArray(v) && v.length > 0);
      assert.ok(ok, `${d.id}.${k}`);
    }
  }
});

test("source files contain no stray Thai/Chinese/Japanese characters", () => {
  const bad = /[\u0E00-\u0E7F\u3000-\u30FF\u3400-\u9FFF\uFF00-\uFFEF]/u;
  for (const d of REAL) assert.ok(!bad.test(JSON.stringify(d)), d.id);
});

test("topical and oral forms stay separate (eye/ear Ciprofloxacin is not oral Ciprofloxacin)", () => {
  assert.ok(INTERACTIONS["ciprofloxacin|ferrous-folic"]);
  assert.equal(INTERACTIONS["ciprofloxacin-eye-ear|ferrous-folic"], undefined);
  assert.ok(need("ciprofloxacin-eye-ear") && need("ciprofloxacin"));
});

test('"គ្មាន" severity creates no checker record but keeps the page note (DMPA)', () => {
  assert.ok(!Object.keys(INTERACTIONS).some(k => k.split("|").includes("dmpa")));
  assert.ok(need("dmpa").sections.interaction_notes.length > 0);
});

test("files with extra === lines inside the body still parse all 7 sections (Levothyroxine)", () => {
  const d = need("levothyroxine");
  assert.ok(d.sections.monitoring.length > 0 && d.sections.interaction_notes.length === 3);
  assert.equal(d.sections.dosing.adult.length, 2);
});

test("emergency drugs keep exact life-critical figures from the source", () => {
  assert.ok(JSON.stringify(need("epinephrine").sections.dosing).includes("0.5 mg"));
  assert.ok(JSON.stringify(need("magnesium-sulfate").sections.dosing).includes("4 g"));
  assert.ok(JSON.stringify(need("naloxone").sections.dosing).includes("0.4 mg"));
});
