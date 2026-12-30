import { test } from "node:test";
import assert from "node:assert/strict";
import d from "../public/boards.json" with { type: "json" };
import {
  calculate,
  metrics,
  periods,
  quarter,
  corrected,
  firstDate,
  scopes,
  topics,
} from "../lib/billboard-index.mjs";
const b = (id) => d.find((x) => x.id === id);
test("Dated records use the first sighting only and stay in their filing year", () => {
  assert.equal(
    quarter({ year: 2026, note: "Seen 2026-03-08 to 2026-11-14" }),
    "2026-Q1",
  );
  assert.equal(quarter({ year: 2026, note: "Spring 2026" }), "");
  assert.equal(quarter({ year: 2026, observed: "2026-11-14" }), "2026-Q4");
  assert.equal(firstDate({ year: 2026, observed: "2026-02-30" }), "");
  assert.equal(firstDate({ year: 2026, observed: "2025-03-01" }), "");
  assert.equal(d.filter((x) => x.year === 2026 && firstDate(x)).length, 121);
});
test("Photo-checked transcriptions, missing wording and explicit AI language", () => {
  const r = calculate(d, "ai", "2026");
  assert.deepEqual(
    [r.n, r.total, r.missing.length, r.value],
    [63, 137, 4, "46%"],
  );
  assert.match(corrected(b("2026-servicenow-2")), /AI is just/);
  assert.equal(calculate(d, "ai", "2026-Q4").total, 27);
  assert.equal(calculate(d, "ai", "2025-Q1").value, "—");
  assert.equal(calculate(d, "ai", "2026", "survey").selected.length, 121);
});
test("Pro-hiring and job-loss rebuttals do not count as replacement ads", () => {
  const r = calculate(d, "replacement", "all");
  assert.deepEqual(r.matches.map((x) => x.b.id).sort(), [
    "2024-artisan",
    "2024-bland-ai",
    "2026-artisan-2",
  ]);
  assert.equal(calculate(d, "talent", "all").n, 3);
  assert.equal(calculate(d, "talent", "2026").value, "0%");
  assert.equal(calculate(d, "jargon", "2026").n, 30);
  assert.equal(calculate(d, "hype", "2026", "bay", "Agents").n, 43);
});
test("Leaderboard handles unknowns and ties without inflating share", () => {
  const r = calculate(d, "attention", "2026");
  assert.deepEqual([r.leaders[0].name, r.n, r.total], ["Stripe", 7, 133]);
  const tied = calculate(d.slice(0, 2), "attention", "all");
  assert.equal(tied.n, 1);
  assert.equal(tied.matches.length, 2);
  assert.equal(tied.value, "50%");
});
test("Eligible and excluded partition every sample. Every figure can be traced to its records.", () => {
  for (const p of periods(d))
    for (const m of metrics)
      for (const scope of Object.keys(scopes)) {
        const r = calculate(d, m.id, p, scope);
        assert.equal(r.total + r.missing.length, r.selected.length);
        assert.equal(
          new Set([...r.base, ...r.missing]).size,
          r.selected.length,
        );
        assert.equal(r.n * (r.leaders.length || 1), r.matches.length);
        assert.ok(r.matches.every((x) => r.base.includes(x.b) && x.reason));
      }
  assert.equal(
    topics.reduce((s, t) => s + calculate(d, "hype", "all", "bay", t).n, 0),
    d.length,
  );
});
