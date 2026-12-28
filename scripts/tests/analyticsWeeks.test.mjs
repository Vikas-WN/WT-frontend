import assert from "node:assert/strict";
import { test } from "node:test";

import { lastWeeks, monthsOf, shortDay, weekdayOf, weekOf, weekRange } from "../../src/utils/analytics/analyticsWeeks.ts";

test("the last weeks end with this one, on Mondays, across a year's end", () => {
  assert.deepEqual(lastWeeks(new Date(2027, 0, 3, 18), 3), ["2026-12-14", "2026-12-21", "2026-12-28"]);
  assert.equal(weekOf("2027-01-03"), "2026-12-28");
  assert.deepEqual([weekdayOf("2026-12-28"), weekdayOf("2027-01-03")], ["0", "6"]);
});

test("every month a period touches is read once", () => {
  assert.deepEqual(monthsOf(["2026-11-30"], new Date(2027, 0, 3)), [[2026, 11], [2026, 12], [2027, 1]]);
  assert.deepEqual(monthsOf(["2026-12-07"], new Date(2026, 11, 28)), [[2026, 12]]);
});

test("labels leave the year off, also around New Year", () => {
  assert.equal(weekRange("2026-12-28"), "28 Dec – 3 Jan");
  assert.equal(weekRange("2027-01-04"), "4 – 10 Jan");
  assert.equal(shortDay("2027-01-04"), "4 Jan");
});
