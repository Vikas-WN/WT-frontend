import assert from "node:assert/strict";
import { test } from "node:test";

import { flattenNextBand, kpiNameKey, nextBandMatches, nextBandNewExpectations } from "../../src/utils/nextBandMatch.ts";

const groups = [
  {
    designation: "Dev III",
    kpis: [
      { kpi_name: "Individual Task Success", weightage: 40 },
      { kpi_name: "Mentoring", weightage: 20 },
    ],
  },
];

test("names match regardless of case, spacing and the (p) suffix", () => {
  assert.equal(kpiNameKey("Individual Task Success (p)"), kpiNameKey("individual  task success"));
  assert.notEqual(kpiNameKey("Mentoring"), kpiNameKey("Mentoring Plus"));
});

test("a KPI finds its next-band version, and an unrelated one finds nothing", () => {
  const entries = flattenNextBand(groups);
  assert.deepEqual(nextBandMatches(entries, "Individual Task Success (p)").map((e) => e.kpi.weightage), [40]);
  assert.deepEqual(nextBandMatches(entries, "Understanding SDLC Processes (p)"), []);
  assert.deepEqual(nextBandMatches(entries, "  "), []);
});

test("next-band KPIs with no counterpart are the new expectations", () => {
  const entries = flattenNextBand(groups);
  const fresh = nextBandNewExpectations(entries, ["Individual Task Success (p)", "Understanding SDLC Processes (p)"]);
  assert.deepEqual(fresh.map((e) => e.kpi.kpi_name), ["Mentoring"]);
});
