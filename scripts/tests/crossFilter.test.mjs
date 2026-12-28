import assert from "node:assert/strict";
import { test } from "node:test";

import { averageOf, changePercent, matching, rank, shade, toggleFilters } from "../../src/utils/analytics/crossFilter.ts";

const fact = (project, week, hours) => ({ dims: { project, week }, hours });
const FACTS = [fact("A", "w1", 6), fact("B", "w1", 2), fact("A", "w2", 4)];
const hours = (one) => one.hours;

test("every filter counts, except the chart's own", () => {
  const filters = { project: "A", week: "w1" };
  assert.deepEqual(matching(FACTS, filters).map(hours), [6]);
  assert.deepEqual(matching(FACTS, filters, ["project"]).map(hours), [6, 2]);
  assert.deepEqual(matching(FACTS, {}).length, 3);
});

test("picking the same thing again lets go of it, and only of it", () => {
  const one = toggleFilters({}, { project: "A" });
  const two = toggleFilters(one, { week: "w1" });
  assert.deepEqual(two, { project: "A", week: "w1" });
  assert.deepEqual(toggleFilters(two, { project: "A" }), { week: "w1" });
  assert.deepEqual(toggleFilters(two, { project: "B" }), { project: "B", week: "w1" });
  assert.deepEqual(toggleFilters(one, { project: "A", week: "w1" }), two, "half picked is not picked");
});

test("a ranking adds up, largest first", () => {
  assert.deepEqual(rank(FACTS, "project", hours), [{ value: "A", total: 10, share: 83 }, { value: "B", total: 2, share: 17 }]);
  assert.deepEqual(rank([], "project", hours), []);
});

test("averages leave out what isn't known, and a change needs something to compare with", () => {
  assert.equal(averageOf([1, null, 3], (value) => value), 2);
  assert.equal(averageOf([null], (value) => value), null);
  assert.deepEqual([changePercent(12, 10), changePercent(5, 10), changePercent(5, 0)], [20, -50, null]);
});

test("anything above zero gets a shade", () => {
  assert.deepEqual([0, 0.1, 4, 5, 8, 12].map((value) => shade(value, 8)), [0, 1, 2, 3, 4, 4]);
  assert.equal(shade(3, 0), 0);
});
