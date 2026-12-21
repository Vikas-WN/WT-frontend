import assert from "node:assert/strict";
import { test } from "node:test";

import { apiDateToInputValue } from "../../src/utils/apiDate.ts";
import { reviewWeek, normalizeTeamCalendarDates, daysOfMonth, mandatoryHolidays, monthTotal, teamCalendarCell, viewStart, viewDays, switchViewStart } from "../../src/utils/timelog/teamCalendar.ts";

const TODAY = "2026-11-20";
const holidays = mandatoryHolidays([
  { date: "2026-11-10", name: "Diwali", is_optional: false },
  { date: "2026-11-12", name: "Optional fest", is_optional: true },
]);
const cell = (day, extra = {}) => teamCalendarCell({ day, today: TODAY, absences: [], holidays, ...extra });

test("a month lists each of its days", () => {
  assert.equal(daysOfMonth(2026, 1).length, 28);
  assert.equal(daysOfMonth(2026, 10)[0], "2026-11-01");
});

test("weekends and mandatory holidays read as such; an optional holiday does not close the day", () => {
  assert.equal(cell("2026-11-07").kind, "weekend");
  assert.deepEqual(cell("2026-11-10"), { kind: "holiday", title: "Diwali" });
  assert.equal(cell("2026-11-12").kind, "missing");
});

test("approved leave shows as leave, a half day keeps the hours that were logged", () => {
  const absences = [
    { type: "LEAVE", from_date: "2026-11-03", to_date: "2026-11-04", is_half_day: false },
    { type: "LEAVE", from_date: "2026-11-05", to_date: "2026-11-05", is_half_day: true },
  ];
  assert.equal(cell("2026-11-03", { absences }).kind, "leave");
  assert.deepEqual(cell("2026-11-05", { absences, hours: 4 }), { kind: "half-leave", hours: 4 });
});

test("a holiday inside a leave range is not a leave day", () => {
  const absences = [{ type: "LEAVE", from_date: "2026-11-09", to_date: "2026-11-11", is_half_day: false, excluded_dates: ["2026-11-10"] }];
  assert.equal(cell("2026-11-09", { absences }).kind, "leave");
  assert.equal(cell("2026-11-10", { absences }).kind, "holiday");
});

test("hours win over a missing day; a working day with nothing logged is missing, or future", () => {
  assert.deepEqual(cell("2026-11-17", { hours: 8 }), { kind: "hours", hours: 8 });
  assert.equal(cell("2026-11-18").kind, "missing");
  assert.equal(cell("2026-11-24").kind, "future");
});

test("WFH keeps the missing-hours indicator until work is logged", () => {
  const absences = [{ type: "WFH", from_date: "2026-11-17", to_date: "2026-11-18", is_half_day: false }];
  assert.deepEqual(cell("2026-11-17", { absences, hours: 8 }), { kind: "hours", hours: 8, tag: "WFH" });
  assert.deepEqual(cell("2026-11-18", { absences }), { kind: "missing", tag: "WFH" });
});

test("month total adds the days and ignores other months", () => {
  assert.equal(monthTotal({ "2026-11-03": 8, "2026-11-04": 7.5, "2026-12-01": 8 }, daysOfMonth(2026, 10)), 15.5);
  assert.equal(monthTotal(undefined, daysOfMonth(2026, 10)), 0);
});

test("team calendar matches API dates to ISO cells and totals", () => {
  const data = normalizeTeamCalendarDates({
    hours: { user: { "07/12/2026": 8, "08/12/2026": 8, "09/12/2026": 8, "10/12/2026": 8, "2026-12-11": 8 } },
    absences: { user: [{ type: "LEAVE", from_date: "14/12/2026", to_date: "16/12/2026", is_half_day: false, excluded_dates: ["15/12/2026"] }] },
    holidays: [{ date: "15/12/2026", name: "Holiday", is_optional: false }],
  }, apiDateToInputValue);
  assert.equal(data.hours.user["2026-12-07"], 8);
  assert.equal(monthTotal(data.hours.user, daysOfMonth(2026, 11)), 40);
  assert.equal(data.absences.user[0].from_date, "2026-12-14");
  assert.deepEqual(data.absences.user[0].excluded_dates, ["2026-12-15"]);
  assert.equal(data.holidays[0].date, "2026-12-15");
});

test("review weeks include Sunday and cross year boundaries", () => {
  const sunday = new Date(2027, 0, 3);
  const days = reviewWeek(sunday);
  assert.equal(days.length, 7);
  assert.equal(days[0], "2026-12-28");
  assert.equal(days[6], "2027-01-03");
  assert.equal(reviewWeek(sunday, 1)[0], "2027-01-04");
  assert.equal(reviewWeek(sunday, -1)[0], "2026-12-21");
});

test("remote exceptions respect holidays, future dates and half-day leave", () => {
  const absences = [
    { type: "WFH_EXCEPTION", from_date: "2026-11-06", to_date: "2026-11-30", is_half_day: true },
    { type: "LEAVE", from_date: "2026-11-11", to_date: "2026-11-13", half_day_first: true, half_day_last: true },
  ];
  assert.equal(cell("2026-11-07", { absences }).kind, "weekend");
  assert.equal(cell("2026-11-10", { absences }).kind, "holiday");
  assert.equal(cell("2026-11-11", { absences }).kind, "half-leave");
  assert.equal(cell("2026-11-12", { absences }).kind, "leave");
  assert.deepEqual(cell("2026-11-13", { absences, hours: 4 }), { kind: "half-leave", hours: 4, tag: "WFH" });
  assert.equal(cell("2026-11-16", { absences }).kind, "missing");
  assert.equal(cell("2026-11-23", { absences }).kind, "wfh");
});

test("week and month views start, span and step as expected", () => {
  const thursday = new Date(2026, 11, 10, 12);
  assert.equal(viewStart("week", thursday), "2026-12-07");
  assert.equal(viewStart("week", thursday, -1), "2026-11-30");
  assert.equal(viewStart("month", thursday), "2026-12-01");
  assert.equal(viewStart("month", new Date(2026, 0, 31, 12), -1), "2025-12-01");
  assert.equal(viewDays("week", "2026-12-07").length, 7);
  assert.deepEqual([viewDays("month", "2026-02-01").length, viewDays("month", "2026-12-01").at(-1)], [28, "2026-12-31"]);
});

test("switching views keeps you near the same dates", () => {
  assert.equal(switchViewStart("month", "2026-11-30", "2026-12-21"), "2026-11-01");
  assert.equal(switchViewStart("week", "2026-12-01", "2026-12-21"), "2026-12-21");
  assert.equal(switchViewStart("week", "2026-10-01", "2026-12-21"), "2026-09-28");
});
