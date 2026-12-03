// Run: pnpm test:unit
// Manager review: comparison with the employee, and team list ordering.
import test from "node:test";
import assert from "node:assert/strict";
import { byLongestWaiting, compareRatings, teamStatus } from "../../src/utils/pulse/managerCompare.ts";

test("compareRatings counts same / higher / lower and lists differences, biggest gap first", () => {
  const result = compareRatings([
    { title: "A", self: 3, mine: 3 },
    { title: "B", self: 3, mine: 4 },
    { title: "C", self: 4, mine: 1 },
    { title: "D", self: 2, mine: 3 },
  ]);
  assert.equal(result.same, 1);
  assert.equal(result.higher, 2);
  assert.equal(result.lower, 1);
  assert.deepEqual(result.differences.map((d) => d.title), ["C", "B", "D"]);
  assert.equal(result.differences[0].kind, "lower");
});

test("compareRatings ignores items either side has not rated", () => {
  const result = compareRatings([
    { title: "A", self: null, mine: 3 },
    { title: "B", self: 3, mine: null },
    { title: "C", self: 0, mine: 3 },
  ]);
  assert.deepEqual(result, { same: 0, higher: 0, lower: 0, differences: [] });
});

test("teamStatus", () => {
  assert.equal(teamStatus({ review_status: "NEEDS_MANAGER_REVIEW", manager_draft: { updated_by: {} } }), "sent-back");
  assert.equal(teamStatus({ review_status: "SUBMITTED", manager_draft: { updated_by: { id: 1 } } }), "in-progress");
  assert.equal(teamStatus({ review_status: "SUBMITTED", manager_draft: null }), "not-started");
  assert.equal(teamStatus({ review_status: "SUBMITTED" }), "not-started");
});

test("byLongestWaiting puts the longest wait first, unknown last, ties keep their order", () => {
  const rows = [
    { n: "a", d: 2 },
    { n: "b", d: null },
    { n: "c", d: 9 },
    { n: "d", d: 2 },
  ];
  assert.deepEqual(byLongestWaiting(rows, (r) => r.d).map((r) => r.n), ["c", "a", "d", "b"]);
});
