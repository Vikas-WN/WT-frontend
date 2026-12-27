// Run: pnpm test:unit
import test from "node:test";
import assert from "node:assert/strict";

import { toastDuration } from "../../src/utils/toastRepeats.ts";

test("longer messages stay longer, but never forever", () => {
  const short = toastDuration("success", "Saved", 1);
  assert.ok(toastDuration("success", "x".repeat(120), 1) > short);
  assert.equal(toastDuration("success", "x".repeat(2000), 1), 10_000);
});

test("errors stay longer than successes", () => {
  assert.ok(toastDuration("error", "Failed", 1) > toastDuration("success", "Saved", 1));
});

test("every repeat gives a new duration, so the countdown restarts", () => {
  assert.notEqual(toastDuration("success", "Saved", 1), toastDuration("success", "Saved", 2));
});
