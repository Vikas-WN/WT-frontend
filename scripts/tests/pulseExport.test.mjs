// Run: pnpm test:unit
// Branded Pulse exports: file names and spreadsheet-safe cells.
import test from "node:test";
import assert from "node:assert/strict";

// Only the pure helpers are imported; the writers need a browser.
const { safeReportFileName, neutraliseCell } = await import("../../src/utils/pulse/pulseExportText.ts");

test("file names are safe and readable", () => {
  assert.equal(safeReportFileName("Pulse · Nov 2026 – Apr 2027 results"), "pulse-nov-2026-apr-2027-results");
  assert.equal(safeReportFileName("///"), "pulse-report");
});

test("cells that a spreadsheet would run as formulas stay text", () => {
  assert.equal(neutraliseCell("=HYPERLINK(\"x\")"), "'=HYPERLINK(\"x\")");
  assert.equal(neutraliseCell("+91 98"), "'+91 98");
  assert.equal(neutraliseCell("-5"), "'-5");
  assert.equal(neutraliseCell("Asha Rao"), "Asha Rao");
});
