// Run: pnpm test:unit
// Talent-pool rows listed under "Current" only while they're in effect today (2026-12-10).
import assert from "node:assert/strict";
import { test } from "node:test";

import { isTalentPoolWindowInEffect } from "../../src/utils/talentPoolWindow.ts";

const today = new Date(2026, 11, 10); // 10/12/2026
const d = (day, month, year) => new Date(year, month - 1, day);

test("free time booked after a project ends (starts later) is not current", () => {
  assert.equal(isTalentPoolWindowInEffect(d(1, 1, 2027), d(22, 7, 2027), today), false);
  assert.equal(isTalentPoolWindowInEffect(d(16, 12, 2026), null, today), false);
});

test("a talent-pool row running today is current, open-ended or not", () => {
  assert.equal(isTalentPoolWindowInEffect(d(29, 9, 2026), null, today), true);
  assert.equal(isTalentPoolWindowInEffect(d(16, 11, 2026), d(15, 12, 2026), today), true);
  assert.equal(isTalentPoolWindowInEffect(d(10, 12, 2026), null, today), true);
  assert.equal(isTalentPoolWindowInEffect(null, null, today), true);
});

test("an ended one is not current either", () => {
  assert.equal(isTalentPoolWindowInEffect(d(1, 11, 2026), d(9, 12, 2026), today), false);
});
