import assert from "node:assert/strict";
import { test } from "node:test";

import { nonWorkingDay } from "../../src/utils/timelog/nonWorkingDay.ts";

test("a working weekday is not a day off", () => {
  assert.equal(nonWorkingDay("2026-12-16", {}), null);
});

test("weekends, full-day leave and holidays are days off", () => {
  assert.deepEqual(nonWorkingDay("2026-12-19", {}), { kind: "weekend" });
  assert.deepEqual(nonWorkingDay("2026-12-20", {}), { kind: "weekend" });
  assert.deepEqual(nonWorkingDay("2026-12-16", { onFullDayLeave: true }), { kind: "leave" });
  assert.deepEqual(nonWorkingDay("2026-12-25", { holidayName: "Christmas" }), { kind: "holiday", name: "Christmas" });
});

test("a holiday is reported ahead of leave or a weekend", () => {
  assert.equal(nonWorkingDay("2026-12-25", { holidayName: "Christmas", onFullDayLeave: true }).kind, "holiday");
  assert.equal(nonWorkingDay("2026-12-26", { holidayName: "Boxing Day" }).kind, "holiday");
});

test("half-day leave is still a working day", () => {
  assert.equal(nonWorkingDay("2026-12-16", { onFullDayLeave: false }), null);
});
