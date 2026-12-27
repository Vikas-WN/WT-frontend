import assert from "node:assert/strict";
import { test } from "node:test";

import { allocationTimeline, bySoonestEnd, dayOf, matchesSummary, summarizeAllocations } from "../../src/utils/allocationTimeline.ts";

const today = new Date(2026, 11, 27);
const at = (start, end) => allocationTimeline(start, end, today);

test("a timeline says how long is left, and warns as the end comes near", () => {
  assert.deepEqual(at("01/12/2026", "31/12/2026"), { percent: 87, label: "4 days left", tone: "urgent", daysLeft: 4 });
  assert.equal(at("01/12/2026", "28/12/2026").label, "1 day left");
  assert.equal(at("01/12/2026", "27/12/2026").label, "Ends today");
  assert.equal(at("01/12/2026", "20/01/2027").tone, "soon");
  assert.deepEqual([at("01/01/2026", "30/06/2027").tone, at("01/01/2026", "30/06/2027").label], ["calm", "6 months left"]);
});

test("ended, not started, open-ended and unknown dates", () => {
  assert.deepEqual(at("01/01/2026", "26/12/2026"), { percent: 100, label: "Ended", tone: "quiet", daysLeft: null });
  assert.equal(at("11/01/2027", "11/03/2027").label, "Starts in 15 days");
  assert.deepEqual(at("01/01/2026", ""), { percent: null, label: "No end date", tone: "calm", daysLeft: null });
  assert.equal(at("—", "—").label, "No end date");
  assert.equal(at("", "31/01/2027").percent, 100);
});

test("both date formats are read", () => {
  assert.equal(dayOf("2026-12-27"), dayOf("27/12/2026"));
});

const row = (email, start, end, bench = false) => ({ email, name: email, bench, end, timeline: at(start, end) });
const rows = [
  row("a@x", "01/01/2026", "31/12/2026"),
  row("A@x", "01/01/2026", "10/01/2027"),
  row("b@x", "01/01/2026", ""),
  row("b@x", "01/01/2026", "", true),
  row("c@x", "01/02/2027", "10/02/2027"),
  row("d@x", "01/01/2026", "01/12/2026"),
];

test("each person is counted once, and free time is not a project", () => {
  assert.deepEqual(summarizeAllocations(rows), { onProjects: 2, endingSoon: 1, inPool: 1 });
  assert.equal(rows.filter((r) => matchesSummary(r, "endingSoon")).length, 2);
});

test("soonest end first, open-ended last", () => {
  assert.deepEqual(bySoonestEnd(rows).map((r) => r.end), ["01/12/2026", "31/12/2026", "10/01/2027", "10/02/2027", "", ""]);
});
