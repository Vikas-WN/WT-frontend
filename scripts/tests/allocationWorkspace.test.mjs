import { allocationFormFromRow } from "@/utils/allocationFormFromRow";
import assert from "node:assert/strict";
import test from "node:test";
import { checkAllocationForm, usedPercentInDates } from "../../src/utils/allocationFormCheck.ts";
import { canSeeTeamFigures } from "../../src/utils/myAllocations.ts";
import { capacityByPerson, groupByPerson } from "../../src/utils/peopleCapacity.ts";
import { countProjectFigures, matchesProjectFigure, sortProjects } from "../../src/utils/projectList.ts";

const project = (state, daysLeft) => ({ state, timeline: { daysLeft } });

test("a project figure counts exactly the rows it filters to", () => {
  const cards = [project("active", 10), project("active", 30), project("active", 31), project("active", null), project("ended", -3), project("inactive", 5), project("upcoming", 90)];
  assert.deepEqual(countProjectFigures(cards), { active: 4, endingSoon: 2, upcoming: 1, inactive: 2 });
  assert.equal(matchesProjectFigure(project("inactive", 5), "endingSoon"), false);
});

test("projects sort by real end date, and those without one stay last", () => {
  const cards = [{ name: "None", client: "", end: "" }, { name: "Later", client: "", end: "01/02/2027" }, { name: "Sooner", client: "", end: "31/01/2027" }];
  const names = (direction) => sortProjects(cards, { key: "end", direction }).map((card) => card.name);
  assert.deepEqual(names("asc"), ["Sooner", "Later", "None"]);
  assert.deepEqual(names("desc"), ["Later", "Sooner", "None"]);
});

test("capacity counts running project work, not the talent pool or work still to come", () => {
  const item = (percent, tone, bench = false, email = "A@example.com") => ({ name: "A", email, percent, bench, timeline: { tone } });
  const used = capacityByPerson([item(50, "normal"), item(25, "soon", false, "a@example.com"), item(100, "normal", true), item(50, "upcoming"), item(50, "quiet")]);
  assert.equal(used.get("a@example.com"), 75);
});

test("allocations group per person in the order they first appear", () => {
  const groups = groupByPerson([{ name: "B", email: "b@example.com" }, { name: "A", email: "a@example.com" }, { name: "B", email: "B@example.com" }]);
  assert.deepEqual(groups.map((group) => group.items.length), [2, 1]);
});

test("a team member does not see teammates' shares and dates; the manager and HR do", () => {
  assert.equal(canSeeTeamFigures("team_member", false, false), false);
  assert.equal(canSeeTeamFigures("project_manager", false, false), true);
  assert.equal(canSeeTeamFigures("both", false, false), true);
  assert.equal(canSeeTeamFigures("team_member", true, false), true);
  assert.equal(canSeeTeamFigures("both", true, true), false);
});

const form = { employee_email: "a@example.com", project_code: "PRJ-1", allocated_percent: "50", allocation_type: "DEPLOYABLE", billing_status: "BILLED", start_date: "2027-01-01", end_date: "2027-03-01", locked_in_date: "" };
const context = { role: "Engineer", roleError: null, percentOptions: [] };
const errorOf = (change, extra = {}) => {
  const result = checkAllocationForm({ ...form, ...change }, { ...context, ...extra });
  return result.ok ? null : result.error;
};

test("the allocate form names the first thing that is wrong", () => {
  assert.match(errorOf({ employee_email: "" }), /select an employee/);
  assert.match(errorOf({ project_code: " " }), /select a project/);
  assert.match(errorOf({ allocated_percent: "120" }), /valid allocation %/);
  assert.match(errorOf({ end_date: "2026-12-01" }), /after the start date/);
  assert.match(errorOf({}, { employee: { status: "ACTIVE", doj: "15/01/2027" } }), /date of joining/);
});

test("your own old share is not counted twice when you edit", () => {
  assert.equal(usedPercentInDates([], "01/01/2027", "01/03/2027", "50"), 0);
});

test("editing never changes the billing status by itself", () => {
  const billingOf = (billing_status) => allocationFormFromRow({ billing_status, allocation_type: "DEPLOYABLE" }).billing_status;
  assert.equal(billingOf("Talent Pool"), "TALENT_POOL");
  assert.equal(billingOf("talent-pool"), "TALENT_POOL");
  assert.equal(billingOf("Investment"), "INVESTMENT");
  assert.equal(billingOf("Non billable"), "");
  assert.match(errorOf({ billing_status: billingOf(null) }), /select status/);
});
