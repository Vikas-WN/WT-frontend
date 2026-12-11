import assert from "node:assert/strict";
import test from "node:test";

import { lastWorkingDayEditIssue } from "../../src/utils/offboardLastWorkingDay.ts";

test("an empty value is required", () => {
  assert.equal(lastWorkingDayEditIssue("  ", "10/12/2026", null), "required");
});

test("partial or impossible dates are invalid", () => {
  assert.equal(lastWorkingDayEditIssue("10/12/20", "10/12/2026", null), "invalid");
  assert.equal(lastWorkingDayEditIssue("31/02/2027", "10/12/2026", null), "invalid");
});

test("a date before the resignation date is rejected", () => {
  assert.equal(lastWorkingDayEditIssue("01/11/2026", "10/12/2026", "15/11/2026"), "beforeResignation");
});

test("the resignation day itself is allowed", () => {
  assert.equal(lastWorkingDayEditIssue("15/11/2026", "10/12/2026", "15/11/2026"), null);
});

test("the same date as today's value is unchanged", () => {
  assert.equal(lastWorkingDayEditIssue("10/12/2026", "10/12/2026", "15/11/2026"), "unchanged");
});

test("a new date across a year boundary is accepted, with no resignation date on file", () => {
  assert.equal(lastWorkingDayEditIssue("05/01/2027", "10/12/2026", ""), null);
});
