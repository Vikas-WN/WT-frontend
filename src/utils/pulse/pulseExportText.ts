/** Pure text helpers for the branded Pulse exports (unit-testable: no browser or app imports). */

export function safeReportFileName(value: string): string {
  return value.replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "").toLowerCase().slice(0, 80) || "pulse-report";
}

/** Spreadsheet apps run cells that start with these as formulas; prefix them so exported text stays text. */
export function neutraliseCell(value: string): string {
  return /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
}
