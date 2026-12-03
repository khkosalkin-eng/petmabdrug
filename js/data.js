// ============================================================
// ទិន្នន័យសាកល្បង (MOCK) ប៉ុណ្ណោះ — មិនមែនជាព័ត៌មានវេជ្ជសាស្ត្របរិបូណ៌ទេ។
// កម្រិតប្រើ និងការណែនាំទាំងអស់ត្រូវមកពីប្រភពផ្លូវការ មុនពេលប្រើក្នុងការព្យាបាលពិត។
// ============================================================

import { GENERATED_DRUGS, GENERATED_INTERACTIONS } from "./drugs.generated.js";

export const PENDING = "[PENDING SOURCE]";

export const SOURCES = {
  src_mock_001: { title: "Mock source (សម្រាប់សាកល្បង)", publisher: "PetMabDrug team", year: 2026 },
  src_who_mf_2023: { title: "WHO Model Formulary (ឯកសារសង្ខេបខ្មែរដែលអ្នកប្រើផ្តល់ — ឯកសារយោងដើមមិនទាន់ផ្ទៀងផ្ទាត់)", publisher: "WHO", year: 2023 },
  src_who_aware_2022: { title: "WHO Model Formulary & WHO AWaRe Antibiotic Book (ឯកសារសង្ខេបខ្មែរដែលអ្នកប្រើផ្តល់ — ឯកសារយោងដើមមិនទាន់ផ្ទៀងផ្ទាត់)", publisher: "WHO", year: 2022 },
};

const mockDrug = (id, name_en, aliases, drug_class, interactions, status = "published") => ({
  id, name_en, name_km: "", aliases, drug_class,
  registration_kh: { status: "unknown" },
  summary_30s: ["[PENDING]"],
  sections: {
    overview: PENDING, indications: [PENDING],
    dosing: { adult: PENDING, child: PENDING, pregnancy: PENDING, renal: PENDING },
    adverse: [PENDING], warnings: [PENDING], interactions, pregnancy: [PENDING], monitoring: [PENDING],
  },
  governance: { source_ids: ["src_mock_001"], last_reviewed: "2026-10-01", version: 1, status },
});

// ថ្នាំពិត (WHO-based, រង់ចាំការពិនិត្យគ្លីនិក) បង្កើតពី content/drugs/*.txt + ថ្នាំសាកល្បង (mock)
export const DRUGS = [
  ...GENERATED_DRUGS,
  mockDrug("warfarin", "Warfarin", ["Coumadin"], "Anticoagulant",
    Object.keys(GENERATED_INTERACTIONS).filter(k => k.split("|").includes("warfarin")).map(k => k.split("|").find(x => x !== "warfarin"))),
  mockDrug("simvastatin", "Simvastatin", [], "Statin", ["amlodipine"]),
  mockDrug("mock-draft", "Mock Draft Drug", [], "Draft (hidden)", [], "draft"),
];

export const DISEASES = [
  {
    id: "hypertension",
    name_en: "Hypertension",
    name_km: "សម្ពាធឈាមខ្ពស់",
    aliases: ["HTN", "High blood pressure"],
    category: "Cardiovascular",
    icd10: "I10",
    summary_30s: [
      "ជំងឺសម្ពាធឈាមខ្ពស់ជាប់ជានិច្ច",
      "កត្តាហានិភ័យបេះដូង និងខួរក្បាល",
      "ព្យាបាល: ការរស់នៅ + ថ្នាំ",
    ],
    sections: [
      { key: "overview", title: "1. ទិដ្ឋភាពទូទៅ", body: "[ខ្លឹមសារ — PENDING]", open: false },
      { key: "presentation", title: "2. បង្ហាញរោគ (Presentation)", body: "[ខ្លឹមសារ — ភាគច្រើនគ្មានរោគសញ្ញា — PENDING]", pearl: "[PENDING]", open: true },
      { key: "workup", title: "3. ការពិនិត្យ (Workup)", body: "[ខ្លឹមសារ — PENDING]", open: false },
      { key: "treatment", title: "4. ការព្យាបាល (Treatment)", body: "[ខ្លឹមសារ — PENDING]", drugs: ["amlodipine", "enalapril"], calc: ["map"], warn: "គោលដៅសម្ពាធ ត្រូវតាមការណែនាំជាតិ", open: true },
      { key: "followup", title: "5. ការតាមដាន (Follow-up)", body: "[ខ្លឹមសារ — PENDING]", open: false },
    ],
    governance: { source_ids: ["src_mock_001"], last_reviewed: "2026-10-01", version: 2, status: "published" },
  },
  {
    id: "t2dm",
    name_en: "Type 2 diabetes",
    name_km: "ទឹកនោមផ្អែម",
    aliases: ["T2DM"],
    category: "Endocrine",
    icd10: "E11",
    summary_30s: ["[PENDING]"],
    sections: [
      { key: "overview", title: "1. ទិដ្ឋភាពទូទៅ", body: "[PENDING]", open: true },
    ],
    governance: { source_ids: ["src_mock_001"], last_reviewed: "2026-09-01", version: 1, status: "draft" },
  },
];

export const CALCULATORS = [
  { id: "bmi", name_en: "BMI", name_km: "លិបិតលម្អិត BMI", aliases: ["body mass index"], category: "គណនា" },
  { id: "map", name_en: "MAP (Mean Arterial Pressure)", name_km: "", aliases: ["MAP"], category: "គណនា" },
  { id: "egfr", name_en: "eGFR (CKD-EPI 2021)", name_km: "", aliases: ["GFR"], category: "គណនា" },
  { id: "crcl", name_en: "CrCl (Cockcroft-Gault)", name_km: "", aliases: ["creatinine clearance"], category: "គណនា" },
];

// អន្តរកម្ម បង្កើតស្វ័យប្រវត្តិពីឯកសារថ្នាំ (key = id តម្រៀប ភ្ជាប់ដោយ "|")
export const INTERACTIONS = { ...GENERATED_INTERACTIONS };
