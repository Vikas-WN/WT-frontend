import assert from "node:assert/strict";
import { test } from "node:test";

import { leaveDaysOf, leaveYearView } from "../../src/utils/home/leaveYear.ts";

const year = (over = {}) => ({ carried_forward: 2, accrued: 16.5, credited: 18.5, taken_approved: 6, taken_pending: 1, ...over });
const pad = (n) => String(n).padStart(2, "0");
const rules = {
  types: ["LEAVE", "OPTIONAL"],
  statusOf: (row) => row.status,
  parseDate: (value) => {
    const [d, m, y] = value.split("/").map(Number);
    return y ? new Date(y, m - 1, d) : null;
  },
  toKey: (date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`,
  holidays: new Set(["2026-10-02"]),
};
const today = new Date(2026, 9, 8); // Thursday 8 October 2026
const row = (from, to, over) => ({ id: 1, request_type: "LEAVE", status: "APPROVED", request_from_date: from, request_to_date: to, ...over });
const total = (days) => days.reduce((sum, { days: n }) => sum + n, 0);

const balance = (primary, secondary) => ({ primary, secondary, total: primary + secondary });

test("total, used and left for the year and for each type", () => {
  const view = leaveYearView(balance(5, 7.5), year());
  assert.deepEqual([view.state, view.total, view.used, view.left], ["ready", 18.5, 6, 12.5]);
  assert.deepEqual(view.types, [
    { id: "primary", left: 5, total: 11, used: 6 },
    { id: "secondary", left: 7.5, total: 7.5, used: 0 },
  ]);
  assert.equal(Math.round(view.usedShare), 32);
  assert.equal(Math.round(view.waitingShare), 5);
});

test("before 11 days are earned, all of it is Primary", () => {
  const view = leaveYearView(balance(5, 2), year({ accrued: 6, credited: 8, taken_approved: 1 }));
  assert.deepEqual(view.types.map(({ total: all, used }) => [all, used]), [[6, 1], [2, 0]]);
});

test("a balance that was never recorded is not a zero balance", () => {
  const view = leaveYearView(balance(0, 0), year({ carried_forward: 0, credited: 16.5, taken_approved: 0 }));
  assert.deepEqual([view.state, view.total, view.used], ["unset", 16.5, 0]);
  assert.deepEqual(view.types.map(({ total: all }) => all), [11, 5.5]);
  assert.equal(leaveYearView(balance(0, 0), year({ taken_approved: 18.5 })).state, "ready");
  assert.equal(leaveYearView(balance(0, 0), year({ carried_forward: 0, accrued: 0, credited: 0, taken_approved: 0 })).state, "ready");
});

test("no yearly figures and no balance means no paid leave", () => {
  assert.equal(leaveYearView(balance(0, 0), null).state, "none");
  assert.equal(leaveYearView(balance(4, 0), null).state, "ready");
});

test("a balance set by hand has no split per type, and an overdrawn one keeps the ring within bounds", () => {
  const byHand = leaveYearView(balance(9, 0), year());
  assert.deepEqual([byHand.total, byHand.types[0].used, byHand.types[0].total], [15, null, null]);
  const overdrawn = leaveYearView(balance(0, -2), year({ taken_pending: 3 }));
  assert.deepEqual([overdrawn.left, overdrawn.usedShare, overdrawn.waitingShare], [-2, 100, 0]);
});

test("weekends and holidays are not leave days; half days count half", () => {
  assert.equal(total(leaveDaysOf([row("01/10/2026", "05/10/2026")], today, rules)), 2); // Thu, holiday, weekend, Mon
  assert.equal(total(leaveDaysOf([row("05/10/2026", "06/10/2026", { half_day_last: true })], today, rules)), 1.5);
  assert.equal(total(leaveDaysOf([row("05/10/2026", "05/10/2026", { is_half_day: true })], today, rules)), 0.5);
});

test("used until the end of this month, booked after it, waiting until decided", () => {
  const days = leaveDaysOf([row("30/10/2026", "02/11/2026"), row("12/10/2026", "12/10/2026", { status: "PENDING" })], today, rules);
  assert.deepEqual(days.map(({ dims }) => dims.state), ["WAITING", "USED", "BOOKED"]);
});

test("the server's count wins, and is spread over the days", () => {
  assert.equal(total(leaveDaysOf([row("05/10/2026", "08/10/2026", { leave_days: 3 })], today, rules)), 3);
});

test("only this year's days, and only leave that is approved or waiting", () => {
  assert.equal(leaveDaysOf([row("31/12/2025", "01/01/2026")], today, rules).length, 1);
  assert.equal(leaveDaysOf([row("05/10/2026", "05/10/2026", { status: "REJECTED" }), row("05/10/2026", "05/10/2026", { request_type: "WFH" }), row("", "")], today, rules).length, 0);
});
