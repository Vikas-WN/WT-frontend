import test from "node:test";
import assert from "node:assert/strict";
import { afterPlan as plan, daysLeft, isPastDue, nextSprintName, openSprints, parseEstimate, reportFigures, sprintLengthFits, sprintPlan, startedSprints } from "@/utils/sprints";

const card = (number, estimate = null) => ({ number, estimate, sprint_id: null });
const section = (sprint_id, cards) => ({ sprint_id, cards, total: cards.length, points: cards.reduce((sum, one) => sum + (one.estimate ?? 0), 0), done: 0, late: 0 });
const afterPlan = (sections, move) => plan(sections, move, new Set());
const sprint = (id, state, name = `Sprint ${id}`) => ({ id, state, name, start_date: null, end_date: null });
const numbers = (one) => one.cards.map((each) => each.number);

test("planning shows at once: places, counts and points", () => {
  const before = [section(1, [card(1, 2), card(2)]), section(null, [card(3, 5), card(4)])];
  const [first, backlog] = afterPlan(before, { tickets: [3], sprint_id: 1, before: 2 });
  assert.deepEqual(numbers(first), [1, 3, 2]);
  assert.deepEqual([first.total, first.points, backlog.total, backlog.points], [3, 7, 1, 0]);
  assert.equal(first.cards[1].sprint_id, 1);
  assert.deepEqual(numbers(afterPlan(before, { tickets: [1], sprint_id: 1, after: 2 })[0]), [2, 1]);
  assert.deepEqual(numbers(afterPlan(before, { tickets: [1], sprint_id: null })[1]), [3, 4, 1]);
  assert.deepEqual(numbers(before[0]), [1, 2], "the old backlog is untouched");
});

test("overdue tickets are counted where they are, finished ones never", () => {
  const [OPEN, CLOSED] = [1, 2];
  const due = (number, due_date, status_id = OPEN) => ({ ...card(number), due_date, status_id });
  assert.equal(isPastDue(due(1, "28/12/2026"), "29/12/2026"), true);
  assert.equal(isPastDue(due(1, "29/12/2026"), "29/12/2026"), false, "due today is not late yet");
  assert.equal(isPastDue(due(1, null), "29/12/2026"), false);
  const before = [section(1, []), { ...section(null, [due(3, "01/01/2020"), due(4, "01/01/2020", CLOSED)]), late: 1 }];
  const late = (tickets) => plan(before, { tickets, sprint_id: 1 }, new Set([CLOSED])).map((one) => one.late);
  assert.deepEqual(late([3]), [1, 0]);
  assert.deepEqual(late([4]), [0, 1]);
});

test("running sprints come first; ended ones only count for reports", () => {
  const all = [sprint(1, "CLOSED"), sprint(2, "CLOSED"), sprint(3, "PLANNED"), sprint(4, "ACTIVE")];
  assert.deepEqual(openSprints(all).map((one) => one.id), [4, 3]);
  assert.deepEqual(startedSprints(all).map((one) => one.id), [4, 2, 1]);
});

test("the next sprint is named after the last one", () => {
  assert.equal(nextSprintName([], "Sprint"), "Sprint 1");
  assert.equal(nextSprintName([sprint(2, "ACTIVE", "Payments 4"), sprint(1, "CLOSED")], "Sprint"), "Payments 5");
  assert.equal(nextSprintName([sprint(1, "ACTIVE", "Launch")], "Sprint"), "Sprint 2");
});

test("a sprint starts today unless its own day is still to come", () => {
  const today = new Date(2026, 11, 29);
  assert.deepEqual(sprintPlan(sprint(1, "PLANNED"), today, 14), { start: "29/12/2026", end: "11/01/2027" });
  assert.deepEqual(sprintPlan({ start_date: "04/01/2027", end_date: "08/01/2027" }, today, 14), { start: "04/01/2027", end: "08/01/2027" });
  assert.equal(sprintPlan({ start_date: "01/12/2026", end_date: "10/12/2026" }, today, 14).end, "11/01/2027");
  assert.equal(daysLeft("11/01/2027", today), 13);
  assert.equal(daysLeft("28/12/2026", today), -1);
  assert.equal(daysLeft(null, today), null);
});

test("a sprint lasts 2 to 60 days, as the server decides it", () => {
  assert.equal(sprintLengthFits("01/01/2027", "01/01/2027", 60), false);
  assert.equal(sprintLengthFits("01/01/2027", "02/01/2027", 60), true);
  assert.equal(sprintLengthFits("01/01/2027", "01/03/2027", 60), true);
  assert.equal(sprintLengthFits("01/01/2027", "02/03/2027", 60), false);
  assert.equal(sprintLengthFits("05/01/2027", "01/01/2027", 60), false);
  assert.equal(sprintLengthFits("", "01/01/2027", 60), true);
});

test("estimates come in halves", () => {
  assert.equal(parseEstimate(" ", 999), null);
  assert.equal(parseEstimate("2,5", 999), 2.5);
  assert.equal(parseEstimate("0", 999), 0);
  for (const wrong of ["1.3", "-1", "1000", "many"]) assert.equal(parseEstimate(wrong, 999), undefined);
});

test("the figures over the reports", () => {
  const weeks = [9, 1, 2, 3, 4].map((finished) => ({ finished }));
  assert.deepEqual(reportFigures({ statuses: [{ tickets: 3 }, { tickets: 4 }], weeks }, 4), { open: 7, lately: 10 });
});
