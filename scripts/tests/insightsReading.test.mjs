// Run: pnpm test:unit
// How Pulse insights are read out: levels, sample confidence, spread and calibration verdicts.
import test from "node:test";
import assert from "node:assert/strict";

import {
  bandBreakdown,
  change,
  cycleNumbers,
  levelShares,
  mixSentence,
  monthFinal,
  peopleToAct,
  gapSentence,
  gapVerdict,
  levelCounts,
  levelOf,
  plural,
  share,
  spreadVerdict,
} from "../../src/utils/pulse/insightsReading.ts";

test("an average belongs to the nearest level, like the backend's rating_display", () => {
  assert.equal(levelOf(3.0), 3);
  assert.equal(levelOf(3.49), 3);
  assert.equal(levelOf(3.5), 4);
  assert.equal(levelOf(0.4), 1);
  assert.equal(levelOf(5.6), 5);
  assert.equal(levelOf(null), null);
  assert.equal(levelOf(Number.NaN), null);
});

test("results are counted per level and missing results are left out", () => {
  assert.deepEqual(levelCounts([3, 3.2, 4.6, null, 1.1]), { 1: 1, 2: 0, 3: 2, 4: 0, 5: 1 });
});


test("spread is put in words", () => {
  assert.equal(spreadVerdict(0, null), "No results yet");
  assert.equal(spreadVerdict(1, 0), "Only one result");
  assert.equal(spreadVerdict(4, 0), "All results the same");
  assert.equal(spreadVerdict(9, 0.2), "Tightly grouped");
  assert.equal(spreadVerdict(9, 0.9), "Widely spread");
});

test("calibration verdicts, and managers with too few reviews are not judged", () => {
  assert.deepEqual(gapVerdict(0.1, 6), { tone: "in-line", label: "In line" });
  assert.deepEqual(gapVerdict(0.3, 6), { tone: "kinder", label: "Slightly kinder" });
  assert.deepEqual(gapVerdict(-0.6, 6), { tone: "stricter", label: "Stricter" });
  assert.deepEqual(gapVerdict(0.9, 6), { tone: "kinder", label: "Much kinder" });
  assert.equal(gapVerdict(1.2).tone, "kinder", "one review is enough for a verdict");
  assert.deepEqual(gapVerdict(null), { tone: "unjudged", label: "No ratings yet" });
});

test("the gap sentence speaks in levels, not just decimals", () => {
  assert.equal(gapSentence(0), "Managers rate in line with how people see themselves.");
  assert.equal(gapSentence(-0.55), "Managers rate about half a level lower than people rate themselves (−0.55).");
  assert.equal(gapSentence(0.8), "Managers rate close to a full level higher than people rate themselves (+0.80).");
  assert.equal(gapSentence(null), null);
});

test("counts and shares read naturally", () => {
  assert.equal(plural(1, "review"), "1 review");
  assert.equal(plural(3, "review"), "3 reviews");
  assert.equal(plural(2, "person", "people"), "2 people");
  assert.equal(share(1, 3), "33%");
  assert.equal(share(0, 0), "0%");
});

const person = (id, result, self, manager, eligible = false, department = "Dev") => ({
  user_id: id, name: `P${id}`, department, employee_average: self, manager_average: manager, six_month_result: result, promotion_eligible: eligible,
});

test("the cycle in numbers: promotion-ready, needs attention (below Meets) and the manager gap", () => {
  const employees = [person(1, 4.2, 4, 4.5, true), person(2, 2.6, 3.5, 2.4), person(3, 3.1, 3, 3), person(4, null, null, null)];
  const n = cycleNumbers({ employees, stats: { median: 3.1 }, employee_average: 3.5, manager_average: 3.3 });
  assert.equal(n.withResult, 3);
  assert.equal(n.promotionReady, 1);
  assert.equal(n.needsAttention, 1);
  assert.equal(Number(n.gap.toFixed(2)), -0.2);
});

test("changes against last cycle read in words", () => {
  assert.deepEqual(change(5, 3), { text: "+2 since last cycle", trend: "up" });
  assert.deepEqual(change(2, 3), { text: "−1 since last cycle", trend: "down" });
  assert.deepEqual(change(3.25, 3.1, 2), { text: "+0.15 since last cycle", trend: "up" });
  assert.deepEqual(change(3, 3), { text: "same as last cycle", trend: "flat" });
  assert.equal(change(3, null), null);
});

test("people to act on, each list in working order", () => {
  const employees = [person(1, 4.6, 4, 4.8, true), person(2, 4.1, 4, 4.2, true), person(3, 2.1, 3.9, 2.0), person(4, 2.8, 3, 2.9), person(5, 3.4, 4.5, 3.2)];
  const lists = peopleToAct(employees);
  assert.deepEqual(lists.promotionReady.map((e) => e.user_id), [1, 2]);
  assert.deepEqual(lists.needsAttention.map((e) => e.user_id), [3, 4], "lowest first");
  assert.deepEqual(lists.disagreements.map((e) => e.user_id), [3, 5], "a level or more apart, biggest first");
});

test("level shares for one stacked bar", () => {
  const shares = levelShares([3, 3.2, 4.4, null]);
  assert.deepEqual(shares.map((s) => s.count), [0, 0, 2, 1, 0]);
  assert.equal(Number(shares[2].share.toFixed(3)), 0.667);
});

test("bands: headcount at each level and how many are at Meets or higher", () => {
  const people = [
    { band: "B7H", six_month_result: 3 }, { band: "B7H", six_month_result: 4.6 }, { band: "B7H", six_month_result: 2 },
    { band: "B7H", six_month_result: null }, { band: null, six_month_result: 4 },
  ];
  const [b7h, none, empty] = bandBreakdown(people, ["B7H", "No band", "B8L"]);
  assert.deepEqual([b7h.people, b7h.withResult, b7h.meetsOrHigher], [4, 3, 2]);
  assert.deepEqual(b7h.levels.map((l) => l.count), [0, 1, 1, 0, 1]);
  assert.deepEqual([none.people, none.meetsOrHigher], [1, 1]);
  assert.deepEqual([empty.people, empty.withResult, empty.meetsOrHigher], [0, 0, 0]);
});

test("a month's final score is picked out of the cycle, and is null when that month isn't approved", () => {
  const finals = [{ month: "2026-11", score: 3 }, { month: "2026-12", score: 3.17 }];
  assert.deepEqual([monthFinal(finals, "2026-12"), monthFinal(finals, "2027-01"), monthFinal(undefined, "2026-12")], [3.17, null, null]);
});

test("the mix is read out level by level, skipping empty ones", () => {
  const people = [...Array(6).fill(3), ...Array(3).fill(4), 5].map((r) => ({ band: "B7L", six_month_result: r }));
  assert.equal(mixSentence(bandBreakdown(people, ["B7L"])[0]), "60% Meets · 30% Above · 10% Exceptional");
});

test("a department's people are grouped by band in the usual band order, best result first", async () => {
  const { bandsInDepartment, peopleInDepartment, NO_DEPARTMENT } = await import("../../src/utils/pulse/insightsReading.ts");
  const person = (id, name, band, result, department = "Eng") => ({ user_id: id, name, emp_id: null, department, band, employee_average: null, manager_average: null, six_month_result: result });
  const people = [person(1, "Asha", "B7H", 3), person(2, "Bo", "B7L", 4.5), person(3, "Cy", "B7H", 4), person(4, "Di", null, null), person(5, "Eve", "B7H", null), person(6, "Fay", "B7H", 3, null)];
  const eng = peopleInDepartment(people, "Eng");
  assert.equal(eng.length, 5);
  assert.deepEqual(peopleInDepartment(people, NO_DEPARTMENT).map((p) => p.name), ["Fay"]);
  const bands = bandsInDepartment(eng, ["B7L", "B7H"]);
  assert.deepEqual(bands.map((b) => b.band), ["B7L", "B7H", "No band"]);
  assert.deepEqual(bands[1].members.map((m) => m.name), ["Cy", "Asha", "Eve"]);
  assert.equal(bands[1].average, 3.5);
  assert.equal(bands[2].average, null);
});
