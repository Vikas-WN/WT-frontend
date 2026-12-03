// Run: pnpm test:unit
// Pulse reminders on the HR Overview: business-time parsing, the 12-hour cooldown and waiting tones.
import test from "node:test";
import assert from "node:assert/strict";

import { autoNudgeNote, dueCount, formatBusinessDateTime, parseBusinessDateTime, reminderState, waitingTone } from "../../src/utils/pulse/reminders.ts";

// 02/12/2026 13:00:00 in Asia/Kolkata is 07:30 UTC.
const AT_1PM_IST = Date.UTC(2026, 11, 2, 7, 30, 0);
const HOUR = 60 * 60 * 1000;

test("API datetimes are business time (IST)", () => {
  assert.equal(parseBusinessDateTime("02/12/2026 13:00:00"), AT_1PM_IST);
  assert.equal(parseBusinessDateTime("02/12/2026 13:00"), AT_1PM_IST);
  assert.equal(parseBusinessDateTime(null), null);
  assert.equal(parseBusinessDateTime("2026-12-02"), null);
});

test("never reminded: can nudge, nothing to say", () => {
  assert.deepEqual(reminderState(null, AT_1PM_IST), { last: null, canNudge: true, waitHint: null });
});

test("inside the 12-hour cooldown the nudge waits and says until when", () => {
  const state = reminderState("02/12/2026 13:00:00", AT_1PM_IST + 3 * HOUR);
  assert.equal(state.last, "Reminded 3h ago");
  assert.equal(state.canNudge, false);
  assert.equal(state.waitHint, "Reminded 3h ago · can nudge again in 9h");
});

test("after the cooldown the nudge is available again", () => {
  const state = reminderState("02/12/2026 13:00:00", AT_1PM_IST + 13 * HOUR);
  assert.equal(state.canNudge, true);
  assert.equal(state.last, "Reminded 13h ago");
  assert.equal(reminderState("02/12/2026 13:00:00", AT_1PM_IST + 50 * HOUR).last, "Reminded 2d ago");
});

test("remind-all counts only people outside the cooldown", () => {
  const rows = [{ last_reminded_at: null }, { last_reminded_at: "02/12/2026 13:00:00" }, { last_reminded_at: "01/12/2026 09:00:00" }];
  assert.equal(dueCount(rows, AT_1PM_IST + HOUR), 2);
});

test("waiting tones: amber from 3 days, red from 7", () => {
  assert.equal(waitingTone(2), "calm");
  assert.equal(waitingTone(3), "warning");
  assert.equal(waitingTone(7), "danger");
});

test("API datetimes display as day-month, never misread as month-day", () => {
  // Regression: new Date("02/12/2026 13:00:00") reads 12 February; anything after the 12th was "Invalid Date".
  assert.equal(formatBusinessDateTime("02/12/2026 13:00:00"), "02 Dec 2026, 13:00");
  assert.equal(formatBusinessDateTime("25/12/2026 09:05:00"), "25 Dec 2026, 09:05");
  assert.equal(formatBusinessDateTime("garbage"), "garbage");
});

test("automatic nudges fall 5 and 2 days before the month's last day", () => {
  assert.equal(autoNudgeNote("2026-12"), "Automatic nudges go out on 26 Dec and 29 Dec.");
  assert.equal(autoNudgeNote("2027-02"), "Automatic nudges go out on 23 Feb and 26 Feb.");
});
