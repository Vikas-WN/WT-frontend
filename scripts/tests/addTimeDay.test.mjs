import assert from "node:assert/strict";
import { test } from "node:test";

import { addMinutes, buildDayTimeline, findOverlap, lastEndTime, quickDurations } from "../../src/utils/timelog/dayTimeline.ts";
import { approvedValues } from "../../src/utils/timelog/approvedVersion.ts";
import { canDecideTimelog, countedEntries, isApprovedCorrection, isEmployeeTimelogEditable, isTimelogDraft, remarkLabel } from "../../src/utils/timelog/employeeEditability.ts";
import { summarizeDay } from "../../src/utils/timelog/daySummary.ts";
import { fillShares, trimWeeks, usualHours, weekInView, weekTotals } from "../../src/utils/timelog/weekProgress.ts";

const entry = (id, start_time, end_time) => ({ id, start_time, end_time });

test("the timeline shows 8am to 8pm and places entries in it", () => {
  const { blocks, ticks } = buildDayTimeline([entry(1, "08:00", "11:00"), entry(2, null, null)]);
  assert.deepEqual(blocks.map(({ left, width }) => [left, width]), [[0, 25]]);
  assert.deepEqual(ticks.map((t) => t.minutes / 60), [9, 12, 15, 18]);
});

test("the timeline grows for early and late work, and never past midnight", () => {
  const { blocks, ticks } = buildDayTimeline([entry(1, "05:30", "06:30"), entry(2, "22:00", "23:45")]);
  for (const { left, width } of blocks) assert.ok(left >= 0 && left + width <= 100);
  assert.ok(ticks.every((t) => t.left >= 0 && t.left <= 100));
});

test("overlap: crossing counts, touching ends do not", () => {
  const day = [entry(1, "09:00", "11:00"), entry(2, "13:00", "14:00")];
  assert.equal(findOverlap("10:30", "12:00", day)?.id, 1);
  assert.equal(findOverlap("12:00", "15:00", day)?.id, 2);
  assert.equal(findOverlap("11:00", "13:00", day), null);
  assert.equal(findOverlap("", "13:00", day), null);
});

test("carry on from the latest end, whatever order entries come in", () => {
  assert.equal(lastEndTime([entry(1, "13:00", "14:30"), entry(2, "09:00", "11:00")]), "14:30");
  assert.equal(lastEndTime([entry(1, null, null)]), null);
});

test("adding minutes stops at midnight", () => {
  assert.equal(addMinutes("09:30", 90), "11:00");
  assert.equal(addMinutes("23:30", 30), null);
  assert.equal(addMinutes("nope", 30), null);
});

test("one-tap lengths respect the admin limit", () => {
  assert.deepEqual(quickDurations(3), [0.5, 1, 2, 3]);
  assert.deepEqual(quickDurations(1.5), [0.5, 1]);
});

test("usual hours for each kind of day", () => {
  const tuesday = new Date(2026, 11, 22);
  assert.equal(usualHours({ date: tuesday }), 8);
  assert.equal(usualHours({ date: tuesday, leave: "half" }), 4);
  assert.equal(usualHours({ date: tuesday, leave: "full" }), 0);
  assert.equal(usualHours({ date: tuesday, onHoliday: true }), 0);
  assert.equal(usualHours({ date: tuesday, joinedOn: new Date(2026, 11, 23) }), 0);
  assert.equal(usualHours({ date: tuesday, joinedOn: tuesday }), 8);
  assert.equal(usualHours({ date: new Date(2026, 11, 26) }), 0);
});

const days = Array.from({ length: 42 }, (_, i) => ({ dateKey: `d${i}`, isToday: i === 23, isCurrentMonth: i >= 2 && i < 33 }));

test("the week shown follows the chosen day, then today, then the month", () => {
  assert.equal(weekInView(days, "d9")[0].dateKey, "d7");
  assert.equal(weekInView(days, "elsewhere")[0].dateKey, "d21");
  assert.equal(weekInView(days.map((d) => ({ ...d, isToday: false })), null)[0].dateKey, "d0");
});

test("weeks outside the month are dropped", () => {
  assert.equal(trimWeeks(days).length, 35);
});

test("fills never pass 100% and totals keep drafts apart", () => {
  const day = { approvedHours: 6, pendingHours: 3, draftHours: 1, usualHours: 8 };
  const shares = fillShares(day, 8);
  assert.ok(Math.abs(shares.approved + shares.pending + shares.draft - 100) < 1e-9);
  assert.equal(fillShares({ approvedHours: 4, pendingHours: 0, draftHours: 0 }, 8).approved, 50);
  assert.deepEqual(weekTotals([day, { ...day, usualHours: 0 }]), { submitted: 18, drafts: 2, usual: 8 });
});

test("a day is complete once enough is submitted and nothing is left in drafts", () => {
  const rows = [{ status: "APPROVED", hours: 3 }, { status: "SUBMITTED", hours: 5 }, { status: "REJECTED", hours: 2 }];
  const day = summarizeDay(rows, 8);
  assert.equal(day.loggedHours, 8);
  assert.equal(day.complete, true);
  assert.equal(summarizeDay([...rows, { status: "DRAFT", hours: 1 }], 8).complete, false);
  assert.equal(summarizeDay(rows, 0).complete, false);
  assert.equal(summarizeDay([{ status: "REJECTED", hours: 8 }], 8).complete, false);
});

test("a rejected entry can be corrected but not deleted; a waiting one is locked", () => {
  const allowed = (status) => [isEmployeeTimelogEditable(status), isTimelogDraft(status)];
  assert.deepEqual(allowed("DRAFT"), [true, true]);
  assert.deepEqual(allowed("rejected"), [true, false]);
  assert.deepEqual(allowed("SUBMITTED"), [false, false]);
  assert.deepEqual(allowed("APPROVED"), [true, false]);
});

test("a rejected entry leaves its time free and is counted as something to fix", () => {
  const rows = [
    { ...entry(1, "11:30", "12:30"), status: "REJECTED", hours: 1 },
    { ...entry(2, "10:15", "11:15"), status: "APPROVED", hours: 1 },
  ];
  assert.equal(findOverlap("11:30", "12:30", countedEntries(rows)), null);
  assert.equal(findOverlap("10:30", "11:00", countedEntries(rows))?.id, 2);
  assert.equal(summarizeDay(rows, 8).rejectedCount, 1);
});

test("a remark on a corrected entry reads as an earlier one until the next decision", () => {
  assert.equal(remarkLabel("REJECTED"), "Remark:");
  assert.equal(remarkLabel("DRAFT"), "Earlier remark:");
  assert.equal(remarkLabel("SUBMITTED"), "Earlier remark:");
});

test("changing an approved entry is a correction, and only HR or an Admin is offered the decision", () => {
  const approved = { status: "APPROVED" };
  const waiting = { status: "SUBMITTED", approved_version: { hours: 2 } };
  assert.ok(isEmployeeTimelogEditable("APPROVED") && !isEmployeeTimelogEditable("SUBMITTED"));
  assert.ok(isApprovedCorrection(approved) && isApprovedCorrection({ ...waiting, status: "REJECTED" }));
  assert.ok(!isApprovedCorrection({ status: "REJECTED" }) && !isApprovedCorrection(null));
  assert.equal(canDecideTimelog(waiting, ["ROLE_MANAGER", "ROLE_EMPLOYEE"]), false);
  assert.ok(canDecideTimelog(waiting, ["ROLE_HR"]) && canDecideTimelog(waiting, ["ROLE_ADMIN"]));
  assert.ok(canDecideTimelog({ status: "SUBMITTED" }, ["ROLE_MANAGER"]));
  assert.equal(canDecideTimelog(approved, ["ROLE_ADMIN"]), false);
});

test("the reviewer sees only what the correction changed", () => {
  const was = { project_code: "P1", project_name: "One", log_date: "22/12/2026", hours: 2, start_time: "09:00", end_time: "11:00", task_category: "GENERAL", sub_category: null, description: "Notes" };
  assert.deepEqual(approvedValues(was, { ...was }), []);
  assert.deepEqual(approvedValues(was, { ...was, hours: 3, end_time: "12:00" }), ["09:00 – 11:00, 2h"]);
  assert.deepEqual(approvedValues(was, { ...was, project_code: "P2", description: "More" }), ["One", "“Notes”"]);
});
