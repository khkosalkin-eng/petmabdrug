import { DRUGS, DISEASES, CALCULATORS, INTERACTIONS, PENDING, SOURCES } from "./data.js";
import { search, buildIndex } from "./lib/search.js";
import { checkInteractions, SEVERITY_ORDER } from "./lib/interactions.js";
import { bmi, map, egfrCkdEpi2021, crclCockcroftGault } from "./lib/calc.js";

// ---------- constants & helpers ----------
const DISCLAIMER_KM = "ព័ត៌មាននេះសម្រាប់យោង មិនជំនួសការវិនិច្ឆ័យគ្លីនិក";
const DISCLAIMER_EN = "For reference only. Does not replace independent clinical judgment.";
const TYPE_ICON = { drug: "💊", disease: "🦠", calc: "🧮" };
const TYPE_LABEL = { drug: "ថ្នាំ", disease: "ជំងឺ", calc: "គណនា" };
const SEV_LABEL = {
  contraindicated: "🔴 ហាមប្រើ",
  major: "🟠 ធ្ងន់ធ្ងរ",
  moderate: "🟡 មធ្យម",
  minor: "🟢 តិច",
};
const NAV_OF_ROUTE = {
  home: "home", search: "home",
  drug: "reference", disease: "reference", calc: "reference", interactions: "reference", reference: "reference",
  learn: "learn", me: "me",
};

// Only published content is visible to end users (governance rule).
const PUB_DRUGS = DRUGS.filter(d => d.governance.status === "published")
  .sort((a, b) => a.name_en.localeCompare(b.name_en, "en"));
const PUB_DISEASES = DISEASES.filter(d => d.governance.status === "published");
const INDEX = buildIndex({ drugs: PUB_DRUGS, diseases: PUB_DISEASES, calculators: CALCULATORS });

const CALC_SPEC = {
  bmi: {
    title: "BMI", formula: "BMI = น้ำหนัก (kg) ÷ ส่วนสูง (m)²",
    fields: [["weightKg", "ទម្ងន់ (kg)"], ["heightCm", "កម្ពស់ (cm)"]], run: bmi,
  },
  map: {
    title: "MAP", formula: "MAP = DBP + (SBP − DBP) ÷ 3",
    fields: [["sbp", "SBP (mmHg)"], ["dbp", "DBP (mmHg)"]], run: map,
  },
  egfr: {
    title: "eGFR (CKD-EPI 2021)", formula: "CKD-EPI 2021 (ប្រើ creatinine mg/dL)",
    fields: [["scrMgDl", "Creatinine (mg/dL)"], ["age", "អាយុ (ឆ្នាំ)"], ["sex", "ភេទ"]],
    run: egfrCkdEpi2021,
  },
  crcl: {
    title: "CrCl (Cockcroft-Gault)", formula: "CrCl = (140 − អាយុ) × ទម្ងន់ ÷ (72 × Scr) × 0.85 [ស្ត្រី]",
    fields: [["scrMgDl", "Creatinine (mg/dL)"], ["age", "អាយុ (ឆ្នាំ)"], ["weightKg", "ទម្ងន់ (kg)"], ["sex", "ភេទ"]],
    run: crclCockcroftGault,
  },
};

const app = document.getElementById("app");

function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

const store = {
  get(key, fallback) {
    try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
  },
  set(key, value) { localStorage.setItem(key, JSON.stringify(value)); },
};

function lookup(type, id) {
  if (type === "drug") return PUB_DRUGS.find(x => x.id === id);
  if (type === "disease") return PUB_DISEASES.find(x => x.id === id);
  if (type === "calc") return CALCULATORS.find(x => x.id === id);
  return undefined;
}
// អក្សរដិត **...** ពីឯកសារប្រភព (escape មុន រួចបំប្លែងតែ ** ប៉ុណ្ណោះ)
function fmt(s) { return esc(s).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>"); }
function drugName(id) { return PUB_DRUGS.find(d => d.id === id)?.name_en || id; }
function itemHref(type, id) { return `#/${type}/${id}`; }

function trackRecent(type, id) {
  const list = store.get("pmd.recent", []).filter(r => !(r.type === type && r.id === id));
  list.unshift({ type, id });
  store.set("pmd.recent", list.slice(0, 8));
}
function favs() { return store.get("pmd.fav", []); }
function isFav(type, id) { return favs().some(f => f.type === type && f.id === id); }
function toggleFav(type, id) {
  const list = isFav(type, id)
    ? favs().filter(f => !(f.type === type && f.id === id))
    : [...favs(), { type, id }];
  store.set("pmd.fav", list);
}
function favBtn(type, id) {
  const on = isFav(type, id);
  return `<button class="icon" data-action="fav" data-type="${type}" data-id="${id}" aria-pressed="${on}" aria-label="${on ? "ដករបស់ចូលចិត្ត" : "បន្ថែមទៅចូលចិត្ត"}">${on ? "★" : "☆"}</button>`;
}

// Selection for interaction checker (session scoped)
function getSel() { try { return JSON.parse(sessionStorage.getItem("pmd.sel")) || []; } catch { return []; } }
function setSel(list) { sessionStorage.setItem("pmd.sel", JSON.stringify(list)); }

// ---------- shared fragments ----------
function footer(gov) {
  const src = gov.source_ids.map(s => `<span class="src">${esc(SOURCES[s]?.title || s)}</span>`).join(", ");
  return `<footer class="foot">
    <p class="disc">⚠ ${esc(DISCLAIMER_KM)}<br><span class="en">${esc(DISCLAIMER_EN)}</span></p>
    <p class="muted">ប្រភព: ${src} · ពិនិត្យចុងក្រោយ ${esc(gov.last_reviewed)} · v${gov.version}</p>
  </footer>`;
}
function topbar(title, { back = "#/home", subtitle = "", right = "" } = {}) {
  return `<header class="topbar">
    <a class="icon" href="${back}" aria-label="ត្រឡប់">←</a>
    <div class="title"><span class="en">${esc(title)}</span>${subtitle ? `<small>${esc(subtitle)}</small>` : ""}</div>
    ${right}
  </header>`;
}
function searchForm(q) {
  return `<form class="searchbar" data-form="search" role="search">
    <input name="q" type="search" value="${esc(q)}" placeholder="ស្វែងរក ថ្នាំ ជំងឺ រោគសញ្ញា…" autocomplete="off" aria-label="ស្វែងរក" data-live="search">
  </form>`;
}
function viewNotFound() {
  return `${topbar("រកមិនឃើញ")}<div class="empty"><p>ទំព័រនេះមិនមាន ឬមិនទាន់ត្រូវបានផ្ទៀងផ្ទាត់។</p>
    <a class="btn" href="#/home">ទៅទំព័រដើម</a></div>`;
}

// ---------- views ----------
function viewHome() {
  const recent = store.get("pmd.recent", [])
    .map(r => ({ ...r, item: lookup(r.type, r.id) }))
    .filter(r => r.item).slice(0, 5);
  return `
  <header class="brandbar"><h1>PetMabDrug</h1></header>
  ${searchForm("")}
  <section>
    <h2>ទាញយកលឿន</h2>
    <div class="quick">
      <a href="#/search?type=drug"><span>💊</span>ថ្នាំ</a>
      <a href="#/search?type=disease"><span>🦠</span>ជំងឺ</a>
      <a href="#/calc"><span>🧮</span>គណនា</a>
      <a href="#/interactions"><span>⚡</span>អន្តរកម្ម</a>
    </div>
  </section>
  <section>
    <h2>ប្រើថ្មីៗ</h2>
    ${recent.length
      ? `<div class="hscroll">${recent.map(r => `<a class="pill" href="${itemHref(r.type, r.id)}">${esc(r.item.name_en)}</a>`).join("")}</div>`
      : `<p class="muted">មិនទាន់មានការមើលថ្មី</p>`}
  </section>
  <p class="muted center">📴 កម្មវិធីនេះដំណើរការពេលគ្មានអ៊ីនធឺណិតបាន</p>`;
}

function resultsHtml(q, type) {
  if (!q.trim()) return `<p class="muted">វាយឈ្មោះថ្នាំ ជំងឺ ឬអក្សរកាត់ (ឧ. Amoxicillin, HTN)…</p>`;
  const g = search(q, INDEX, type);
  const total = g.drug.length + g.disease.length + g.calc.length;
  if (!total) {
    return `<div class="empty"><b>រកមិនឃើញ "${esc(q)}"</b>
      <ul><li>សាកពាក្យផ្សេង ឬអក្សរកាត់ (HTN, ACEi)</li><li>ពិនិត្យអក្ខរាវិរុទ្ធ</li></ul></div>`;
  }
  let html = `<p class="muted">${total} លទ្ធផល</p>`;
  for (const t of ["drug", "disease", "calc"]) {
    if (!g[t].length) continue;
    html += `<h3>${TYPE_ICON[t]} ${TYPE_LABEL[t]}</h3>`;
    html += g[t].map(({ item }) => `
      <a class="result" href="${itemHref(t, item.id)}">
        <span class="en name">${esc(item.name_en)}</span>${item.name_km ? `<span class="muted"> · ${esc(item.name_km)}</span>` : ""}
        <div class="meta">${esc(item.drug_class || item.category || "")}</div>
      </a>`).join("");
  }
  return html;
}

let searchType = "all";
function viewSearch(params) {
  const q = params.get("q") || "";
  searchType = params.get("type") || "all";
  const chips = [["all", "ទាំងអស់"], ["drug", "💊 ថ្នាំ"], ["disease", "🦠 ជំងឺ"], ["calc", "🧮 គណនា"]];
  return `${topbar("ស្វែងរក", { back: "#/home" })}
    ${searchForm(q)}
    <nav class="chips" aria-label="ត្រងតាមប្រភេទ">
      ${chips.map(([t, label]) => `<a class="chip ${searchType === t ? "on" : ""}" data-t="${t}" href="#/search?q=${encodeURIComponent(q)}&type=${t}">${label}</a>`).join("")}
    </nav>
    <div id="results">${resultsHtml(q, searchType)}</div>`;
}

function viewDrug(id) {
  const d = PUB_DRUGS.find(x => x.id === id);
  if (!d) return viewNotFound();
  trackRecent("drug", id);
  const pops = [["adult", "មនុស្សពេញវ័យ"], ["child", "កុមារ"], ["pregnancy", "ស្ត្រីមានផ្ទៃពោះ"], ["renal", "តម្រងនោមខ្សោយ (eGFR ↓)"]];
  const isPending = v => v === PENDING || (Array.isArray(v) && v.length === 1 && v[0] === PENDING);
  const doseRow = ([k, label]) => {
    const v = d.sections.dosing[k];
    let value;
    if (isPending(v) || v == null) value = `<span class="pending">កំពុងធ្វើបច្ចុប្បន្នភាព</span>`;
    else if (Array.isArray(v)) value = `<ul>${v.map(x => `<li>${fmt(x)}</li>`).join("")}</ul>`;
    else value = `<span>${esc(v)}</span>`;
    return `<div class="dose-row"><b>${label}</b>${value}</div>`;
  };
  const list = arr => `<ul>${arr.map(x => `<li>${fmt(x)}</li>`).join("")}</ul>`;
  const ints = d.sections.interactions.map(pid => PUB_DRUGS.find(x => x.id === pid)).filter(Boolean);
  // "ចុះបញ្ជី" ក្នុងឯកសារប្រភពមិនទាន់ផ្ទៀងផ្ទាត់នឹងបញ្ជី DDF ទេ — បង្ហាញថាមិនទាន់ផ្ទៀងផ្ទាត់
  const regBadge = d.registration_kh.status === "registered"
    ? `<span class="badge ok">✔ ចុះបញ្ជីក្នុងស្រុក</span>`
    : d.registration_kh.status === "claimed_unverified"
      ? `<span class="badge warn">ចុះបញ្ជី (តាមឯកសារ · មិនទាន់ផ្ទៀងផ្ទាត់ DDF)</span>`
      : `<span class="badge">ស្ថានភាពចុះបញ្ជី: មិនទាន់ញ្ជាក់</span>`;
  return `${topbar(d.name_en, {
      subtitle: d.name_km ? `${d.name_km} · ${d.drug_class}` : d.drug_class,
      right: favBtn("drug", id),
    })}
    <div class="badges">${regBadge}<span class="badge ${d.governance.review === "pending" ? "warn" : ""}">${d.governance.review === "pending" ? "ប្រភពសង្ខេប WHO · រង់ចាំការពិនិត្យគ្លីនិក" : "ទិន្នន័យសាកល្បង (mock)"}</span></div>
    <section class="summary"><h2>⚡ សង្ខេប ៣០ វិនាទី</h2><ul>${d.summary_30s.map(s => `<li>${fmt(s)}</li>`).join("")}</ul></section>
    <nav class="tabs" aria-label="ផ្នែក">
      <a href="#" data-jump="dr-ov">ទិដ្ឋភាព</a>
      <a href="#" data-jump="dr-use">ការប្រើ</a>
      <a href="#" data-jump="dr-dose">កម្រិត</a>
      <a href="#" data-jump="dr-ae">ផលប៉ះពាល់</a>
      <a href="#" data-jump="dr-int">អន្តរកម្ម</a>
    </nav>
    <details id="dr-ov" open><summary>ទិដ្ឋភាពទូទៅ</summary><p>${fmt(d.sections.overview)}</p></details>
    <details id="dr-use" open><summary>ការប្រើប្រាស់</summary>${list(d.sections.indications)}</details>
    <details id="dr-dose" open><summary>កម្រិតប្រើ</summary>
      ${pops.map(doseRow).join("")}
      <div class="callout warn">⚠ កម្រិតត្រូវបញ្ជាក់ពីប្រភពផ្លូវការ មុនការសម្រេចព្យាបាល។</div>
    </details>
    <details id="dr-ae"><summary>ផលប៉ះពាល់</summary>${list(d.sections.adverse)}</details>
    <details><summary>ការព្រមាន / ការហាមឃាត់</summary>${list(d.sections.warnings)}</details>
    <details id="dr-int" open><summary>អន្តរកម្ម (${(d.sections.interaction_notes || []).length || ints.length})</summary>
      ${d.sections.interaction_notes ? list(d.sections.interaction_notes) : ""}
      ${ints.length
        ? ints.map(x => `<a class="result" href="#/interactions?add=${esc(x.id)}">⚡ បន្ថែម ${esc(x.name_en)} ទៅពិនិត្យអន្តរកម្ម</a>`).join("")
        : `<p class="muted">មិនមានទិន្នន័យ</p>`}
    </details>
    <details><summary>ការមានផ្ទៃពោះ</summary>${list(d.sections.pregnancy)}</details>
    <details><summary>ការតាមដាន</summary>${list(d.sections.monitoring)}</details>
    ${footer(d.governance)}
    <div class="cta"><a class="btn" href="#/interactions?add=${esc(id)}">➕ បន្ថែមទៅពិនិត្យអន្តរកម្ម</a></div>`;
}

function viewDisease(id) {
  const d = PUB_DISEASES.find(x => x.id === id);
  if (!d) return viewNotFound();
  trackRecent("disease", id);
  const drugs = (s) => (s.drugs || []).map(x => PUB_DRUGS.find(p => p.id === x)).filter(Boolean);
  const first = d.sections[0]?.key;
  return `${topbar(d.name_en, {
      subtitle: `${d.name_km ? d.name_km + " · " : ""}ICD-10: ${d.icd10} · ${d.category}`,
      right: favBtn("disease", id),
    })}
    <section class="summary"><h2>⚡ សង្ខេប ៣០ វិនាទី</h2><ul>${d.summary_30s.map(s => `<li>${esc(s)}</li>`).join("")}</ul></section>
    <nav class="tabs" aria-label="ផ្នែក">
      ${d.sections.map(s => `<a href="#" data-jump="ds-${s.key}">${esc(s.title.replace(/^\d+\.\s*/, "").split(" (")[0])}</a>`).join("")}
    </nav>
    ${d.sections.map(s => `
      <details id="ds-${s.key}" ${s.open ? "open" : ""}>
        <summary>${esc(s.title)}</summary>
        <p>${esc(s.body)}</p>
        ${s.pearl ? `<div class="callout tip">💡 ចំណុចចងចាំ: ${esc(s.pearl)}</div>` : ""}
        ${s.warn ? `<div class="callout warn">⚠ ${esc(s.warn)}</div>` : ""}
        ${drugs(s).length ? `<p><b>ថ្នាំដែលពាក់ព័ន្ធ:</b></p><div class="hscroll">${drugs(s).map(x => `<a class="pill" href="#/drug/${x.id}">💊 ${esc(x.name_en)}</a>`).join("")}</div>` : ""}
        ${(s.calc || []).map(c => `<p><a href="#/calc/${c}">🧮 ${esc(CALCULATORS.find(x => x.id === c)?.name_en || c)}</a></p>`).join("")}
      </details>`).join("")}
    ${footer(d.governance)}
    <span hidden data-first="${first}"></span>`;
}

function viewCalcList() {
  return `${topbar("ម៉ាស៊ីនគិតលេខ", { back: "#/reference" })}
    <div class="list">${Object.keys(CALC_SPEC).map(id => `<a class="result" href="#/calc/${id}"><span class="en name">${esc(CALC_SPEC[id].title)}</span><div class="meta">${esc(CALC_SPEC[id].formula)}</div></a>`).join("")}</div>`;
}

function viewCalc(id) {
  const spec = CALC_SPEC[id];
  if (!spec) return viewNotFound();
  const fields = spec.fields.map(([name, label]) => {
    if (name === "sex") {
      return `<label>${label}<select name="sex"><option value="0">ប្រុស</option><option value="1">ស្ត្រី</option></select></label>`;
    }
    return `<label>${label}<input name="${name}" type="number" inputmode="decimal" step="any" required></label>`;
  }).join("");
  return `${topbar(spec.title, { back: "#/calc" })}
    <form class="calc" data-form="calc" data-calc="${id}">
      ${fields}
      <button class="btn" type="submit">គណនា</button>
    </form>
    <div id="calc-out" aria-live="polite"></div>
    <p class="muted">រូបមន្ត: ${esc(spec.formula)}</p>
    ${footer({ source_ids: ["src_mock_001"], last_reviewed: "—", version: 0 })}`;
}

function runCalc(form) {
  const spec = CALC_SPEC[form.dataset.calc];
  const raw = Object.fromEntries(new FormData(form));
  const input = { ...raw, female: raw.sex === "1" };
  const out = spec.run(input);
  const target = document.getElementById("calc-out");
  if (out.error) {
    target.innerHTML = `<div class="callout warn">⚠ ${esc(out.error)}</div>`;
    return;
  }
  target.innerHTML = `<div class="result-big">${out.value}<small> ${esc(out.unit)}</small></div>
    ${out.category ? `<p class="center"><b>${esc(out.category)}</b></p>` : ""}
    ${out.formula ? `<p class="muted center">${esc(out.formula)}</p>` : ""}`;
}

function viewInteractions(params) {
  let sel = getSel();
  const add = params.get("add");
  if (add && PUB_DRUGS.some(d => d.id === add) && !sel.includes(add) && sel.length < 10) {
    sel = [...sel, add];
    setSel(sel);
  }
  if (add) history.replaceState(null, "", "#/interactions"); // consume ?add so it is not re-added

  const available = PUB_DRUGS.filter(d => !sel.includes(d.id));
  const res = checkInteractions(sel, INTERACTIONS);

  const selHtml = sel.length
    ? sel.map(id => `<div class="sel-item"><span class="en">${esc(drugName(id))}</span>
        <button class="icon" data-action="rm" data-id="${esc(id)}" aria-label="លុប ${esc(drugName(id))}">✕</button></div>`).join("")
    : `<div class="empty">មិនទាន់មានថ្នាំ — បន្ថែមយ៉ាងតិច ២</div>`;

  let results = "";
  if (sel.length >= 2) {
    if (res.total === 0 && res.missing.length === 0) {
      results += `<div class="callout ok">✔ មិនបានរកឃើញអន្តរកម្មក្នុងទិន្នន័យ<br><span class="muted">នេះមិនមានន័យថាសុវត្ថិភាពទាំងស្រុងទេ។</span></div>`;
    }
    for (const sev of SEVERITY_ORDER) {
      const items = res.found[sev];
      if (!items.length) continue;
      results += `<div class="sev-group"><div class="sev-head"><span>${SEV_LABEL[sev]}</span><span>${items.length}</span></div>
        ${items.map(r => `<div class="sev-item"><b class="en">${esc(drugName(r.drug_a))} ↔ ${esc(drugName(r.drug_b))}</b>
          <div class="muted">យន្តការ: ${fmt(r.mechanism_km || r.mechanism_en)}</div>
          <div>ការណែនាំ: ${fmt(r.management_km || r.management_en)}</div>
          ${r.listed ? `<div class="muted">តាមការចុះបញ្ជីក្នុងទំព័រ ${esc(drugName(r.from))}: "${esc(r.listed)}"</div>` : ""}</div>`).join("")}</div>`;
    }
    if (res.missing.length) {
      results += `<div class="callout warn">⚠ ${res.missing.length} គូ​មិនមានទិន្នន័យ (មិនមែនមានន័យថាគ្មានអន្តរកម្មទេ):<br>
        ${res.missing.map(([a, b]) => `${esc(drugName(a))} ↔ ${esc(drugName(b))}`).join("<br>")}</div>`;
    }
  }

  return `${topbar("ពិនិត្យអន្តរកម្ម", {
      back: "#/home",
      right: sel.length ? `<button class="link" data-action="clear">សម្អាត</button>` : "",
    })}
    <h2>ថ្នាំក្នុងការពិនិត្យ <span class="muted">(${sel.length}/10)</span></h2>
    ${selHtml}
    <form class="addrow" data-form="addDrug">
      <select name="drug" aria-label="ជ្រើសថ្នាំ" ${available.length ? "" : "disabled"}>
        ${available.length ? available.map(d => `<option value="${d.id}">${esc(d.name_en)}</option>`).join("") : "<option>គ្មានថ្នាំបន្ថែម</option>"}
      </select>
      <button class="btn ghost" type="submit" ${available.length && sel.length < 10 ? "" : "disabled"}>➕ បន្ថែម</button>
    </form>
    <p class="muted center">${sel.length >= 2 ? `ពិនិត្យ ${res.pairCount} គូ` : "ត្រូវការថ្នាំយ៉ាងតិច ២"}</p>
    <div id="intResults">${results}</div>
    <div class="callout disc">ចំណាំ: "គ្មានអន្តរកម្ម" មិនមានន័យថាសុវត្ថិភាពទាំងស្រុងទេ។ គូដែលគ្មានទិន្នន័យ ត្រូវបញ្ជាក់ដាច់ដោយឡែក។</div>
    <p class="disc">⚠ ${esc(DISCLAIMER_KM)}</p>`;
}

function viewReference() {
  return `${topbar("យោង", { back: "#/home" })}
    <h2>💊 ថ្នាំ (${PUB_DRUGS.length})</h2>
    <div class="list">${PUB_DRUGS.map(d => `<a class="result" href="#/drug/${d.id}"><span class="en name">${esc(d.name_en)}</span><div class="meta">${esc(d.drug_class)}</div></a>`).join("")}</div>
    <h2>🦠 ជំងឺ (${PUB_DISEASES.length})</h2>
    <div class="list">${PUB_DISEASES.map(d => `<a class="result" href="#/disease/${d.id}"><span class="en name">${esc(d.name_en)}</span>${d.name_km ? ` · ${esc(d.name_km)}` : ""}<div class="meta">${esc(d.category)}</div></a>`).join("")}</div>
    <h2>🧮 ម៉ាស៊ីនគិតលេខ</h2>
    <div class="list"><a class="result" href="#/calc"><span class="name">ទាំងអស់ (${Object.keys(CALC_SPEC).length})</span></a></div>
    <h2>⚡ ពិនិត្យអន្តរកម្ម</h2>
    <div class="list"><a class="result" href="#/interactions"><span class="name">បើកម៉ាស៊ីនពិនិត្យអន្តរកម្ម</span></a></div>`;
}

function viewLearn() {
  return `${topbar("អប់រំ (CME)", { back: "#/home" })}
    <div class="empty"><p>🎓 ឆាប់ៗនេះ — វគ្គសិក្សា និងវិញ្ញាបនបត្រ CME</p><p class="muted">មុខងារនេះស្ថិតក្នុងផែនការជំនាន់ទី ២។</p></div>`;
}

let deferredPrompt = null;
function viewMe() {
  const f = favs();
  const favRows = f.map(x => ({ ...x, item: lookup(x.type, x.id) })).filter(x => x.item);
  return `${topbar("ខ្ញុំ", { back: "#/home" })}
    <h2>⭐ ចូលចិត្ត</h2>
    ${favRows.length
      ? `<div class="list">${favRows.map(x => `<a class="result" href="${itemHref(x.type, x.id)}"><span class="en name">${esc(x.item.name_en)}</span><div class="meta">${TYPE_ICON[x.type]} ${TYPE_LABEL[x.type]}</div></a>`).join("")}</div>`
      : `<p class="muted">ទទេ · ចុច ☆ លើថ្នាំ ឬជំងឺ ដើម្បីបន្ថែម</p>`}
    <h2>📲 ដំឡើងកម្មវិធី</h2>
    ${deferredPrompt
      ? `<button class="btn" data-action="install">ដំឡើងលើទូរស័ព្ទ (Android)</button>`
      : `<p class="muted">ប្រើ Chrome លើ Android ហើយជ្រើស "ដំឡើងកម្មវិធី" ពីម៉ឺនុយ</p>`}
    <h2>⚙️ ទិន្នន័យ</h2>
    <p class="muted">ទិន្នន័យសាកល្បង (mock) · កំណែ 0.1.0</p>
    <button class="btn ghost" data-action="clear-data">លុបប្រវត្តិ និងចូលចិត្តទាំងអស់</button>`;
}

// ---------- router ----------
function parseHash() {
  const h = location.hash.replace(/^#\/?/, "");
  const [path, qs = ""] = h.split("?");
  const parts = path.split("/").filter(Boolean);
  return { parts, params: new URLSearchParams(qs) };
}

let lastRoute = null;
function render() {
  const { parts, params } = parseHash();
  const [route, id] = parts;
  const r = route || "home";
  let html;
  switch (r) {
    case "home": html = viewHome(); break;
    case "search": html = viewSearch(params); break;
    case "reference": html = viewReference(); break;
    case "drug": html = viewDrug(id); break;
    case "disease": html = viewDisease(id); break;
    case "calc": html = id ? viewCalc(id) : viewCalcList(); break;
    case "interactions": html = viewInteractions(params); break;
    case "learn": html = viewLearn(); break;
    case "me": html = viewMe(); break;
    default: html = viewNotFound();
  }
  app.innerHTML = html;
  app.classList.toggle("has-cta", html.includes('class="cta"'));

  const nav = NAV_OF_ROUTE[r] || "home";
  document.querySelectorAll(".bottomnav a").forEach(a => {
    const on = a.dataset.route === nav;
    a.classList.toggle("on", on);
    if (on) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
  });
  if (r !== lastRoute) window.scrollTo(0, 0);
  lastRoute = r;
}

// ---------- events (delegated) ----------
let liveTimer = null;
document.addEventListener("submit", e => {
  const f = e.target;
  const kind = f.dataset.form;
  if (!kind) return;
  e.preventDefault();
  if (kind === "search") {
    const q = String(new FormData(f).get("q") || "").trim();
    location.hash = `#/search?q=${encodeURIComponent(q)}`;
  } else if (kind === "addDrug") {
    const id = String(new FormData(f).get("drug") || "");
    const sel = getSel();
    if (id && PUB_DRUGS.some(d => d.id === id) && !sel.includes(id) && sel.length < 10) {
      setSel([...sel, id]);
    }
    render();
  } else if (kind === "calc") {
    runCalc(f);
  }
});

document.addEventListener("input", e => {
  if (e.target.dataset.live !== "search") return;
  clearTimeout(liveTimer);
  liveTimer = setTimeout(() => {
    const q = e.target.value;
    const results = document.getElementById("results");
    if (results) results.innerHTML = resultsHtml(q, searchType);
    document.querySelectorAll(".chips .chip").forEach(a => {
      a.href = `#/search?q=${encodeURIComponent(q)}&type=${a.dataset.t}`;
    });
  }, 150);
});

document.addEventListener("click", e => {
  const t = e.target;
  const jump = t.closest("[data-jump]");
  if (jump) {
    e.preventDefault();
    const el = document.getElementById(jump.dataset.jump);
    if (el) { el.open = true; el.scrollIntoView({ behavior: "smooth", block: "start" }); }
    return;
  }
  const fav = t.closest('[data-action="fav"]');
  if (fav) { toggleFav(fav.dataset.type, fav.dataset.id); render(); return; }
  const rm = t.closest('[data-action="rm"]');
  if (rm) { setSel(getSel().filter(x => x !== rm.dataset.id)); render(); return; }
  if (t.closest('[data-action="clear"]')) { setSel([]); render(); return; }
  if (t.closest('[data-action="clear-data"]')) {
    localStorage.clear(); sessionStorage.clear(); render(); return;
  }
  if (t.closest('[data-action="install"]') && deferredPrompt) {
    deferredPrompt.prompt();
    deferredPrompt = null;
    render();
  }
});

window.addEventListener("beforeinstallprompt", e => {
  e.preventDefault();
  deferredPrompt = e;
  if (parseHash().parts[0] === "me") render();
});

function updateNet() {
  const bar = document.getElementById("net");
  if (bar) bar.hidden = navigator.onLine;
}
window.addEventListener("online", updateNet);
window.addEventListener("offline", updateNet);
updateNet();

window.addEventListener("hashchange", render);
render();

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("./sw.js").catch(err => console.warn("SW failed", err));
}
