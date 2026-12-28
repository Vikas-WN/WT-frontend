import assert from "node:assert/strict";
import { test } from "node:test";
import { weekDayNote } from "../../src/utils/timelog/weekDayNote.ts";

const day = (over = {}) => ({
  isFuture: false, isToday: false, usualHours: 8, approvedHours: 0, pendingHours: 0, draftHours: 0, rejectedCount: 0, holiday: null, leave: null, ...over,
});

test("a working day says what is missing, and today what is left", () => {
  assert.deepEqual(weekDayNote(day({ approvedHours: 3, pendingHours: 2.5 })), { kind: "missing", hours: 2.5 });
  assert.deepEqual(weekDayNote(day({ isToday: true, draftHours: 2 })), { kind: "toGo", hours: 6 });
});

test("a full day is done only when nothing is left in drafts", () => {
  assert.deepEqual(weekDayNote(day({ pendingHours: 5, draftHours: 3 })), { kind: "drafts", hours: 3 });
  assert.deepEqual(weekDayNote(day({ pendingHours: 8 })), { kind: "done" });
});

test("holidays and leave explain why no time is expected, also in the future", () => {
  assert.deepEqual(weekDayNote(day({ usualHours: 0, isFuture: true, holiday: { name: "Founders day", optional: false } })), { kind: "holiday", name: "Founders day" });
  assert.deepEqual(weekDayNote(day({ usualHours: 0, leave: { label: "Leave" } })), { kind: "leave", name: "Leave" });
  assert.deepEqual(weekDayNote(day({ holiday: { name: "Choice day", optional: true } })), { kind: "missing", hours: 8 });
  assert.deepEqual(weekDayNote(day({ usualHours: 0 })), { kind: "off" });
  assert.deepEqual(weekDayNote(day({ isFuture: true })), { kind: "upcoming" });
});

test("something to correct comes first", () => {
  assert.deepEqual(weekDayNote(day({ approvedHours: 8, rejectedCount: 1 })), { kind: "fix", count: 1 });
});
