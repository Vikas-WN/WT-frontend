// Run: pnpm test:unit
// "Last month" hint on the Pulse self review.
import test from "node:test";
import assert from "node:assert/strict";
import { lastMonthHint, levelsByKpi } from "../../src/utils/pulse/lastMonth.ts";

test("nothing to compare with last month shows no hint", () => {
  assert.deepEqual(lastMonthHint(3, null), { kind: "first", last: null });
  assert.deepEqual(lastMonthHint(3, undefined), { kind: "first", last: null });
  assert.deepEqual(lastMonthHint(3, 0), { kind: "first", last: null });
  assert.deepEqual(lastMonthHint(null, 9), { kind: "first", last: null });
});

test("last month known, this month not chosen yet", () => {
  assert.deepEqual(lastMonthHint(null, 2), { kind: "pending", last: 2 });
  assert.deepEqual(lastMonthHint(0, 2), { kind: "pending", last: 2 });
});

test("this month against last month", () => {
  assert.equal(lastMonthHint(4, 3).kind, "up");
  assert.equal(lastMonthHint(2, 3).kind, "down");
  assert.equal(lastMonthHint(3, 3).kind, "same");
  assert.equal(lastMonthHint(4, 3).last, 3);
});

test("levelsByKpi keeps only real levels", () => {
  const map = levelsByKpi([
    { kpi_id: 1, rating: 3 },
    { kpi_id: 2, rating: 0 },
    { kpi_id: 3, rating: 5 },
  ]);
  assert.deepEqual([...map.entries()], [[1, 3], [3, 5]]);
});
