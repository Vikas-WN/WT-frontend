import assert from "node:assert/strict";
import { test } from "node:test";

import { filterTimeOptions, formatTime12, parseTimeInput, shiftEndWithStart, timeOptions } from "../../src/utils/timelog/timeInput.ts";

test("typed times are read like a calendar app reads them", () => {
  const cases = {
    "9": "09:00", "930": "09:30", "9:30": "09:30", "9.30": "09:30", "0930": "09:30", " 9:30 am ": "09:30",
    "21:30": "21:30", "2130": "21:30", "9:30pm": "21:30", "9p": "21:00", "12am": "00:00", "12pm": "12:00",
    "12:15a": "00:15", "0": "00:00", "23:59": "23:59",
  };
  for (const [typed, expected] of Object.entries(cases)) assert.equal(parseTimeInput(typed), expected, typed);
});

test("things that are not times are refused", () => {
  for (const typed of ["", "abc", "24", "25:00", "9:60", "13pm", "0am", "9:3", "12345"]) {
    assert.equal(parseTimeInput(typed), null, typed);
  }
});

test("labels are 12-hour", () => {
  assert.equal(formatTime12("00:00"), "12:00am");
  assert.equal(formatTime12("09:45"), "9:45am");
  assert.equal(formatTime12("12:00"), "12:00pm");
  assert.equal(formatTime12("23:45"), "11:45pm");
});

test("From lists every quarter hour; To lists only later times with their duration", () => {
  assert.equal(timeOptions().length, 96);
  const to = timeOptions({ after: "09:45" });
  assert.deepEqual(to[0], { value: "10:00", label: "10:00am", hint: "15m" });
  assert.deepEqual(to.find((o) => o.value === "11:15"), { value: "11:15", label: "11:15am", hint: "1h 30m" });
  assert.ok(to.every((o) => o.value > "09:45"));
});

test("an off-grid current time stays on the list", () => {
  assert.ok(timeOptions({ current: "09:50" }).some((o) => o.value === "09:50"));
});

test("typing narrows the list and offers an exact typed time first", () => {
  const all = timeOptions();
  assert.deepEqual(filterTimeOptions(all, "93").map((o) => o.value), ["09:30", "21:30"]);
  assert.equal(filterTimeOptions(all, "9:50")[0].value, "09:50");
  assert.equal(filterTimeOptions(all, "2:30p")[0].value, "14:30");
  assert.ok(filterTimeOptions(all, "9").some((o) => o.value === "21:00"));
  assert.deepEqual(filterTimeOptions(all, ""), all);
});

test("moving the start keeps the entry's length", () => {
  assert.equal(shiftEndWithStart("09:00", "10:00", "09:30"), "10:30");
  assert.equal(shiftEndWithStart("22:45", "23:45", "09:30"), "10:30");
  assert.equal(shiftEndWithStart("09:00", "12:00", "22:00"), "12:00"); // would pass midnight: end stays
  assert.equal(shiftEndWithStart("", "10:00", "09:30"), "10:00"); // no valid old range: end stays
});
