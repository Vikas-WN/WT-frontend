import assert from "node:assert/strict";
import { test } from "node:test";

import { holidayRowsByMonth, nextHolidayInYear } from "../../src/utils/holidayRows.ts";

const row = (date, holiday, optional = "") => ({ date, day: "", holiday, optional });
const rows = [row("25-Dec-2026", "Winter day"), row("01-Jan-2026", "New year"), row("4-Dec-2026", "Lantern day", "Optional"), row("soon", "Undated")];

test("months in order, dates in order, and a row without a readable date is kept at the end", () => {
  const months = holidayRowsByMonth(rows, 2026);
  assert.deepEqual(months.map((m) => [m.title, m.rows.map((r) => r.holiday)]), [
    ["January", ["New year"]],
    ["December", ["Lantern day", "Winter day"]],
    ["Other dates", ["Undated"]],
  ]);
});

test("the next holiday is the nearest from today, today included, and only this year has one", () => {
  assert.equal(nextHolidayInYear(rows, 2026, new Date(2026, 11, 25, 18)).when, "today");
  assert.equal(nextHolidayInYear(rows, 2026, new Date(2026, 11, 3)).when, "tomorrow");
  assert.equal(nextHolidayInYear(rows, 2026, new Date(2026, 11, 26)), null);
  assert.equal(nextHolidayInYear(rows, 2025, new Date(2026, 0, 1)), null);
});
