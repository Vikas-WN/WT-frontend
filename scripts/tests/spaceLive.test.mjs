import test from "node:test";
import assert from "node:assert/strict";
import { eventReader, fits, merged, onBoard, reconnectDelay, SpaceNews } from "@/utils/spaceLive";
import { EMPTY_TICKET_FILTER, sprintOfBoard } from "@/utils/spaces";

const TODAY = new Date(2026, 11, 29);
const setup = {
  me: 7,
  statuses: [{ id: 1, category: "TODO" }, { id: 2, category: "DOING" }, { id: 3, category: "DONE" }, { id: 4, category: "TODO" }],
  work_types: [{ id: 1, level: "EPIC" }, { id: 2, level: "STANDARD" }, { id: 3, level: "SUBTASK" }],
  sprints: [{ id: 10, state: "ACTIVE" }, { id: 11, state: "PLANNED" }, { id: 12, state: "CLOSED" }],
};
const none = EMPTY_TICKET_FILTER;
const board = { id: 1, filter: none, columns: [{ id: 1, statuses: [1] }, { id: 2, statuses: [2] }, { id: 3, statuses: [3] }] };
const card = (number, more = {}) => ({ number, title: `Ticket ${number}`, status_id: 1, work_type_id: 2, sprint_id: null, version: 1, priority: "P3", assignee: null, parent: null, due_date: null, subtasks: 0, rank: `${number}`.padStart(3, "0"), ...more });
const view = (cards, totals = { 1: cards.length }) => ({ revision: 1, cards, totals });
const numbers = (result) => result.view.cards.map((one) => one.number);
const put = (shown, news, { filter = none, on = board } = {}) => merged(shown, news, on, filter, setup, TODAY);

test("a filter decides here what it can, and leaves the rest to the server", () => {
  const says = (one, filter) => fits(one, { ...none, ...filter }, setup, TODAY);
  assert.equal(says(card(1), {}), true);
  assert.equal(says(card(1), { mine: true }), false);
  assert.equal(says(card(1, { assignee: { user_id: 7 } }), { mine: true }), true);
  assert.equal(says(card(1), { unassigned: true }), true);
  assert.equal(says(card(1), { q: "ticket 1" }), true);
  assert.equal(says(card(1), { q: "elsewhere" }), null, "the words may be in the description");
  assert.equal(says(card(1), { q: "elsewhere", priorities: ["P1"] }), false, "one no is enough");
  assert.equal(says(card(1, { due_date: "28/12/2026" }), { due: "overdue" }), true);
  assert.equal(says(card(1, { due_date: "29/12/2026" }), { due: "overdue" }), false);
  assert.equal(says(card(1, { due_date: "28/12/2026", status_id: 3 }), { due: "overdue" }), false, "finished is not overdue");
  assert.equal(says(card(1, { due_date: "05/01/2027" }), { due: "week" }), true);
});

test("a subtask is in the sprint of its ticket", () => {
  const says = (one, filter) => fits(one, { ...none, ...filter }, setup, TODAY);
  const part = card(2, { work_type_id: 3, parent: { number: 1, work_type_id: 2, sprint_id: 10 } });
  assert.equal(says(part, { sprint: "active" }), true);
  assert.equal(says(card(2, { sprint_id: 11 }), { sprint: "active" }), false);
  assert.equal(says(card(2, { sprint_id: 12 }), { sprint: "none" }), true, "an ended sprint doesn't count");
  assert.equal(says(card(2, { sprint_id: 11 }), { sprints: [11] }), true);
});

test("a board shows its own statuses, and epics only when it asks for them", () => {
  assert.equal(onBoard(card(1, { status_id: 4 }), board, none, setup, TODAY), false);
  assert.equal(onBoard(card(1, { work_type_id: 1 }), board, none, setup, TODAY), false);
  assert.equal(onBoard(card(1, { work_type_id: 1 }), board, { ...none, types: [1] }, setup, TODAY), true);
});

test("a colleague's move arrives in order, and the other cards stay the same objects", () => {
  const [one, two, three] = [card(1), card(2), card(3)];
  const next = put(view([one, two, three]), [card(3, { version: 2, rank: "0005" })]);
  assert.deepEqual(numbers(next), [3, 1, 2]);
  assert.equal(next.view.cards[1], one);
  assert.equal(next.again, false);
  const moved = put(view([one, two]), [card(2, { version: 2, status_id: 2 })]);
  assert.deepEqual(moved.view.totals, { 1: 1, 2: 1 });
});

test("old news never undoes my own change", () => {
  const mine = card(1, { version: 5, status_id: 2 });
  assert.equal(put(view([mine], { 2: 1 }), [card(1, { version: 4 })]).view.cards[0], mine);
});

test("a ticket that no longer fits leaves, a new one comes in", () => {
  const filter = { ...none, priorities: ["P3"] };
  assert.deepEqual(numbers(put(view([card(1), card(2)]), [card(1, { version: 2, priority: "P1" }), card(4)], { filter })), [2, 4]);
});

test("where this side can't be sure, the server is asked again", () => {
  assert.equal(put(view([card(1)]), [card(2)], { filter: { ...none, q: "x" } }).again, true);
  assert.equal(put(view([card(1)], { 1: 150 }), [card(2)]).again, true, "the column was not sent whole");
});

test("news fills the gap of a board that was on its way, or says that it can't", () => {
  const news = new SpaceNews(5);
  news.add(6, [card(1, { version: 2 })]);
  news.add(7, [card(1, { version: 3 }), card(2)]);
  news.add(7, [card(9)]);
  assert.deepEqual(news.after(7), []);
  assert.deepEqual(news.after(5).map((one) => [one.number, one.version]), [[1, 3], [2, 1]]);
  assert.equal(news.after(4), null);
  news.restart(20);
  assert.equal(news.after(7), null);
  for (let revision = 21; revision <= 80; revision += 1) news.add(revision, [card(revision)]);
  assert.equal(news.after(21), null, "only the last changes are kept");
  assert.equal(news.after(79).length, 1);
});

test("events are read however the stream was cut", () => {
  const read = eventReader();
  assert.deepEqual(read("event: tick"), []);
  assert.deepEqual(read("ets\ndata: {\"a\":1}\n"), []);
  assert.deepEqual(read("\n: still here\n\nevent: x\ndata: 2\n\n"), [{ event: "tickets", data: "{\"a\":1}" }, { event: "x", data: "2" }]);
});

test("reconnecting waits longer each time, up to a minute and a half, and not all at once", () => {
  assert.equal(reconnectDelay(0, 0.5), 1000);
  assert.equal(reconnectDelay(3, 0.5), 8000);
  assert.ok(reconnectDelay(50, 0.999) < 90_000);
  assert.notEqual(reconnectDelay(2, 0.1), reconnectDelay(2, 0.9));
});

test("a ticket added on a sprint board joins the sprint that board shows", () => {
  assert.equal(sprintOfBoard(setup, { filter: { ...none, sprint: "active" } }), 10);
  assert.equal(sprintOfBoard(setup, { filter: { ...none, sprints: [11] } }), 11);
  assert.equal(sprintOfBoard(setup, { filter: { ...none, sprints: [12] } }), null, "it has ended");
  assert.equal(sprintOfBoard(setup, { filter: none }), null);
});
