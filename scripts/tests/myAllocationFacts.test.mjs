import assert from "node:assert/strict";
import { test } from "node:test";

import { myAllocationFacts } from "../../src/utils/myAllocations.ts";

const on = (startDate, endDate) => ({ capacity: "team_member", myAllocation: { allocatedPercent: "100%", billingStatus: "BILLED", startDate, endDate } });

test("a project that hasn't begun is not part of today's figures", () => {
  const facts = myAllocationFacts([on("01/01/2020", "31/12/2098"), on("01/01/2099", "31/12/2099")], false);
  assert.deepEqual(facts.map((fact) => fact.value), ["1", "100%", "1", "0"]);
});
