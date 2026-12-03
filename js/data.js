// ============================================================
// ទិន្នន័យសាកល្បង (MOCK) ប៉ុណ្ណោះ — មិនមែនជាព័ត៌មានវេជ្ជសាស្ត្របរិបូណ៌ទេ។
// កម្រិតប្រើ និងការណែនាំទាំងអស់ត្រូវមកពីប្រភពផ្លូវការ មុនពេលប្រើក្នុងការព្យាបាលពិត។
// ============================================================

export const PENDING = "[PENDING SOURCE]";

export const SOURCES = {
  src_mock_001: { title: "Mock source (សម្រាប់សាកល្បង)", publisher: "PetMabDrug team", year: 2026 },
  src_who_001: { title: "WHO Model Formulary & WHO AWaRe Antibiotic Book (ឯកសារសង្ខេបខ្មែរដែលអ្នកប្រើផ្តល់ — រង់ចាំការពិនិត្យគ្លីនិក)", publisher: "WHO", year: 0 },
};

export const DRUGS = [
  {
    "id": "amoxicillin",
    "name_en": "Amoxicillin",
    "name_km": "អាម៉ុកស៊ីស៊ីលីន",
    "aliases": [
      "Amoxil",
      "Amox"
    ],
    "drug_class": "Penicillin antibiotic (ក្រុម Access យោងតាម WHO AWaRe Classification)",
    "registration_kh": {
      "status": "unknown"
    },
    "summary_30s": [
      "ប្រើព្យាបាលការឆ្លងបាក់តេរីមួយចំនួន៖ ផ្លូវដង្ហើម ត្រចៀក ច្រមុះ បំពង់ក ផ្លូវទឹកនោម និងស្បែក។",
      "កែកម្រិតតាម eGFR -> ពិនិត្យដោយគណនា eGFR៖ ចាំបាច់ត្រូវកាត់បន្ថយកម្រិតប្រើប្រាស់ចំពោះអ្នកជំងឺខ្សោយតម្រងនោមធ្ងន់ធ្ងរ (eGFR < 30 mL/min)។",
      "អន្តរកម្មធ្ងន់ធ្ងរ៖ Warfarin -> ពិនិត្យ INR ឱ្យបានដិតដល់ (បង្កើនហានិភ័យនៃការហូរឈាម)។"
    ],
    "sections": {
      "overview": "Amoxicillin គឺជាថ្នាំអង់ទីប៊ីយោទិកប្រភេទ Beta-lactam (ក្រុម Penicillin) ដែលមានប្រសិទ្ធភាពសម្លាប់បាក់តេរី (Bactericidal) ដោយរារាំងការសំយោគភ្នាសកោសិកាបាក់តេរី។ យោងតាមអង្គការសុខភាពពិភពលោក (WHO) វាត្រូវបានចាត់ថ្នាក់ក្នុងក្រុម Access ដែលជាថ្នាំជម្រើសទីមួយសម្រាប់ការបង្ករោគទូទៅជាច្រើនប្រភេទ និងមានសុវត្ថិភាពខ្ពស់។ (ចំណាំ៖ គ្មានប្រសិទ្ធភាពចំពោះជំងឺដែលបង្កដោយវីរុស ដូចជាផ្តាសាយធម្មតាឡើយ)។",
      "indications": [
        "ការឆ្លងផ្លូវដង្ហើម៖ រលាកទងសួតស្រួចស្រាវ, រលាកសួតក្នុងសហគមន៍ (Community-acquired pneumonia កម្រិតស្រាលទៅមធ្យម), រលាកបំពង់ក (Strep throat), រលាកប្រហោងឆ្អឹងច្រមុះ (Sinusitis) និងរលាកត្រចៀកកណ្តាលស្រួចស្រាវ (Acute otitis media)។",
        "ការឆ្លងផ្លូវទឹកនោម៖ រលាកប្លោកនោម (Uncomplicated cystitis) ដែលបង្កដោយបាក់តេរីងាយរងគ្រោះ។",
        "ការឆ្លងផ្សេងៗទៀត៖ ការបង្ករោគលើស្បែក និងជាលិកាទន់, ការបង្ករោគលើធ្មេញ/អញ្ចាញធ្មេញ និងការព្យាបាលរួមផ្សំដើម្បីកម្ចាត់មេរោគ Helicobacter pylori ក្នុងក្រពះ។"
      ],
      "dosing": {
        "adult": [
          "ការបង្ករោគទូទៅ៖ 500 mg រៀងរាល់ ៨ ម៉ោងម្តង (៣ ដង/ថ្ងៃ) ឬ 500 mg ទៅ 1000 mg រៀងរាល់ ១២ ម៉ោងម្តង (២ ដង/ថ្ងៃ) រយៈពេល ៥ ទៅ ៧ ថ្ងៃ។",
          "រលាកសួតស្រាល/មធ្យម (WHO)៖ 500 mg ទៅ 1000 mg រៀងរាល់ ៨ ម៉ោងម្តង រយៈពេល ៥ ថ្ងៃ។"
        ],
        "child": [
          "ការបង្ករោគទូទៅ៖ 25 mg/kg/day ទៅ 50 mg/kg/day បែងចែកជា ២ ឬ ៣ ដងក្នុងមួយថ្ងៃ។",
          "រលាកសួត (WHO)៖ 40 mg/kg/dose លេប ២ ដងក្នុងមួយថ្ងៃ (សរុប 80 mg/kg/day) រយៈពេល ៣ ទៅ ៥ ថ្ងៃ។"
        ],
        "pregnancy": [
          "មានសុវត្ថិភាពក្នុងការប្រើប្រាស់ (Category B) នៅពេលមានការចង្អុលបង្ហាញត្រឹមត្រូវពីគ្រូពេទ្យ។ អាចប្រើបានចំពោះស្ត្រីបំបៅដោះកូន (បរិមាណតិចតួចបំផុតឆ្លងចូលទឹកដោះ)។"
        ],
        "renal": [
          "eGFR >= 30 mL/min៖ មិនចាំបាច់កែប្រែកម្រិតថ្នាំទេ។",
          "eGFR 10 - 30 mL/min៖ 250 mg ទៅ 500 mg រៀងរាល់ ១២ ម៉ោងម្តង។",
          "eGFR < 10 mL/min៖ អតិបរមា 500 mg រៀងរាល់ ២៤ ម៉ោងម្តង។"
        ]
      },
      "adverse": [
        "ញឹកញាប់៖ រាករូស, ចង្អោរ, ក្អួត, ឈឺពោះតិចតួច និងឡើងកន្ទួលក្រហមលើស្បែក។",
        "កម្រ ប៉ុន្តែធ្ងន់ធ្ងរ៖ ប្រតិកម្មអាលែហ្ស៊ីធ្ងន់ធ្ងរ (Anaphylaxis - ហើមមុខ បបូរមាត់ ពិបាកដកដង្ហើម), រលាកពោះវៀនធ្ងន់ធ្ងរដោយសារមេរោគ Clostridioides difficile (រាករូសខ្លាំង ឬមានឈាម) និងជំងឺស្បែកធ្ងន់ធ្ងរ (Stevens-Johnson syndrome)។"
      ],
      "warnings": [
        "ហាមឃាត់ដាច់ខាត៖ អ្នកដែលមានប្រវត្តិអាលែហ្ស៊ីធ្ងន់ធ្ងរជាមួយថ្នាំ Amoxicillin ឬថ្នាំដទៃទៀតក្នុងក្រុម Penicillin និង Cephalosporin។",
        "ការប្រុងប្រយ័ត្ន៖ ជៀសវាងប្រើចំពោះអ្នកជំងឺដែលសង្ស័យថាមានជំងឺ Infectious mononucleosis (ព្រោះងាយបង្កឱ្យឡើងកន្ទួលក្រហមពេញខ្លួន)។ ត្រូវប្រើថ្នាំឱ្យគ្រប់ចំនួនថ្ងៃតាមវេជ្ជបញ្ជា ដើម្បីការពារភាពស៊ាំថ្នាំ (Antibiotic resistance)។"
      ],
      "interactions": [
        "warfarin"
      ],
      "interaction_notes": [
        "Warfarin (ថ្នាំបំបែកកំណកឈាម)៖ បង្កើនប្រសិទ្ធភាពរបស់ Warfarin ដែលអាចនាំឱ្យមានការហូរឈាមខុសប្រក្រតី (ត្រូវតាមដានតម្លៃ INR)។",
        "Methotrexate៖ Amoxicillin អាចកាត់បន្ថយការបញ្ចេញចោលនៃថ្នាំ Methotrexate តាមតម្រងនោម ដែលបង្កើនជាតិពុលក្នុងឈាម។",
        "Allopurinol៖ ការប្រើរួមគ្នាបង្កើនហានិភ័យនៃការឡើងកន្ទួលរមាស់លើស្បែក។",
        "ថ្នាំពន្យារកំណើតប្រភេទលេប៖ អាចកាត់បន្ថយប្រសិទ្ធភាពនៃថ្នាំពន្យារកំណើតបន្តិចបន្តួច (គួរប្រើមធ្យោបាយការពារបន្ថែម)។"
      ],
      "pregnancy": [
        "មានសុវត្ថិភាពក្នុងការប្រើប្រាស់ (Category B) នៅពេលមានការចង្អុលបង្ហាញត្រឹមត្រូវពីគ្រូពេទ្យ។ អាចប្រើបានចំពោះស្ត្រីបំបៅដោះកូន (បរិមាណតិចតួចបំផុតឆ្លងចូលទឹកដោះ)។"
      ],
      "monitoring": [
        "តាមដានរោគសញ្ញានៃប្រតិកម្មអាលែហ្ស៊ី ជាពិសេសនៅពេលចាប់ផ្តើមប្រើដំបូង។",
        "តាមដានមុខងារតម្រងនោម (eGFR) និងមុខងារថ្លើម ប្រសិនបើប្រើប្រាស់ក្នុងរយៈពេលយូរ ឬកម្រិតខ្ពស់។",
        "តាមដានតម្លៃ INR ចំពោះអ្នកជំងឺដែលកំពុងប្រើថ្នាំ Warfarin។"
      ]
    },
    "governance": {
      "source_ids": [
        "src_who_001"
      ],
      "last_reviewed": "រង់ចាំ",
      "version": 4,
      "status": "published",
      "review": "pending"
    }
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
    mechanism_km: "បង្កើនប្រសិទ្ធភាពរបស់ Warfarin ដែលអាចនាំឱ្យមានការហូរឈាមខុសប្រក្រតី។",
    management_km: "ត្រូវតាមដានតម្លៃ INR ឱ្យបានដិតដល់។",
    mechanism_en: "",
    management_en: "",
    source_ids: ["src_who_001"],
  },
  "amlodipine|simvastatin": {
    severity: "moderate",
    mechanism_en: "[MOCK mechanism]",
    management_en: "[MOCK] [ការណែនាំសាកល្បង]",
    source_ids: ["src_mock_001"],
  },
};
