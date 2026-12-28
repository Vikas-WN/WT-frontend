import assert from "node:assert/strict";
import { test } from "node:test";

import { comingUp, nextWorkingDays } from "../../src/utils/home/comingUp.ts";
import { projectHours } from "../../src/utils/home/projectHours.ts";
import { reconcileLayout } from "../../src/utils/home/widgetLayout.ts";

const names = (list) => list.map((one) => one.name ?? one.id ?? one.key);
const entry = (name, day, hours) => ({ name, day, hours });

test("project hours are added up inside the period only, most first", () => {
  const out = projectHours([entry("A", "2026-12-01", 2), entry("B", "2026-12-02", 6), entry("A", "2026-12-28", 1), entry("B", "2026-11-30", 50)], "2026-12-01", "2026-12-28", 5, "Other");
  assert.deepEqual(out, { total: 9, rows: [{ name: "B", hours: 6, share: 67 }, { name: "A", hours: 3, share: 33 }] });
});

test("small projects are joined so there are never more rows than asked for", () => {
  const out = projectHours(["A", "B", "C", "D"].map((name, i) => entry(name, "2026-12-01", 8 - i)), "2026-12-01", "2026-12-28", 3, "Other");
  assert.deepEqual(names(out.rows), ["A", "B", "Other"]);
  assert.equal(out.rows[2].hours, 11);
  assert.deepEqual(projectHours([], "2026-12-01", "2026-12-28", 3, "Other"), { rows: [], total: 0 });
});

const NOW = new Date(2026, 11, 28, 11, 0);
const at = (day, hour = 0) => new Date(2026, 11, day, hour);
const item = (key, start, end, allDay = false) => ({ key, kind: "event", title: key, detail: "", href: "/", start, end, allDay });

test("coming up drops what is over and what is too far away, and orders the rest", () => {
  const out = comingUp([item("later", at(30, 9), at(30, 10)), item("over", at(28, 9), at(28, 10)), item("far", at(28 + 14), at(28 + 14), true), item("room", at(28, 15), at(28, 16)), item("holiday", at(28), at(28), true)], NOW, 14);
  assert.deepEqual(names(out), ["holiday", "room", "later"]);
});

test("leave that has already started is listed under today, with its own dates kept", () => {
  const [leave] = comingUp([item("leave", at(24), at(29), true)], NOW, 14);
  assert.equal(leave.day.getDate(), 28);
  assert.equal(leave.start.getDate(), 24);
});

test("the next working days start with today and skip weekends", () => {
  assert.deepEqual(nextWorkingDays(new Date(2026, 11, 31, 18), 3).map((day) => day.getDate()), [31, 1, 4]);
  assert.deepEqual(nextWorkingDays(new Date(2027, 0, 2), 2).map((day) => day.getDate()), [2, 4], "a Saturday is still today");
});

const saved = (id, over) => ({ id, size: "normal", hidden: false, ...over });

test("a new card takes its default place, and the person's own choices stay", () => {
  const out = reconcileLayout(["new", "a", "b", "next"], [saved("b", { hidden: true }), saved("gone"), saved("a", { size: "wide" })], { new: "wide" });
  assert.deepEqual(names(out), ["new", "b", "next", "a"]);
  assert.deepEqual([out[0].size, out[1].hidden, out[3].size], ["wide", true, "wide"]);
  assert.deepEqual(names(reconcileLayout(["a", "b"], null)), ["a", "b"]);
});
