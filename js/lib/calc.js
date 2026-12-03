// Clinical calculators — pure functions with input validation (unit-tested).
// Formulas are standard published equations; verify against the clinical review before release.

function num(v) {
  const n = typeof v === "number" ? v : parseFloat(v);
  return Number.isFinite(n) ? n : NaN;
}

/** BMI = weight (kg) / height (m)^2 */
export function bmi({ weightKg, heightCm }) {
  const w = num(weightKg), h = num(heightCm) / 100;
  if (!(w > 0 && w < 400) || !(h > 0.3 && h < 2.7)) return { error: "ទម្ងន់ ឬកម្ពស់មិនត្រឹមត្រូវ" };
  const value = w / (h * h);
  let category;
  if (value < 18.5) category = "ទម្ងន់តិច";
  else if (value < 25) category = "ធម្មតា";
  else if (value < 30) category = "ទម្ងន់លើស";
  else category = "ធាត់";
  return { value: round(value, 1), unit: "kg/m²", category };
}

/** MAP = DBP + (SBP − DBP) / 3 */
export function map({ sbp, dbp }) {
  const s = num(sbp), d = num(dbp);
  if (!(s > 0 && s < 300) || !(d > 0 && d < 200)) return { error: "សម្ពាធឈាមមិនត្រឹមត្រូវ" };
  if (d >= s) return { error: "DBP ត្រូវតែតិចជាង SBP" };
  return { value: round(d + (s - d) / 3, 0), unit: "mmHg" };
}

/**
 * CKD-EPI 2021 (race-free)
 * eGFR = 142 × min(Scr/κ,1)^α × max(Scr/κ,1)^−1.200 × 0.9938^Age × 1.012 [female]
 * κ = 0.7 (F) / 0.9 (M); α = −0.241 (F) / −0.302 (M). Scr in mg/dL.
 */
export function egfrCkdEpi2021({ scrMgDl, age, female }) {
  const scr = num(scrMgDl), a = num(age);
  if (!(scr > 0 && scr < 20)) return { error: "Creatinine មិនត្រឹមត្រូវ (mg/dL)" };
  if (!(a >= 18 && a <= 120)) return { error: "អាយុត្រូវស្ថិតក្នុង 18–120 (ប្រើ CKD-EPI សម្រាប់មនុស្សពេញវ័យ)" };
  const kappa = female ? 0.7 : 0.9;
  const alpha = female ? -0.241 : -0.302;
  let v = 142 * Math.pow(Math.min(scr / kappa, 1), alpha) * Math.pow(Math.max(scr / kappa, 1), -1.2) * Math.pow(0.9938, a);
  if (female) v *= 1.012;
  return { value: round(v, 0), unit: "mL/min/1.73m²", formula: "CKD-EPI 2021" };
}

/**
 * Cockcroft-Gault creatinine clearance
 * CrCl = (140 − age) × weight / (72 × Scr) × 0.85 [female]
 */
export function crclCockcroftGault({ scrMgDl, age, weightKg, female }) {
  const scr = num(scrMgDl), a = num(age), w = num(weightKg);
  if (!(scr > 0 && scr < 20)) return { error: "Creatinine មិនត្រឹមត្រូវ (mg/dL)" };
  if (!(a > 0 && a < 120)) return { error: "អាយុមិនត្រឹមត្រូវ" };
  if (!(w > 0 && w < 400)) return { error: "ទម្ងន់មិនត្រឹមត្រូវ" };
  let v = ((140 - a) * w) / (72 * scr);
  if (female) v *= 0.85;
  return { value: round(v, 0), unit: "mL/min", formula: "Cockcroft-Gault" };
}

function round(x, d) {
  const f = Math.pow(10, d);
  return Math.round(x * f) / f;
}
