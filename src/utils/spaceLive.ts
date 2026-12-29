/** What a change from someone else means for a board that is already on the screen. Without React and without the network. */

import type { BoardView, Space, SpaceBoard, TicketCard, TicketFilter } from "@/types/space";
import { compareApiDates, formatApiDate } from "@/utils/apiDate";

type Setup = Pick<Space, "me" | "statuses" | "work_types" | "sprints">;

/** Yes, no, or null: only the server can tell. */
type Verdict = boolean | null;

function all(verdicts: readonly Verdict[]): Verdict {
  if (verdicts.includes(false)) return false;
  return verdicts.includes(null) ? null : true;
}

function ofPerson(card: TicketCard, { mine, unassigned, assignees }: TicketFilter, me: number): Verdict {
  if (!mine && !unassigned && assignees.length === 0) return true;
  const who = card.assignee?.user_id;
  return who === undefined ? unassigned : (mine && who === me) || assignees.includes(who);
}

function inEpic(card: TicketCard, epics: readonly number[], setup: Setup): Verdict {
  if (epics.length === 0) return true;
  if (!card.parent) return false;
  if (epics.includes(card.parent.number)) return true;
  // Part of a ticket, which may itself be in one of these epics.
  const level = setup.work_types.find((type) => type.id === card.parent?.work_type_id)?.level;
  return level === "EPIC" ? false : null;
}

function inSprint(card: TicketCard, { sprint, sprints }: TicketFilter, setup: Setup): Verdict {
  if (!sprint && sprints.length === 0) return true;
  const its = [card.sprint_id, card.parent?.sprint_id].filter((id) => id != null);
  const states = new Map(setup.sprints.map((one) => [one.id, one.state]));
  if (its.some((id) => sprints.includes(id))) return true;
  if (sprint === "active") return its.some((id) => states.get(id) === "ACTIVE");
  if (sprint === "none" && sprints.length === 0) return !its.some((id) => states.has(id) && states.get(id) !== "CLOSED");
  return false;
}

function isDue(card: TicketCard, due: TicketFilter["due"], done: boolean, today: Date): Verdict {
  if (!due) return true;
  if (!card.due_date || done) return false;
  const limit = new Date(today.getFullYear(), today.getMonth(), today.getDate() + (due === "week" ? 7 : -1));
  return compareApiDates(card.due_date, formatApiDate(limit)) <= 0;
}

/** Whether a ticket passes a filter, as the server decides it. */
export function fits(card: TicketCard, filter: TicketFilter, setup: Setup, today: Date): Verdict {
  const done = setup.statuses.find((status) => status.id === card.status_id)?.category === "DONE";
  const listed = (list: readonly unknown[], value: unknown) => list.length === 0 || list.includes(value);
  const q = filter.q.trim().toLowerCase();
  return all([
    !q || card.title.toLowerCase().includes(q) || null, // the words may be in the description
    ofPerson(card, filter, setup.me),
    listed(filter.types, card.work_type_id),
    listed(filter.statuses, card.status_id),
    listed(filter.priorities, card.priority),
    inEpic(card, filter.epics, setup),
    inSprint(card, filter, setup),
    isDue(card, filter.due, done, today),
  ]);
}

/** Whether a ticket is on this board under this filter. */
export function onBoard(card: TicketCard, board: SpaceBoard, filter: TicketFilter, setup: Setup, today: Date): Verdict {
  if (!board.columns.some((column) => column.statuses.includes(card.status_id))) return false;
  const picksTypes = board.filter.types.length > 0 || filter.types.length > 0;
  const isEpic = setup.work_types.find((type) => type.id === card.work_type_id)?.level === "EPIC";
  if (isEpic && !picksTypes) return false;
  return all([fits(card, board.filter, setup, today), fits(card, filter, setup, today)]);
}

const isBefore = (one: TicketCard, other: TicketCard) => (one.rank === other.rank ? one.number < other.number : one.rank < other.rank);

function counted(totals: Record<string, number>, status: number, by: 1 | -1) {
  return { ...totals, [status]: Math.max(0, (totals[String(status)] ?? 0) + by) };
}

export interface Merged {
  view: BoardView;
  /** Something could not be decided here: ask the server for the board again, soon. */
  again: boolean;
}

/** The board with these newer tickets in it. Cards that did not change stay the same objects, so they are not drawn again. */
export function merged(view: BoardView, cards: readonly TicketCard[], board: SpaceBoard, filter: TicketFilter, setup: Setup, today: Date): Merged {
  let { cards: shown, totals } = view;
  let again = false;
  for (const card of cards) {
    const old = shown.find((one) => one.number === card.number);
    if (old && old.version > card.version) continue; // my own change is ahead of this news
    const cut = (status: number) => (totals[String(status)] ?? 0) > shown.filter((one) => one.status_id === status).length;
    const verdict = onBoard(card, board, filter, setup, today);
    if (verdict === null) {
      again = true;
      continue;
    }
    // A long column is not sent whole: a card that isn't here may still have been counted.
    if (!old && Object.keys(totals).some((status) => cut(Number(status)))) again = true;
    if (old && cut(old.status_id)) again = true;
    if (!verdict && !old) continue;

    if (old) totals = counted(totals, old.status_id, -1);
    if (verdict) totals = counted(totals, card.status_id, 1);
    if (verdict && old && old.rank === card.rank) {
      shown = shown.map((one) => (one === old ? card : one));
      continue;
    }
    shown = shown.filter((one) => one !== old);
    if (!verdict) continue;
    const next = shown.findIndex((one) => isBefore(card, one));
    shown = next < 0 ? [...shown, card] : [...shown.slice(0, next), card, ...shown.slice(next)];
  }

  // Cards show the name of what they are part of, and may be here because of its sprint.
  const byNumber = new Map(cards.map((card) => [card.number, card]));
  const bySprint = [board.filter, filter].some((one) => one.sprint !== "" || one.sprints.length > 0);
  shown = shown.map((one) => {
    const parent = one.parent && byNumber.get(one.parent.number);
    if (!parent) return one;
    const { number, title, work_type_id, status_id, sprint_id } = parent;
    return { ...one, parent: { number, title, work_type_id, status_id, sprint_id } };
  });
  if (bySprint && cards.some((card) => card.subtasks > 0)) again = true;
  return { view: { ...view, cards: shown, totals }, again };
}

/** The last changes of a space, for boards that were on their way while a change came in. */
export class SpaceNews {
  /** The newest change that is known here. */
  known: number;
  private from: number;
  private items: { revision: number; cards: TicketCard[] }[] = [];

  constructor(revision: number) {
    this.known = revision;
    this.from = revision;
  }

  add(revision: number, cards: TicketCard[]) {
    if (revision <= this.known) return;
    this.items.push({ revision, cards });
    this.known = revision;
    while (this.items.length > 50) this.from = this.items.shift()?.revision ?? this.from;
  }

  /** Everything before this is only known to the server. */
  restart(revision: number) {
    this.items = [];
    this.known = Math.max(this.known, revision);
    this.from = this.known;
  }

  /** The changes after `revision`, the newest state of each ticket. Null: they are not all known any more. */
  after(revision: number): TicketCard[] | null {
    if (revision >= this.known) return [];
    if (revision < this.from) return null;
    const newest = new Map<number, TicketCard>();
    for (const item of this.items) {
      if (item.revision > revision) for (const card of item.cards) newest.set(card.number, card);
    }
    return [...newest.values()];
  }
}

export interface StreamEvent {
  event: string;
  data: string;
}

/** Cuts a stream of server-sent events into events. Hand it the text as it comes; it keeps what is not complete yet. */
export function eventReader(): (text: string) => StreamEvent[] {
  let rest = "";
  return (text) => {
    const parts = (rest + text).split("\n\n");
    rest = parts.pop() ?? "";
    return parts.flatMap((part) => {
      const lines = part.split("\n");
      const value = (name: string) => lines.filter((line) => line.startsWith(`${name}: `)).map((line) => line.slice(name.length + 2)).join("\n");
      const data = value("data");
      return data ? [{ event: value("event"), data }] : [];
    });
  };
}

/** How long to wait before connecting again: longer after every failure, and never everyone at the same moment. */
export function reconnectDelay(failures: number, random: number): number {
  return Math.round(Math.min(60_000, 1_000 * 2 ** Math.min(failures, 6)) * (0.5 + random));
}
