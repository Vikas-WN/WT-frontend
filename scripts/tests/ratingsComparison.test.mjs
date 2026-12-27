// Run: pnpm test:unit
// HR's employee-vs-manager comparison on the Pulse approval workspace.
import test from "node:test";
import assert from "node:assert/strict";
import { buildComparison, comparisonSummary, safeHttpUrl } from "../../src/utils/ratingsComparison.ts";

const base = {
  kpis: [
    { id: 1, kpi_name: "Code quality", parameter: "Technical Excellence", weightage: 10 },
    { id: 2, kpi_name: "Reviews", parameter: "Technical Excellence", weightage: 5 },
    { id: 3, kpi_name: "On-time delivery", parameter: "Delivery", weightage: 20 },
    { id: 4, kpi_name: "Misc", parameter: null, weightage: 1 },
  ],
  values: [
    { id: 7, name: "Owns outcomes", evaluation_criteria: "Extreme Ownership" },
    { id: 8, name: "Follows through", evaluation_criteria: "Extreme Ownership" },
    { id: 9, name: "Speaks up", evaluation_criteria: "Radical Honesty" },
  ],
  employeeKpi: new Map([[1, { rating: 4, comment: "PRs" }], [3, { rating: 3, comment: "On time" }]]),
  employeeValue: new Map([[7, { rating: 5, comment: "Owned it" }], [8, { rating: 5, comment: "Owned it" }]]),
  managerKpi: { 1: 3, 2: 4, 3: 3 },
  managerKpiWhy: { 1: "Some rework" },
  managerValue: { 7: 4, 8: 4, 9: 3 },
  managerValueWhy: { 7: "Mostly" },
};

test("KPIs are grouped by parameter with summed weight; values become one line per theme", () => {
  const sections = buildComparison(base);
  assert.deepEqual(sections.map((s) => [s.kind, s.title, s.weight]), [
    ["kpi", "Technical Excellence", 15],
    ["kpi", "Delivery", 20],
    ["kpi", "Other", 1],
    ["value", "Webknot values", null],
  ]);
  const values = sections.at(-1);
  assert.deepEqual(values.rows.map((r) => [r.label, r.covers, r.employee, r.manager]), [
    ["Extreme Ownership", ["Owns outcomes", "Follows through"], 5, 4],
    ["Radical Honesty", ["Speaks up"], null, 3],
  ]);
});

test("gaps, differences and averages", () => {
  const [tech] = buildComparison(base);
  assert.deepEqual(tech.rows.map((r) => [r.employee, r.manager, r.gap]), [[4, 3, -1], [null, 4, null]]);
  assert.equal(tech.differences, 1);
  assert.equal(tech.employeeAverage, 4);
  assert.equal(tech.managerAverage, 3.5);
  assert.equal(tech.rows[0].managerWhy, "Some rework");
  const summary = comparisonSummary(buildComparison(base));
  assert.equal(summary.differences, 2); // Code quality, Extreme Ownership
  assert.equal(summary.rows, 6);
});

test("an empty submission has no sections", () => {
  assert.deepEqual(buildComparison({ ...base, kpis: [], values: [] }), []);
});

test("only http(s) proofs become links", () => {
  assert.equal(safeHttpUrl(" https://cred.example/abc "), "https://cred.example/abc");
  assert.equal(safeHttpUrl("javascript:alert(1)"), null);
  assert.equal(safeHttpUrl("Certificate ID 1234"), null);
  assert.equal(safeHttpUrl("http://"), null);
});
