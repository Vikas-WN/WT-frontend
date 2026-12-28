import test from "node:test";
import assert from "node:assert/strict";
import { arrangeTeamRequests } from "@/utils/teamLeaveRow";

const row = (id, status) => ({ user_request_id: id, request_type: "LEAVE", status, manager_status: status });
const rows = [row("1", "APPROVED"), row("2", "PENDING"), row("3", "REJECTED"), row("4", "PENDING")];
const ids = (options) => arrangeTeamRequests(rows, { status: "ALL", waitingFirst: true, isMarked: () => false, ...options }).map((r) => r.user_request_id);

test("requests that wait for an answer come first, each group in its own order", () => {
  assert.deepEqual(ids(), ["2", "4", "1", "3"]);
});
test("a column the person sorts by wins", () => {
  assert.deepEqual(ids({ waitingFirst: false }), ["1", "2", "3", "4"]);
});
test("a request decided a moment ago keeps its place", () => {
  assert.deepEqual(ids({ isMarked: (id) => id === "3" }), ["2", "3", "4", "1"]);
  assert.deepEqual(ids({ status: "PENDING", isMarked: (id) => id === "1" }), ["1", "2", "4"]);
});
test("the status filter keeps only that status", () => {
  assert.deepEqual(ids({ status: "APPROVED" }), ["1"]);
});
