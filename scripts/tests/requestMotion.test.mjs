import test from "node:test";
import assert from "node:assert/strict";

import { buildDayStrip, isoOf, weekOf } from "../../src/utils/requests/dayStrip.ts";
import { arrivedIds } from "../../src/utils/requests/requestArrival.ts";
import { flightFrame } from "../../src/utils/requests/flightPath.ts";

const day = (d, m = 12, y = 2026) => new Date(y, m - 1, d);
const taken = (strip) => strip.days.map((item) => item.taken);

test("weekends and holidays are shown but not taken", () => {
  // Thursday 24 to Monday 28 December, with Christmas off.
  const strip = buildDayStrip(day(24), day(28), { holidays: new Set(["2026-12-25"]) });
  assert.deepEqual(taken(strip), [1, 0, 0, 0, 1]);
  assert.equal(strip.total, 2);
  assert.equal(strip.lastTaken, 4);
});

test("half days take half, and a single half day is not counted twice", () => {
  assert.deepEqual(taken(buildDayStrip(day(21), day(23), { halfFirst: true, halfLast: true })), [0.5, 1, 0.5]);
  assert.equal(buildDayStrip(day(21), day(21), { halfFirst: true, halfLast: true }).total, 0.5);
});

test("comp-off usage counts every calendar day", () => {
  assert.equal(buildDayStrip(day(25), day(28), { everyDay: true }).total, 4);
});

test("a long leave shows the first days and says how many more", () => {
  const strip = buildDayStrip(day(1), day(31), { max: 10 });
  assert.equal(strip.days.length, 10);
  assert.equal(strip.hidden, 21);
  assert.equal(strip.total, 23);
});

test("missing or reversed dates have no strip; only a weekend has nothing taken", () => {
  assert.equal(buildDayStrip(null, day(2)), null);
  assert.equal(buildDayStrip(day(3), day(2)), null);
  assert.equal(buildDayStrip(day(19), day(20)).lastTaken, -1);
});

test("the week runs Monday to Sunday, across a year end", () => {
  assert.deepEqual(weekOf(day(3, 1, 2027)).map(isoOf).filter((_, i) => i % 6 === 0), ["2026-12-28", "2027-01-03"]);
});

test("only the request just sent arrives, not older rows a wider filter brings in", () => {
  assert.deepEqual(arrivedIds(null, ["9"]), []);
  assert.deepEqual(arrivedIds({ known: ["7", "5"] }, ["9", "7", "5", "3"]), ["9"]);
  assert.deepEqual(arrivedIds({ known: ["7", "5"], updatedId: "5" }, ["7", "5"]), ["5"]);
  assert.deepEqual(arrivedIds({ known: [] }, ["3", "9", "7"]), ["9"], "with nothing to compare, only the newest");
});

test("the flight starts at the button, ends on the list and never jumps", () => {
  const from = { x: 700, y: 800 };
  const to = { x: 300, y: 400 };
  const first = flightFrame(from, to, 0);
  assert.equal(first.x, 700);
  assert.ok(Math.abs(first.y - 800) < 0.001);
  assert.equal(first.opacity, 0);
  const last = flightFrame(from, to, 1);
  assert.ok(Math.abs(last.x - 300) < 0.001 && Math.abs(last.y - 400) < 0.001 && last.opacity === 0);
  let before = first;
  for (let t = 0.01; t <= 1; t += 0.01) {
    const now = flightFrame(from, to, t);
    assert.ok(Math.hypot(now.x - before.x, now.y - before.y) < 40, `smooth at ${t.toFixed(2)}`);
    before = now;
  }
});
