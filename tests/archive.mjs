import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const boards = JSON.parse(
  readFileSync(new URL("../public/boards.json", import.meta.url)),
);
test("Every billboard has a unique share link and a source", () => {
  assert.equal(new Set(boards.map((b) => b.id)).size, boards.length);
  for (const b of boards) {
    assert.ok(b.name && b.copy && Number.isInteger(b.year), b.id);
    assert.equal(new URL(b.sources).protocol, "https:");
    if (b.photo) assert.equal(new URL(b.photo).protocol, "https:");
    if (b.geo)
      assert.ok(
        b.geo[0] > 36 && b.geo[0] < 39.5 && b.geo[1] < -120 && b.geo[1] > -124,
      );
  }
});
test("Original collection and historical additions are covered", () => {
  assert.ok(boards.length >= 200);
  for (const year of [
    1994,
    1999,
    2000,
    2004,
    ...Array.from({ length: 16 }, (_, i) => 2011 + i),
  ])
    assert.ok(boards.some((b) => b.year === year));
  assert.ok(boards.filter((b) => b.geo).length >= 121);
});
