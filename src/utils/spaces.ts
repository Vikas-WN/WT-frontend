/** The rules of a board, without React: which card is where, and what a drop means. The server checks everything again. */

import type { BoardColumn, BoardLanes, CardMove, CardPlace, Space, SpaceBoard, SpacePerson, TicketCard, TicketFilter, TicketInput, TicketPriority } from "@/types/space";

export const EMPTY_TICKET_FILTER: TicketFilter = { q: "", mine: false, unassigned: false, assignees: [], types: [], statuses: [], priorities: [], epics: [], due: "", sprint: "", sprints: [] };

export const ticketName = (spaceKey: string, number: number) => `${spaceKey}-${number}`;

/** How many fields of the filter are set, the search text aside. */
export function countFilters(filter: TicketFilter): number {
  const people = filter.mine || filter.unassigned || filter.assignees.length > 0;
  return [people, filter.types.length, filter.statuses.length, filter.priorities.length, filter.epics.length, filter.due, filter.sprint || filter.sprints.length].filter(Boolean).length;
}

export const isFiltered = (filter: TicketFilter) => filter.q.trim() !== "" || countFilters(filter) > 0;

/** The list with the value added, or taken out when it was in. */
export function toggled<T>(list: readonly T[], value: T): T[] {
  return list.includes(value) ? list.filter((one) => one !== value) : [...list, value];
}

type Moves = Pick<Space, "restrict_moves" | "moves">;

export function mayMove({ restrict_moves, moves }: Moves, from: number, to: number): boolean {
  return from === to || !restrict_moves || moves.some(([one, two]) => one === from && two === to);
}

/** The status a card gets in this column: its own when the column holds it, else the first it may go to. Null: not allowed here. */
export function statusInColumn(space: Moves, column: Pick<BoardColumn, "statuses">, from: number): number | null {
  if (column.statuses.includes(from)) return from;
  return column.statuses.find((status) => mayMove(space, from, status)) ?? null;
}

export function cardsIn(column: Pick<BoardColumn, "statuses">, cards: readonly TicketCard[]): TicketCard[] {
  return cards.filter((card) => column.statuses.includes(card.status_id));
}

/** Tickets in the column, also those that were not sent. */
export function totalIn(column: Pick<BoardColumn, "statuses">, totals: Record<string, number>): number {
  return column.statuses.reduce((sum, status) => sum + (totals[String(status)] ?? 0), 0);
}

/** Where a card lands when it is dropped at `index` among these cards; the moving card itself does not count. */
export function placeAt(cards: readonly TicketCard[], index: number, moving: number): CardPlace {
  const next = cards.slice(index).find((card) => card.number !== moving);
  if (next) return { before: next.number };
  const last = cards.slice(0, index).findLast((card) => card.number !== moving);
  return last ? { after: last.number } : {};
}

/** The board as it will be once the server has said yes. */
export function afterMove(cards: readonly TicketCard[], move: CardMove): TicketCard[] {
  const card = cards.find((one) => one.number === move.number);
  if (!card) return [...cards];
  const moved = { ...card, status_id: move.status_id };
  const others = cards.filter((one) => one.number !== move.number);
  const beside = others.findIndex((one) => one.number === (move.before ?? move.after));
  if (beside < 0) return cards.map((one) => (one.number === move.number ? moved : one));
  const at = move.before === undefined ? beside + 1 : beside;
  return [...others.slice(0, at), moved, ...others.slice(at)];
}

/** Totals after a card went from one status to another. */
export function afterMoveTotals(totals: Record<string, number>, from: number, to: number): Record<string, number> {
  if (from === to) return totals;
  return { ...totals, [from]: Math.max(0, (totals[String(from)] ?? 0) - 1), [to]: (totals[String(to)] ?? 0) + 1 };
}

export interface Lane {
  id: string;
  label: string;
  person?: SpacePerson;
  cards: TicketCard[];
}

interface LaneWords {
  unassigned: string;
  noEpic: string;
  priorities: Record<TicketPriority, string>;
}

/** The rows of a board. Cards that belong nowhere come last. */
export function lanesOf(cards: readonly TicketCard[], by: BoardLanes, words: LaneWords): Lane[] {
  if (by === "NONE") return [{ id: "all", label: "", cards: [...cards] }];
  const lanes = new Map<string, Lane>();
  const add = (id: string, label: string, card: TicketCard, person?: SpacePerson) => {
    const lane = lanes.get(id) ?? { id, label, person, cards: [] };
    lane.cards.push(card);
    lanes.set(id, lane);
  };
  for (const card of cards) {
    if (by === "PRIORITY") add(card.priority, words.priorities[card.priority], card);
    else if (by === "ASSIGNEE") add(String(card.assignee?.user_id ?? ""), card.assignee?.name ?? words.unassigned, card, card.assignee ?? undefined);
    else add(String(card.parent?.number ?? ""), card.parent?.title ?? words.noEpic, card);
  }
  const place = (lane: Lane) => (by === "PRIORITY" ? lane.id : lane.label.toLowerCase());
  return [...lanes.values()].sort((a, b) => Number(!a.id) - Number(!b.id) || place(a).localeCompare(place(b)));
}

/** A list with the item one place up (-1) or down (1). */
export function shifted<T>(list: readonly T[], index: number, by: -1 | 1): T[] {
  const to = index + by;
  if (to < 0 || to >= list.length) return [...list];
  const next = [...list];
  [next[index], next[to]] = [next[to], next[index]];
  return next;
}

/** Status pairs as places in a list, as the server takes them. A pair with a status that is gone falls out. */
export function movesAsPlaces(rows: readonly { key: string }[], allowed: ReadonlySet<string>): [number, number][] {
  const places: [number, number][] = [];
  rows.forEach((from, one) => rows.forEach((to, two) => {
    if (one !== two && allowed.has(movePair(from.key, to.key))) places.push([one, two]);
  }));
  return places;
}

export const movePair = (from: string, to: string) => `${from}>${to}`;

/** A key as it may be typed: capitals and digits, up to 10. */
export const cleanSpaceKey = (text: string) => text.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 10);
export const isSpaceKey = (text: string) => /^[A-Z][A-Z0-9]{1,9}$/.test(text);

/** The type a new ticket gets unless another one is chosen. */
export function usualType(space: Pick<Space, "work_types">) {
  const types = space.work_types.filter((type) => type.level === "STANDARD");
  return types.find((type) => type.icon === "task") ?? types[0];
}

/** A ticket with nothing but a title. Null: this space has no type for it. */
export function quickTicket(space: Pick<Space, "work_types">, title: string, { status, sprint }: { status?: number; sprint?: number | null }): TicketInput | null {
  const type = usualType(space);
  if (!type) return null;
  return { title, description: "", work_type_id: type.id, status_id: status, priority: "P3", assignee_id: null, parent: null, due_date: null, sprint_id: sprint ?? null };
}

/** The sprint a ticket must be in to show up on this board: the running one, when the board shows only that. */
export function sprintOfBoard(space: Pick<Space, "sprints"> & Partial<Pick<Space, "as_client">>, board: Pick<SpaceBoard, "filter"> | undefined): number | null {
  const { sprint, sprints } = board?.filter ?? EMPTY_TICKET_FILTER;
  // Only the team puts a ticket into a sprint.
  if (space.as_client) return null;
  const open = space.sprints.filter((one) => one.state !== "CLOSED");
  if (sprints?.length) return open.find((one) => sprints.includes(one.id))?.id ?? null;
  return sprint === "active" ? open.find((one) => one.state === "ACTIVE")?.id ?? null : null;
}
