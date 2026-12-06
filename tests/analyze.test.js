import test from "node:test";
import assert from "node:assert/strict";
import { analyze, parseLabel } from "../lib/analyze.js";

test("unknown ingredients never receive a safe verdict", () => {
  const report = analyze("Unlisted botanical");
  assert.equal(report.counts.unknown, 1);
  assert.equal(report.verdict.id, "unknown");
});
test("aliases match and repeats deduplicate", () => {
  const report = analyze("Water, fragrance, Linalool, linalool");
  assert.equal(report.ingredients.length, 3);
  assert.equal(report.ingredients[0].name, "Aqua");
});
test("parenthetical commas and slash names are preserved", () => assert.deepEqual(parseLabel("Ingredients: Extract (leaf, flower), Caprylic/Capric Triglyceride"), ["Extract (leaf, flower)", "Caprylic/Capric Triglyceride"]));
test("parenthetical synonyms and percentages match", () => assert.equal(analyze("Glycerin 5%, Niacinamide (Vitamin B3)").coverage, 100));
test("profile changes result", () => {
  const baseline = analyze("Aqua, Glycerin, Parfum", "rinse-off");
  const personalized = analyze("Aqua, Glycerin, Parfum", "leave-on", { skinType: "sensitive", concerns: ["fragrance"] });
  assert.equal(baseline.verdict.id, "caution");
  assert.equal(personalized.verdict.id, "avoid");
  assert.ok(personalized.verdict.score < baseline.verdict.score);
});
test("lower-concern formula includes rankings", () => {
  const report = analyze("Aqua, Glycerin, Niacinamide, Panthenol");
  assert.equal(report.verdict.id, "suitable");
  assert.ok(report.rankings.safest.name);
});
test("low coverage prevents confident verdict", () => assert.equal(analyze("Aqua, Mystery One, Mystery Two").verdict.id, "unknown"));
test("bad input is rejected", () => {
  for (const value of [null, "", "a", "x".repeat(12001)]) assert.throws(() => analyze(value));
  assert.throws(() => analyze("Aqua", "invalid"));
  assert.throws(() => analyze("Aqua", "leave-on", { skinType: "magic" }));
});
test("HTML remains inert unknown data", () => assert.equal(analyze("<script>alert(1)</script>").counts.unknown, 1));
test("oversized count rejected", () => assert.throws(() => analyze(Array.from({ length: 151 }, (_, i) => `x${i}`).join(","))));
test("delimiter-only labels rejected", () => assert.throws(() => analyze(" , ; , ")));
