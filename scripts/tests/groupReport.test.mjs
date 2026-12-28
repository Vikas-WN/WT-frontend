import assert from "node:assert/strict";
import { test } from "node:test";

import { benchBandId, experienceBands, experienceYears, financialYearOf, niceMax, sumBy } from "../../src/utils/reports/groupReport.ts";

test("groups ignore capitals and come largest first", () => {
  const rows = [{ d: "DEVELOPER", n: 1 }, { d: "Design", n: 5 }, { d: "Developer", n: 2 }];
  assert.deepEqual(sumBy(rows, (r) => r.d, (r) => r.n), [{ name: "Design", value: 5 }, { name: "DEVELOPER", value: 3 }]);
});

test("reads years and months, and says when nothing is recorded", () => {
  assert.equal(experienceYears("2Y 6M"), 2.5);
  assert.equal(experienceYears("6M"), 0.5);
  assert.equal(experienceYears("0Y"), 0);
  assert.equal(experienceYears("—"), null);
  assert.equal(experienceYears(""), null);
});

test("unknown experience is not counted as under a year", () => {
  const bands = experienceBands(["—", "0Y 2M", "12Y"]);
  assert.equal(bands.find((b) => b.name === "Under 1 year").value, 1);
  assert.equal(bands.find((b) => b.name === "8 years or more").value, 1);
  assert.equal(bands.find((b) => b.name === "Not recorded").value, 1);
});

test("an unknown bench start has no band", () => {
  assert.equal(benchBandId(null), null);
  assert.equal(benchBandId(0), "14");
  assert.equal(benchBandId(30), "30");
  assert.equal(benchBandId(400), "more");
});

test("a scale ends on a round number that holds the largest value", () => {
  assert.equal(niceMax(0), 1);
  assert.equal(niceMax(3.2), 4);
  assert.equal(niceMax(41), 50);
  assert.equal(niceMax(610), 800);
});

test("the financial year starts in April", () => {
  assert.equal(financialYearOf(new Date(2026, 2, 31)), 2025);
  assert.equal(financialYearOf(new Date(2026, 3, 1)), 2026);
});
