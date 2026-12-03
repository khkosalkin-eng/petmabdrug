// Pure interaction-checker logic (unit-tested).

export const SEVERITY_ORDER = ["contraindicated", "major", "moderate", "minor"];

/** All unordered pairs, no duplicates. */
export function pairsOf(ids) {
  const out = [];
  for (let i = 0; i < ids.length; i++) {
    for (let j = i + 1; j < ids.length; j++) out.push([ids[i], ids[j]]);
  }
  return out;
}

/** Symmetric key: order of a and b does not matter. */
export function pairKey(a, b) {
  return [a, b].sort().join("|");
}

/** Returns the interaction record, or "missing" if the pair has no data. */
export function lookupInteraction(a, b, db) {
  const rec = db[pairKey(a, b)];
  return rec ? { drug_a: [a, b].sort()[0], drug_b: [a, b].sort()[1], ...rec } : "missing";
}

/**
 * Checks a list of drug ids.
 * Returns { found: {severity: [...]}, missing: [[a,b],...], total, pairCount }
 */
export function checkInteractions(ids, db) {
  const found = { contraindicated: [], major: [], moderate: [], minor: [] };
  const missing = [];
  const pairs = pairsOf(ids);
  for (const [a, b] of pairs) {
    const r = lookupInteraction(a, b, db);
    if (r === "missing") missing.push([a, b]);
    else if (found[r.severity]) found[r.severity].push(r);
  }
  const total = SEVERITY_ORDER.reduce((n, s) => n + found[s].length, 0);
  return { found, missing, total, pairCount: pairs.length };
}
