// Run: pnpm test:unit
// HR's "waiting for your approval" queue across months on Pulse → Submissions.
import test from "node:test";
import assert from "node:assert/strict";
import { approvalBlock, awaitingApprovalByMonth } from "../../src/utils/pulseApprovalQueue.ts";

const row = (month, review_status, email = "someone@example.com") => ({ month, review_status, employee: { email } });

test("counts only manager-submitted reviews, per month, newest month first", () => {
  const rows = [
    row("2026-10", "MANAGER_SUBMITTED"),
    row("2026-11", "MANAGER_SUBMITTED"),
    row("2026-11", "MANAGER_SUBMITTED"),
    row("2026-11", "APPROVED"),
    row("2026-12", "SUBMITTED"),
  ];
  assert.deepEqual(awaitingApprovalByMonth(rows), [
    { month: "2026-11", count: 2 },
    { month: "2026-10", count: 1 },
  ]);
});

test("leaves out your own review, whatever the case of the email", () => {
  const rows = [row("2026-11", "MANAGER_SUBMITTED", "HR@Example.com"), row("2026-11", "MANAGER_SUBMITTED")];
  assert.deepEqual(awaitingApprovalByMonth(rows, "hr@example.com"), [{ month: "2026-11", count: 1 }]);
});

test("nothing waiting gives an empty queue", () => {
  assert.deepEqual(awaitingApprovalByMonth([]), []);
});

test("you may not approve your own review, nor one you reviewed as its manager", () => {
  const mine = { month: "2026-11", review_status: "MANAGER_SUBMITTED", employee: { email: "Hema@webknot.in" } };
  const reviewedByMe = { month: "2026-11", review_status: "MANAGER_SUBMITTED", employee: { email: "asha@webknot.in" }, manager_review: { reviewed_by: "hema@webknot.in " } };
  const other = { month: "2026-11", review_status: "MANAGER_SUBMITTED", employee: { email: "ben@webknot.in" }, manager_review: { reviewed_by: "ravi@webknot.in" } };
  assert.equal(approvalBlock(mine, "hema@webknot.in"), "own");
  assert.equal(approvalBlock(reviewedByMe, "hema@webknot.in"), "reviewed-as-manager");
  assert.equal(approvalBlock(other, "hema@webknot.in"), null);
  assert.equal(approvalBlock(other, null), null);
  assert.deepEqual(awaitingApprovalByMonth([mine, reviewedByMe, other], "hema@webknot.in"), [{ month: "2026-11", count: 1 }]);
});
