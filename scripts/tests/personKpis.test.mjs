// Run: pnpm test:unit
import test from "node:test";
import assert from "node:assert/strict";

import { weightNote, weightProblem, weightTotal } from "../../src/utils/pulse/personKpis.ts";

test("weights are added without floating-point leftovers and judged against 100", () => {
  assert.equal(weightTotal([{ weightage: "33.33" }, { weightage: 33.33 }, { weightage: "33.34" }]), 100);
  assert.equal(weightNote(100).ok, true);
  assert.match(weightNote(80).text, /20% short/);
  assert.match(weightNote(130).text, /30% over/);
});

test("a weight must be a number above 0 and at most 100", () => {
  assert.deepEqual(["", "abc", "0", "101"].map((v) => weightProblem(v) !== null), [true, true, true, true]);
  assert.equal(weightProblem("12.5"), null);
});
