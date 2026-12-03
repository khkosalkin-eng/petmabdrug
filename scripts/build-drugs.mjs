// content/drugs/*.txt  →  js/drugs.generated.js
// ឧបករណ៍នេះអានឯកសារដែលអ្នកប្រើផ្តល់ ហើយបង្កើតទិន្នន័យ។ មិនកែប្រែខ្លឹមសារឡើយ។
// ប្រើ: node scripts/build-drugs.mjs          (សរសេរឯកសារ)
//       node scripts/build-drugs.mjs --check  (ពិនិត្យថាឯកសារ generated ទាន់សម័យ)
import { readFileSync, writeFileSync, readdirSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const DIR = join(ROOT, "content", "drugs");
const OUT = join(ROOT, "js", "drugs.generated.js");

const SEV = { "ធ្ងន់ធ្ងរ": "major", "មធ្យម": "moderate", "ស្រាល": "minor" };
const SEV_RANK = { major: 3, moderate: 2, minor: 1 };
const KH_DIGITS = "០១២៣៤៥៦៧៨៩";
const toArabic = s => s.replace(/[០-៩]/g, c => KH_DIGITS.indexOf(c));

// id ពិសេស (ករណីឈ្មោះមានសញ្ញា + ឬ ក្នុងវង់ក្រចក)
const ID_OVERRIDE = {
  "Amoxicillin + Clavulanic acid": "amoxicillin-clavulanate",
  "Paracetamol / Acetaminophen": "paracetamol",
  "Acetylsalicylic acid / Aspirin": "aspirin",
  "Glibenclamide / Glyburide": "glibenclamide",
  "Human Insulin (Regular / NPH)": "insulin-human",
  "Oral Rehydration Salts / ORS": "ors",
  "Salbutamol / Albuterol": "salbutamol",
};
// ពាក្យដែលប្រើស្គាល់ថ្នាំក្នុងអត្ថបទអន្តរកម្ម (បន្ថែមពីឈ្មោះ និងឈ្មោះពាណិជ្ជកម្ម)
const EXTRA_TERMS = {
  "amoxicillin-clavulanate": ["Co-amoxiclav", "Augmentin", "Amoxicillin + Clavulanic", "Amoxicillin/Clavulanic", "Amoxicillin-Clavulanate"],
  "insulin-human": ["Insulin"],
  "aspirin": ["Aspirin", "ASA", "Acetylsalicylic acid"],
  "paracetamol": ["Paracetamol", "Acetaminophen"],
};

const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const esc = s => s;

function splitSections(block) {
  // block = ខ្លឹមសារ ១.–៧. ជាបន្ទាត់
  const sections = {};
  let cur = null;
  for (const raw of block.split("\n")) {
    const m = raw.match(/^([១-៧])\.\s*(.*)$/u);
    if (m) { cur = toArabic(m[1]); sections[cur] = { title: m[2], lines: [] }; continue; }
    if (cur && raw.trim() !== "") sections[cur].lines.push(raw);
  }
  return sections;
}

const bullets = lines => lines.filter(l => /^\s*-\s+/.test(l)).map(l => l.replace(/^\s*-\s+/, "").trim());

function parseDosing(lines, ctx) {
  const keys = { "មនុស្សពេញវ័យ": "adult", "កុមារ": "child", "ស្ត្រីមានផ្ទៃពោះ": "pregnancy", "តម្រងនោមខ្សោយ": "renal" };
  const out = {};
  let cur = null;
  for (const l of lines) {
    const top = l.match(/^-\s+([^៖]+?)៖\s*(.*)$/u);
    if (top && keys[top[1].trim()]) {
      cur = keys[top[1].trim()];
      out[cur] = [];
      if (top[2].trim()) out[cur].push(top[2].trim());
      continue;
    }
    const sub = l.match(/^\s+[*-]\s+(.*)$/);
    if (sub && cur) { out[cur].push(sub[1].trim()); continue; }
    throw new Error(`${ctx}: បន្ទាត់កម្រិតប្រើមិនស្គាល់: "${l}"`);
  }
  for (const k of Object.values(keys)) {
    if (!out[k] || out[k].length === 0) throw new Error(`${ctx}: ខ្វះកម្រិតប្រើ "${k}"`);
  }
  return out;
}

function parseInteractionLine(text, ctx) {
  const parts = text.split("៖").map(s => s.trim());
  if (parts.length !== 4) throw new Error(`${ctx}: អន្តរកម្មត្រូវមាន ៤ ផ្នែក (ថ្នាំ៖ហេតុផល៖គ្រប់គ្រង៖កម្រិត) ទទួលបាន ${parts.length}: "${text}"`);
  const [drug, mechanism, management, sevKm] = parts;
  const severity = SEV[sevKm];
  if (!severity) throw new Error(`${ctx}: កម្រិតអន្តរកម្មមិនស្គាល់ "${sevKm}"`);
  return { drug, mechanism_km: mechanism, management_km: management, severity };
}

function parseDrug(chunk, file) {
  const parts = chunk.split(/^===\s*$/m);
  if (parts.length < 4) throw new Error(`${file}: រចនាសម្ព័ន្ធ === មិនគ្រប់ (${parts.length} ផ្នែក)`);
  const [head, summaryBlock, body, tail] = parts;
  const hl = head.trim().split("\n").map(s => s.trim());
  const m = hl[0].match(/^(.*?)\s*\(([^()]*[ក-៿][^()]*)\)\s*$/u);
  if (!m) throw new Error(`${file}: ឈ្មោះថ្នាំមិនត្រូវទម្រង់ "English (ខ្មែរ)": "${hl[0]}"`);
  const name_en = m[1].trim();
  const name_km = m[2].trim();
  const id = ID_OVERRIDE[name_en] || slug(name_en);
  const ctx = `${file}:${name_en}`;
  const field = label => {
    const l = hl.find(x => x.startsWith(label + "៖"));
    if (!l) throw new Error(`${ctx}: ខ្វះ "${label}"`);
    return l.slice(label.length + 1).trim();
  };
  const brands = field("ឈ្មោះពាណិជ្ជកម្ម").split(/[,،]/).map(s => s.trim()).filter(Boolean);
  const drug_class = field("ក្រុមថ្នាំ");
  const reg = field("ស្ថានភាពចុះបញ្ជីក្នុងស្រុក");

  const summary_30s = bullets(summaryBlock.split("\n").slice(1));
  if (summary_30s.length === 0) throw new Error(`${ctx}: ខ្វះសង្ខេប`);

  const S = splitSections(body);
  for (const n of ["1", "2", "3", "4", "5", "6", "7"]) if (!S[n]) throw new Error(`${ctx}: ខ្វះផ្នែក ${n}`);
  const overview = S["1"].lines.map(s => s.trim()).join(" ");
  const interactionsParsed = bullets(S["6"].lines).map(t => parseInteractionLine(t, ctx));

  const srcLine = tail.split("\n").map(s => s.trim()).find(s => s.startsWith("ប្រភព៖"));
  if (!srcLine) throw new Error(`${ctx}: ខ្វះប្រភព`);
  const reviewer = (tail.split("\n").map(s => s.trim()).find(s => s.startsWith("អ្នកពិនិត្យ៖")) || "").replace("អ្នកពិនិត្យ៖", "").trim();
  const src = srcLine.replace("ប្រភព៖", "").trim();
  const srcParts = src.split(",").map(s => s.trim());
  const source_id = /AWaRe/.test(src) ? "src_who_aware_2022" : "src_who_mf_2023";
  const accessed = srcParts[srcParts.length - 1];

  const parsedDosing = parseDosing(S["3"].lines, ctx);
  return {
    drug: {
      id, name_en, name_km,
      aliases: brands,
      drug_class,
      registration_kh: { status: "claimed_unverified", note: reg },
      summary_30s,
      sections: {
        overview,
        indications: bullets(S["2"].lines),
        dosing: parsedDosing,
        adverse: bullets(S["4"].lines),
        warnings: bullets(S["5"].lines),
        interactions: [], // បំពេញពីក្រោយ
        interaction_notes: interactionsParsed.map(i => `${i.drug}៖ ${i.mechanism_km} — ${i.management_km} (${Object.keys(SEV).find(k => SEV[k] === i.severity)})`),
        pregnancy: parsedDosing.pregnancy,
        monitoring: bullets(S["7"].lines),
      },
      governance: {
        source_ids: [source_id],
        last_reviewed: "រង់ចាំ",
        version: 1,
        status: "published",
        review: "pending",
        reviewer_placeholder: reviewer,
        accessed,
        provenance: src,
      },
    },
    interactionsParsed,
  };
}

function termsFor(d) {
  const t = new Set();
  const base = d.name_en.replace(/\([^)]*\)/g, " ");
  for (const p of base.split("/")) if (p.trim()) t.add(p.trim());
  for (const b of d.aliases) t.add(b);
  for (const x of EXTRA_TERMS[d.id] || []) t.add(x);
  return [...t].filter(x => x.length >= 3);
}
// ថ្នាំសាកល្បង (mock) ក្នុង data.js ដែលមិនមានឯកសារ .txt — ប្រើតែសម្រាប់ផ្គូរអន្តរកម្ម
const MOCK_TERMS = { warfarin: ["Warfarin"], simvastatin: ["Simvastatin"] };
const reEsc = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export function buildAll() {
  const files = readdirSync(DIR).filter(f => f.endsWith(".txt") && !f.startsWith("_")).sort();
  const drugs = [];
  const raw = [];
  for (const f of files) {
    const text = readFileSync(join(DIR, f), "utf8").replace(/\r\n/g, "\n");
    for (const chunk of text.split(/^={20,}\s*$/m)) {
      if (!chunk.trim()) continue;
      const r = parseDrug(chunk.trim(), f);
      drugs.push(r.drug);
      raw.push({ id: r.drug.id, items: r.interactionsParsed });
    }
  }
  const ids = drugs.map(d => d.id);
  if (new Set(ids).size !== ids.length) throw new Error("id ថ្នាំជាន់គ្នា: " + ids.join(","));

  // ឈ្មោះដែលជាផ្នែកនៃថ្នាំផ្សំ មិនត្រូវតម្រូវជាមួយថ្នាំដាច់ដោយឡែកទេ
  const terms = { ...Object.fromEntries(drugs.map(d => [d.id, termsFor(d)])), ...MOCK_TERMS };
  const targets = [...drugs.map(d => ({ id: d.id })), ...Object.keys(MOCK_TERMS).map(id => ({ id }))];
  const interactions = {};
  for (const { id: from, items } of raw) {
    for (const it of items) {
      for (const other of targets) {
        if (other.id === from) continue;
        const hit = terms[other.id].some(t => new RegExp(`(^|[^A-Za-z])${reEsc(t)}([^A-Za-z]|$)`, "i").test(it.drug));
        if (!hit) continue;
        // Amoxicillin ដាច់ដោយឡែក មិនត្រូវផ្គូរនឹងបន្ទាត់ "Amoxicillin + Clavulanic acid"
        if (other.id === "amoxicillin" && /Clavulan|amoxiclav/i.test(it.drug)) continue;
        const key = [from, other.id].sort().join("|");
        const rec = {
          severity: it.severity,
          mechanism_km: it.mechanism_km,
          management_km: it.management_km,
          listed: it.drug,
          from,
          source_ids: drugs.find(d => d.id === from).governance.source_ids,
        };
        const prev = interactions[key];
        if (!prev || SEV_RANK[rec.severity] > SEV_RANK[prev.severity]) interactions[key] = rec;
        const d = drugs.find(x => x.id === from);
        if (!d.sections.interactions.includes(other.id)) d.sections.interactions.push(other.id);
        const o = drugs.find(x => x.id === other.id);
        if (o && !o.sections.interactions.includes(from)) o.sections.interactions.push(from);
      }
    }
  }
  const sortedInteractions = Object.fromEntries(Object.entries(interactions).sort(([a], [b]) => a.localeCompare(b)));
  return { drugs, interactions: sortedInteractions };
}

export function render({ drugs, interactions }) {
  return `// ⚠ បង្កើតដោយស្វ័យប្រវត្តិពី content/drugs/*.txt ដោយ scripts/build-drugs.mjs — កុំកែដោយដៃ។
// កែឯកសារ .txt រួចដំណើរការ: npm run build:drugs
export const GENERATED_DRUGS = ${JSON.stringify(drugs, null, 2)};

export const GENERATED_INTERACTIONS = ${JSON.stringify(interactions, null, 2)};
`;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const out = render(buildAll());
  if (process.argv.includes("--check")) {
    const cur = existsSync(OUT) ? readFileSync(OUT, "utf8") : "";
    if (cur !== out) { console.error("js/drugs.generated.js មិនទាន់សម័យ — ដំណើរការ npm run build:drugs"); process.exit(1); }
    console.log("drugs.generated.js ទាន់សម័យ");
  } else {
    writeFileSync(OUT, out);
    const { drugs, interactions } = buildAll();
    console.log(`បានបង្កើត ${drugs.length} ថ្នាំ, ${Object.keys(interactions).length} គូអន្តរកម្ម → js/drugs.generated.js`);
  }
}
