import assert from "node:assert/strict";
import { test } from "node:test";
import { withIsoDateKeys } from "../../src/utils/timelog/weekDates.ts";

test("hours keyed by dd/mm/yyyy are found under yyyy-mm-dd", () => {
  assert.deepEqual(withIsoDateKeys({ "21/12/2026": 8, "2026-12-22": 4 }), { "2026-12-21": 8, "2026-12-22": 4 });
});

test("no days stay no days", () => {
  assert.equal(withIsoDateKeys(undefined), undefined);
  assert.deepEqual(withIsoDateKeys({}), {});
});
