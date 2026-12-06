import { INGREDIENTS, SOURCES, VERSION } from "../data/ingredients.js";

export const normalize = (text) => text.normalize("NFKC").toLowerCase().replace(/[™®]/g, "").replace(/\s+/g, " ").trim();
const index = new Map(INGREDIENTS.flatMap((item) => [item.name, ...item.aliases].map((name) => [normalize(name), item])));
const SKIN_TYPES = new Set(["normal", "dry", "oily", "combination", "sensitive"]);
const CONCERNS = new Set(["acne", "eczema", "fragrance", "pregnancy"]);

function profileOf(profile = {}) {
  if (!profile || typeof profile !== "object" || Array.isArray(profile)) throw new Error("Choose a valid skin profile.");
  const skinType = profile.skinType || "normal";
  if (!SKIN_TYPES.has(skinType)) throw new Error("Choose a valid skin type.");
  const concerns = Array.isArray(profile.concerns) ? [...new Set(profile.concerns)] : [];
  if (concerns.some((value) => !CONCERNS.has(value))) throw new Error("Choose valid skin concerns.");
  const signals = new Set(concerns);
  if (["sensitive", "dry", "oily"].includes(skinType)) signals.add(skinType);
  return { skinType, concerns, signals };
}

export function parseLabel(text) {
  if (typeof text !== "string" || text.trim().length < 2) throw new Error("Enter an ingredient list first.");
  if (text.length > 12000) throw new Error("Please limit the label to 12,000 characters.");
  const clean = text.replace(/^\s*ingredients?\s*:\s*/i, "");
  let depth = 0, part = "";
  const parts = [];
  for (const char of clean) {
    if (char === "(") depth++;
    if (char === ")") depth = Math.max(0, depth - 1);
    if ((char === "," || char === ";" || char === "\n") && depth === 0) { parts.push(part); part = ""; }
    else part += char;
  }
  parts.push(part);
  const unique = [...new Map(parts.map((value) => value.trim().replace(/[.。]$/, "")).filter(Boolean).map((value) => [normalize(value), value])).values()];
  if (!unique.length) throw new Error("Enter at least one ingredient name.");
  if (unique.length > 150) throw new Error("Please use at most 150 ingredients.");
  return unique;
}

function lookup(input) {
  const exact = index.get(normalize(input));
  if (exact) return exact;
  const noParenthetical = index.get(normalize(input.replace(/\s*\([^)]*\)\s*/g, " ")));
  if (noParenthetical) return noParenthetical;
  return index.get(normalize(input.replace(/\s+\d+(?:\.\d+)?\s*%$/, "")));
}

const categoryOf = (risk) => risk >= 4 ? "avoid" : risk >= 2 ? "caution" : "suitable";
const labels = { suitable: "Lower concern", caution: "Use with caution", avoid: "Not recommended", unknown: "Unknown" };

function assess(input, productType, profile) {
  const found = lookup(input);
  if (!found) return { input, name: input, role: "Not in reference dataset", category: "unknown", categoryLabel: labels.unknown, risk: null, reason: "This name is not in the reviewed dataset, so it cannot be called safe or unsafe.", personalizedReasons: [], benefit: null, source: null };
  let risk = found.risk;
  const personalizedReasons = [];
  for (const signal of profile.signals) {
    const adjustment = found.profileRisks?.[signal] || 0;
    if (!adjustment) continue;
    risk += adjustment;
    if (found.profileReasons?.[signal]) personalizedReasons.push(found.profileReasons[signal]);
  }
  if (productType === "leave-on" && found.leaveOnAdjustment) {
    risk += found.leaveOnAdjustment;
    personalizedReasons.push("A leave-on product gives this ingredient longer skin contact.");
  }
  risk = Math.max(0, Math.min(4, risk));
  const category = categoryOf(risk);
  return { input, name: found.name, role: found.role, category, categoryLabel: labels[category], risk, reason: found.summary, personalizedReasons: [...new Set(personalizedReasons)], benefit: found.benefit || null, source: SOURCES[found.source] };
}

function rankings(ingredients) {
  const known = ingredients.filter((item) => item.risk !== null);
  const safest = [...known].filter((item) => item.category === "suitable").sort((a, b) => a.risk - b.risk || Number(Boolean(b.benefit)) - Number(Boolean(a.benefit)))[0];
  const concerning = [...known].filter((item) => item.risk > 0).sort((a, b) => b.risk - a.risk)[0];
  return {
    safest: safest ? { name: safest.name, level: safest.risk, explanation: safest.benefit || "No profile-specific concern was identified in this screen." } : null,
    mostConcerning: concerning ? { name: concerning.name, level: concerning.risk, explanation: concerning.personalizedReasons[0] || concerning.reason } : null,
  };
}

function verdictFor(ingredients, counts, coverage) {
  const known = ingredients.filter((item) => item.risk !== null);
  const max = known.length ? Math.max(...known.map((item) => item.risk)) : 0;
  const average = known.length ? known.reduce((sum, item) => sum + item.risk, 0) / known.length : 0;
  const score = Math.max(0, Math.min(100, Math.round(100 - average * 18 - max * 5 - Math.min(20, counts.unknown * 3))));
  if (!known.length || coverage < 50) return { id: "unknown", label: "Unable to assess confidently", score, explanation: "Fewer than half of the ingredients matched the reviewed dataset. Unknown does not mean unsafe, but it prevents a reliable result." };
  if (counts.avoid) return { id: "avoid", label: "Not recommended for your profile", score, explanation: "At least one matched ingredient has a strong concern for the skin profile or sensitivity you selected." };
  if (counts.caution) return { id: "caution", label: "Use with caution", score, explanation: "One or more ingredients may be unsuitable in some situations. Concentration, frequency and tolerance can change the outcome." };
  return { id: "suitable", label: "Likely compatible with your profile", score, explanation: "No major concern was found among recognized ingredients for the selected profile. This is not a guarantee of safety or allergy-free use." };
}

export function analyze(text, productType = "leave-on", userProfile = {}) {
  if (!["leave-on", "rinse-off"].includes(productType)) throw new Error("Choose a valid product type.");
  const profile = profileOf(userProfile);
  const ingredients = parseLabel(text).map((input) => assess(input, productType, profile));
  const counts = { suitable: 0, caution: 0, avoid: 0, unknown: 0 };
  ingredients.forEach((item) => counts[item.category]++);
  const coverage = Math.round(((ingredients.length - counts.unknown) / ingredients.length) * 100);
  const verdict = verdictFor(ingredients, counts, coverage);
  return { version: VERSION, createdAt: new Date().toISOString(), productType, profile: { skinType: profile.skinType, concerns: profile.concerns }, ingredients, counts, coverage, verdict, rankings: rankings(ingredients), classification: verdict.label, disclaimer: "Educational screening only, not medical advice or finished-product safety certification. Concentration, pH, impurities, interactions, frequency and individual allergies are not fully assessed." };
}
