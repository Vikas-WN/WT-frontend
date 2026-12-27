// Run: pnpm test:unit
import test from "node:test";
import assert from "node:assert/strict";

import { pastOpenMonths } from "../../src/utils/pulse/pastWindows.ts";

const row = (id, cycle_key, scope, is_open = true) => ({ id, cycle_key, scope, is_open });

test("only earlier months with an open shared window are listed, oldest first", () => {
  const rows = [row(1, "2026-11", "GLOBAL"), row(2, "2026-11", "EMPLOYEE"), row(3, "2026-12", "GLOBAL"), row(4, "2026-09", "MANAGER"), row(5, "2026-10", "GLOBAL", false), row(6, "2026-08", "PERSON")];
  assert.deepEqual(pastOpenMonths(rows, "2026-12"), [{ month: "2026-09", close: [4] }, { month: "2026-11", close: [1] }]);
});

test("without Everyone each open audience is closed", () => {
  assert.deepEqual(pastOpenMonths([row(1, "2026-11", "EMPLOYEE"), row(2, "2026-11", "MANAGER")], "2026-12"), [{ month: "2026-11", close: [1, 2] }]);
});
