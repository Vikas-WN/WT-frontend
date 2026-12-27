// Run: pnpm test:unit
import test from "node:test";
import assert from "node:assert/strict";

import { buildGlance } from "../../src/utils/pulse/adminGlance.ts";

test("the header counts approvals from every month and the month's stages", () => {
  const glance = buildGlance({
    month: "2026-12",
    awaitingApproval: [{ month: "2026-11" }, { month: "2026-12" }, { month: "2026-12" }],
    followUp: { expected: 10, approved: 4, counts: { NOT_STARTED: 1, DRAFT: 2, SENT_BACK: 1, WITH_MANAGER: 2, WITH_HR: 2 } },
  });
  assert.deepEqual(
    [glance.awaiting, glance.awaitingEarlierMonths, glance.withManagers, glance.yetToSubmit, glance.sentBack, glance.approvedShare],
    [3, 1, 2, 4, 1, 0.4]
  );
});

test("an empty month divides by nothing safely", () => {
  const glance = buildGlance({ month: "2026-12", awaitingApproval: [], followUp: { expected: 0, approved: 0, counts: {} } });
  assert.deepEqual([glance.awaiting, glance.yetToSubmit, glance.approvedShare], [0, 0, 0]);
});
