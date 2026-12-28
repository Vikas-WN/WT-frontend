import test from "node:test";
import assert from "node:assert/strict";
import { dashboardNavigation, filterVisibleNavigation } from "@/constants/dashboardNavigation";
import { dashboardNavIdFromPathname } from "@/constants/routes";
import { NOTIFICATION_GROUP_ORDER, notificationCategoryLabel, notificationGroupLabel, resolveNotificationHref } from "@/utils/notificationNavigation";
import { afterMove, afterMoveTotals, cardsIn, cleanSpaceKey, countFilters, EMPTY_TICKET_FILTER, isFiltered, isSpaceKey, lanesOf, mayMove, movePair, movesAsPlaces, placeAt, shifted, statusInColumn, toggled, totalIn } from "@/utils/spaces";
import { draftKey, dropDraft, keepDraft, readDraft } from "@/utils/ticketDrafts";
import { ticketWhen } from "@/utils/ticketTime";

const card = (number, status_id = 1, more = {}) => ({ number, status_id, title: `T${number}`, priority: "P3", assignee: null, parent: null, version: 1, ...more });
const numbers = (cards) => cards.map((one) => one.number);
const open = { restrict_moves: false, moves: [] };
const strict = { restrict_moves: true, moves: [[1, 2]] };

test("a drop lands before the next card, after the last one, or alone; the moving card doesn't count", () => {
  const cards = [card(1), card(2), card(3)];
  assert.deepEqual(placeAt(cards, 0, 9), { before: 1 });
  assert.deepEqual(placeAt(cards, 3, 9), { after: 3 });
  assert.deepEqual(placeAt(cards, 1, 2), { before: 3 });
  assert.deepEqual(placeAt(cards, Number.MAX_SAFE_INTEGER, 3), { after: 2 });
  assert.deepEqual(placeAt([], 0, 9), {});
  assert.deepEqual(placeAt([card(9)], 1, 9), {});
});

test("the board shows a move at once, as the server will order it", () => {
  const cards = [card(1), card(2), card(3)];
  assert.deepEqual(numbers(afterMove(cards, { number: 3, status_id: 1, before: 1 })), [3, 1, 2]);
  assert.deepEqual(numbers(afterMove(cards, { number: 1, status_id: 1, after: 3 })), [2, 3, 1]);
  const moved = afterMove(cards, { number: 1, status_id: 2 });
  assert.equal(moved.find((one) => one.number === 1).status_id, 2);
  assert.deepEqual(numbers(afterMove(cards, { number: 7, status_id: 2 })), [1, 2, 3]);
  assert.equal(cards[0].status_id, 1, "the old board is untouched");
});

test("totals follow a move, also in a column whose cards were not all sent", () => {
  assert.deepEqual(afterMoveTotals({ 1: 150, 2: 3 }, 1, 2), { 1: 149, 2: 4 });
  assert.deepEqual(afterMoveTotals({ 1: 1 }, 1, 2), { 1: 0, 2: 1 });
  assert.equal(totalIn({ statuses: [1, 2, 5] }, { 1: 149, 2: 4 }), 153);
});

test("restricted moves: a column takes a card only by an allowed step", () => {
  assert.equal(mayMove(open, 1, 3), true);
  assert.equal(mayMove(strict, 1, 2), true);
  assert.equal(mayMove(strict, 2, 1), false);
  assert.equal(mayMove(strict, 2, 2), true);
  assert.equal(statusInColumn(strict, { statuses: [3, 2] }, 1), 2);
  assert.equal(statusInColumn(strict, { statuses: [3] }, 1), null);
  assert.equal(statusInColumn(open, { statuses: [3, 1] }, 1), 1, "a card keeps its status inside its own column");
  assert.equal(statusInColumn(open, { statuses: [] }, 1), null);
});

test("lanes: by person, priority and epic, with the rest last", () => {
  const words = { unassigned: "Nobody", noEpic: "No epic", priorities: { P1: "P1", P2: "P2", P3: "P3", P4: "P4" } };
  const cards = [card(1), card(2, 1, { assignee: { user_id: 5, name: "Zed" } }), card(3, 2, { assignee: { user_id: 6, name: "Ann" }, priority: "P1", parent: { number: 40, title: "Epic" } })];
  assert.deepEqual(lanesOf(cards, "ASSIGNEE", words).map((lane) => lane.label), ["Ann", "Zed", "Nobody"]);
  assert.deepEqual(lanesOf(cards, "PRIORITY", words).map((lane) => lane.id), ["P1", "P3"]);
  assert.deepEqual(lanesOf(cards, "EPIC", words).map((lane) => lane.label), ["Epic", "No epic"]);
  assert.equal(lanesOf([], "NONE", words).length, 1);
  assert.deepEqual(numbers(cardsIn({ statuses: [2] }, cards)), [3]);
});

test("filters are counted by field, and the search text counts as filtered", () => {
  assert.equal(countFilters(EMPTY_TICKET_FILTER), 0);
  assert.equal(countFilters({ ...EMPTY_TICKET_FILTER, mine: true, assignees: [1, 2], due: "week" }), 2);
  assert.equal(isFiltered({ ...EMPTY_TICKET_FILTER, q: "  " }), false);
  assert.equal(isFiltered({ ...EMPTY_TICKET_FILTER, q: "login" }), true);
  assert.deepEqual(toggled(toggled([1], 2), 1), [2]);
});

test("allowed moves are sent as places, without statuses that are gone", () => {
  const rows = [{ key: "7" }, { key: "new-0" }];
  assert.deepEqual(movesAsPlaces(rows, new Set([movePair("7", "new-0"), movePair("9", "7")])), [[0, 1]]);
  assert.deepEqual(shifted(["a", "b"], 0, 1), ["b", "a"]);
  assert.deepEqual(shifted(["a", "b"], 0, -1), ["a", "b"]);
});

test("a key is 2 to 10 capitals and digits", () => {
  assert.equal(cleanSpaceKey("web-trak 1.0 and more"), "WEBTRAK10A");
  assert.deepEqual(["AB", "A1", "A", "1A", "ABCDEFGHIJK"].map(isSpaceKey), [true, true, false, false, false]);
});

test("times come in UTC and are shown in India's", () => {
  assert.match(ticketWhen("27/12/2026 20:00:00"), /28.*2026, 01:30$/);
  assert.equal(ticketWhen(null), "");
});

test("Spaces is in the menu only when the server says so, and stays lit inside a space", () => {
  const ids = (showSpaces) => filterVisibleNavigation(dashboardNavigation, ["ROLE_EMPLOYEE"], { hasHrAccess: false, showSpaces }).flatMap((item) => (item.kind === "group" ? item.children.map((child) => child.id) : [item.id]));
  assert.ok(ids(true).includes("spaces"));
  assert.ok(!ids(false).includes("spaces"));
  assert.equal(dashboardNavIdFromPathname("/dashboard/spaces/WEB"), "spaces");
});

test("unsaved text waits for its own person and ticket; saved or emptied text is no draft", () => {
  const mine = draftKey(1, "WEB", 7, "new");
  keepDraft(mine, "half a sentence");
  assert.equal(readDraft(mine), "half a sentence");
  assert.equal(readDraft(draftKey(2, "WEB", 7, "new")), undefined);
  assert.equal(readDraft(draftKey(1, "WEB", 8, "new")), undefined);
  keepDraft(mine, " ");
  assert.equal(readDraft(mine), undefined);
  keepDraft(mine, "as saved", "as saved");
  assert.equal(readDraft(mine), undefined);
  keepDraft(mine, "again");
  dropDraft(mine);
  assert.equal(readDraft(mine), undefined);
});

test("a ticket's notification has a name, a group of its own, and opens the ticket", () => {
  for (const type of ["TICKET_ASSIGNED", "TICKET_MENTION", "TICKET_UPDATED"]) {
    const row = { type, action_url: "/dashboard/spaces/WEB?ticket=7" };
    assert.equal(notificationCategoryLabel(row), "Ticket");
    assert.ok(NOTIFICATION_GROUP_ORDER.includes(notificationGroupLabel("Ticket")));
    assert.equal(resolveNotificationHref(row), "/dashboard/spaces/WEB?ticket=7");
  }
});
