// Pure search logic — no DOM dependency (unit-tested).

const SCORE = { exact: 100, prefix: 80, aliasExact: 70, aliasPrefix: 60, substring: 30 };

function norm(s) {
  return String(s || "").normalize("NFC").toLowerCase().trim();
}

/** Returns the best match score for one item, or 0 if no match. */
export function scoreItem(query, item) {
  const q = norm(query);
  if (!q) return 0;
  const name = norm(item.name_en);
  const km = norm(item.name_km);
  const aliases = (item.aliases || []).map(norm);

  if (name === q) return SCORE.exact;
  if (name.startsWith(q)) return SCORE.prefix;
  if (aliases.includes(q)) return SCORE.aliasExact;
  if (aliases.some(a => a.startsWith(q))) return SCORE.aliasPrefix;
  if (name.includes(q) || (km && km.includes(q)) || aliases.some(a => a.includes(q))) return SCORE.substring;
  return 0;
}

/**
 * search(query, items, filter) -> { drug: [...], disease: [...], calc: [...] }
 * items: [{ type, id, name_en, name_km, aliases, ... }]
 * filter: "all" | "drug" | "disease" | "calc"
 */
export function search(query, items, filter = "all") {
  const groups = { drug: [], disease: [], calc: [] };
  for (const item of items) {
    if (filter !== "all" && item.type !== filter) continue;
    const score = scoreItem(query, item);
    if (score > 0) groups[item.type].push({ item, score });
  }
  for (const t of Object.keys(groups)) {
    groups[t].sort((a, b) => b.score - a.score || a.item.name_en.localeCompare(b.item.name_en));
  }
  return groups;
}

/** Flat list of all searchable items, tagged with type. */
export function buildIndex({ drugs, diseases, calculators }) {
  return [
    ...drugs.map(d => ({ ...d, type: "drug" })),
    ...diseases.map(d => ({ ...d, type: "disease" })),
    ...calculators.map(c => ({ ...c, type: "calc" })),
  ];
}
