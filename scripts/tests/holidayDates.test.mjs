import assert from "node:assert/strict";
import test from "node:test";

import { holidayDateToIso, nonOptionalHolidayIsoDates } from "../../src/utils/holidayDates.ts";

test("API dd/mm/yyyy holiday dates become ISO keys", () => {
  assert.equal(holidayDateToIso("25/12/2026"), "2026-12-25");
});

test("ISO dates and datetimes are accepted", () => {
  assert.equal(holidayDateToIso("2026-12-25"), "2026-12-25");
  assert.equal(holidayDateToIso("25/12/2026 00:00:00"), "2026-12-25");
  assert.equal(holidayDateToIso("2026-12-25T00:00:00Z"), "2026-12-25");
});

test("blank or impossible dates are dropped", () => {
  assert.equal(holidayDateToIso(""), null);
  assert.equal(holidayDateToIso(null), null);
  assert.equal(holidayDateToIso("31/02/2026"), null);
  assert.equal(holidayDateToIso("12/25/2026"), null);
});

test("only non-optional holidays are kept (regression: dd/mm/yyyy dates were all dropped, so 21-29 Dec counted 7 days)", () => {
  const dates = nonOptionalHolidayIsoDates([
    { holiday_date: "25/12/2026", is_optional: false },
    { holiday_date: "24/12/2026", is_optional: true },
    { holidayDate: "01/01/2027", isOptional: false },
  ]);
  assert.deepEqual([...dates].sort(), ["2026-12-25", "2027-01-01"]);
});
