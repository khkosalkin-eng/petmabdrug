// ============================================================
// ទិន្នន័យសាកល្បង (MOCK) ប៉ុណ្ណោះ — មិនមែនជាព័ត៌មានវេជ្ជសាស្ត្របរិបូណ៌ទេ។
// កម្រិតប្រើ និងការណែនាំទាំងអស់ត្រូវមកពីប្រភពផ្លូវការ មុនពេលប្រើក្នុងការព្យាបាលពិត។
// ============================================================

export const PENDING = "[PENDING SOURCE]";

export const SOURCES = {
  src_mock_001: { title: "Mock source (សម្រាប់សាកល្បង)", publisher: "PetMabDrug team", year: 2026 },
};

export const DRUGS = [
  {
    id: "amoxicillin",
    name_en: "Amoxicillin",
    name_km: "អាម៉ុកស៊ីស៊ីលីន",
    aliases: ["Amoxil", "Amox"],
    drug_class: "Penicillin antibiotic",
    registration_kh: { status: "registered" },
    summary_30s: [
      "ប្រើព្យាបាលការឆ្លងបាក់តេរីមួយចំនួន",
      "កែកម្រិតតាម eGFR → ពិនិត្យដោយគណនា eGFR",
      "អន្តរកម្មធ្ងន់ធ្ងរ: Warfarin → ពិនិត្យ INR",
    ],
    sections: {
      overview: "[ខ្លឹមសារទិដ្ឋភាពទូទៅ — PENDING]",
      indications: ["[ការឆ្លងផ្លូវដង្ហើម — PENDING]", "[ការឆ្លងផ្លូវទឹកនោម — PENDING]"],
      dosing: {
        adult: PENDING,
        child: PENDING,
        pregnancy: PENDING,
        renal: PENDING,
      },
      adverse: ["[PENDING]"],
      warnings: ["[PENDING]"],
      interactions: ["warfarin"],
      pregnancy: ["[PENDING]"],
      monitoring: ["[PENDING]"],
    },
    governance: { source_ids: ["src_mock_001"], last_reviewed: "2026-11-01", version: 3, status: "published" },
  },
  {
    id: "amlodipine",
    name_en: "Amlodipine",
    name_km: "",
    aliases: [],
    drug_class: "Calcium channel blocker",
    registration_kh: { status: "unknown" },
    summary_30s: ["[PENDING]"],
    sections: { overview: PENDING, indications: [PENDING], dosing: { adult: PENDING, child: PENDING, pregnancy: PENDING, renal: PENDING },
      adverse: [PENDING], warnings: [PENDING], interactions: ["simvastatin"], pregnancy: [PENDING], monitoring: [PENDING] },
    governance: { source_ids: ["src_mock_001"], last_reviewed: "2026-10-01", version: 1, status: "published" },
  },
  {
    id: "enalapril",
    name_en: "Enalapril",
    name_km: "",
    aliases: ["ACEi"],
    drug_class: "ACE inhibitor",
    registration_kh: { status: "unknown" },
    summary_30s: ["[PENDING]"],
    sections: { overview: PENDING, indications: [PENDING], dosing: { adult: PENDING, child: PENDING, pregnancy: PENDING, renal: PENDING },
      adverse: [PENDING], warnings: [PENDING], interactions: [], pregnancy: [PENDING], monitoring: [PENDING] },
    governance: { source_ids: ["src_mock_001"], last_reviewed: "2026-10-01", version: 1, status: "draft" },
  },
  {
    id: "warfarin",
    name_en: "Warfarin",
    name_km: "",
    aliases: ["Coumadin"],
    drug_class: "Anticoagulant",
    registration_kh: { status: "unknown" },
    summary_30s: ["[PENDING]"],
    sections: { overview: PENDING, indications: [PENDING], dosing: { adult: PENDING, child: PENDING, pregnancy: PENDING, renal: PENDING },
      adverse: [PENDING], warnings: [PENDING], interactions: ["amoxicillin"], pregnancy: [PENDING], monitoring: [PENDING] },
    governance: { source_ids: ["src_mock_001"], last_reviewed: "2026-10-01", version: 1, status: "published" },
  },
  {
    id: "simvastatin",
    name_en: "Simvastatin",
    name_km: "",
    aliases: [],
    drug_class: "Statin",
    registration_kh: { status: "unknown" },
    summary_30s: ["[PENDING]"],
    sections: { overview: PENDING, indications: [PENDING], dosing: { adult: PENDING, child: PENDING, pregnancy: PENDING, renal: PENDING },
      adverse: [PENDING], warnings: [PENDING], interactions: ["amlodipine"], pregnancy: [PENDING], monitoring: [PENDING] },
    governance: { source_ids: ["src_mock_001"], last_reviewed: "2026-10-01", version: 1, status: "published" },
  },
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

// Mock interactions — symmetric key = sorted ids joined by "|"
export const INTERACTIONS = {
  "amoxicillin|warfarin": {
    severity: "major",
    mechanism_en: "[MOCK mechanism]",
    management_en: "[MOCK] ពិនិត្យ INR ញឹកញាប់",
    source_ids: ["src_mock_001"],
  },
  "amlodipine|simvastatin": {
    severity: "moderate",
    mechanism_en: "[MOCK mechanism]",
    management_en: "[MOCK] [ការណែនាំសាកល្បង]",
    source_ids: ["src_mock_001"],
  },
};
