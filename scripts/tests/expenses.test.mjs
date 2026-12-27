import assert from "node:assert/strict";
import { test } from "node:test";

import { formatRupees, isExpenseAmount, sumExpenseAmounts } from "../../src/utils/expenses.ts";
import { overworkBarPercent } from "../../src/utils/overwork.ts";

test("amounts are plain rupees and paise, above zero and within the limit", () => {
  for (const good of ["450", "450.5", "450.50", " 12 ", "500000"]) assert.ok(isExpenseAmount(good), good);
  for (const bad of ["", "0", "0.00", "-5", "1,200", "1e3", "12.345", "500000.01", "₹40"]) assert.ok(!isExpenseAmount(bad), bad);
});

test("totals add in paise, and skip what is still being typed", () => {
  assert.equal(sumExpenseAmounts(["0.10", "0.20"]), 0.3);
  assert.equal(sumExpenseAmounts(["450.50", "", "12."]), 450.5);
});

test("rupees use Indian grouping", () => {
  assert.equal(formatRupees("125000.5").replace(/\s/g, ""), "₹1,25,000.50");
});

test("overwork bars are measured against the longest week", () => {
  const alert = { limit_hours: 45, weeks: [{ week_start: "07/12/2026", hours: 50 }, { week_start: "14/12/2026", hours: 60 }] };
  assert.equal(overworkBarPercent(60, alert), 100);
  assert.equal(overworkBarPercent(45, alert), 75);
});
