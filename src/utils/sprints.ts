/** The rules of sprints, without React. The server checks everything again. */

import { REPORT_LATELY_WEEKS } from "@/constants/spaces";
import type { PlanMove, PlanSection, Space, SpaceReport, Sprint, TicketCard } from "@/types/space";
import { compareApiDates, formatApiDate, formatApiDateDisplay, parseApiDate, todayApiDate } from "@/utils/apiDate";

const points = (cards: readonly TicketCard[]) => cards.reduce((sum, card) => sum + (card.estimate ?? 0), 0);

/** Overdue: the day it was due is over. Whether it is finished, its status says. */
export const isPastDue = (card: Pick<TicketCard, "due_date">, today = todayApiDate()) => Boolean(card.due_date) && compareApiDates(card.due_date ?? "", today) < 0;

/** The backlog as it will be once the server has said yes. */
export function afterPlan(sections: readonly PlanSection[], move: PlanMove, finished: ReadonlySet<number>): PlanSection[] {
  const late = (cards: readonly TicketCard[]) => cards.filter((card) => !finished.has(card.status_id) && isPastDue(card)).length;
  const moving = move.tickets.flatMap((number) => sections.flatMap((section) => section.cards.filter((card) => card.number === number)));
  return sections.map((section) => {
    const leaving = section.cards.filter((card) => move.tickets.includes(card.number));
    const staying = section.cards.filter((card) => !move.tickets.includes(card.number));
    const here = section.sprint_id === move.sprint_id;
    const arriving = here ? moving.map((card) => ({ ...card, sprint_id: move.sprint_id })) : [];
    const beside = staying.findIndex((card) => card.number === (move.before ?? move.after));
    const at = beside < 0 ? staying.length : beside + (move.before === undefined ? 1 : 0);
    return {
      ...section,
      cards: here ? [...staying.slice(0, at), ...arriving, ...staying.slice(at)] : staying,
      total: section.total - leaving.length + arriving.length,
      points: section.points - points(leaving) + points(arriving),
      late: section.late - late(leaving) + late(arriving),
    };
  });
}

/** Sprints that can still take tickets: what runs first, then what is planned. */
export function openSprints(sprints: readonly Sprint[]): Sprint[] {
  const open = sprints.filter((sprint) => sprint.state !== "CLOSED");
  return [...open.filter((sprint) => sprint.state === "ACTIVE"), ...open.filter((sprint) => sprint.state === "PLANNED")];
}

export const activeSprints = (space: Pick<Space, "sprints">) => space.sprints.filter((sprint) => sprint.state === "ACTIVE");

/** Whole days until the sprint's last day. Negative: it should have ended. */
export function daysLeft(end: string | null, today: Date): number | null {
  const last = end ? parseApiDate(end) : null;
  if (!last) return null;
  const day = (date: Date) => Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
  return Math.round((day(last) - day(today)) / 86_400_000);
}

export function sprintDates(sprint: Pick<Sprint, "start_date" | "end_date">): string {
  return [sprint.start_date, sprint.end_date].filter(Boolean).map(formatApiDateDisplay).join(" – ");
}

/** "Sprint 5" after "Sprint 4", also when that was called "Payments 4". */
export function nextSprintName(sprints: readonly Sprint[], word: string): string {
  const newest = sprints.reduce<Sprint | null>((last, sprint) => (last && last.id > sprint.id ? last : sprint), null);
  const parts = newest?.name.match(/^(.*?)(\d{1,5})$/);
  return parts ? `${parts[1]}${Number(parts[2]) + 1}` : `${word} ${sprints.length + 1}`;
}

/** The dates a sprint starts with when none were chosen: from today, for this many days. */
export function sprintPlan(sprint: Pick<Sprint, "start_date" | "end_date">, today: Date, days: number): { start: string; end: string } {
  const now = formatApiDate(today);
  const start = sprint.start_date && compareApiDates(sprint.start_date, now) >= 0 ? sprint.start_date : now;
  const first = parseApiDate(start) ?? today;
  const last = formatApiDate(new Date(first.getFullYear(), first.getMonth(), first.getDate() + days - 1));
  return { start, end: sprint.end_date && compareApiDates(sprint.end_date, start) > 0 ? sprint.end_date : last };
}

/** What was typed as an estimate: a number in steps of a half, null for none, undefined for something else. */
export function parseEstimate(text: string, most: number): number | null | undefined {
  const typed = text.trim().replace(",", ".");
  if (!typed) return null;
  const value = Number(typed);
  return Number.isFinite(value) && value >= 0 && value <= most && value * 2 === Math.round(value * 2) ? value : undefined;
}

/** Whether a sprint may last from one day to the other: 2 days to `most`. With a day missing there is nothing to say yet. */
export function sprintLengthFits(from: string, to: string, most: number): boolean {
  const first = from ? parseApiDate(from) : null;
  const left = first && to ? daysLeft(to, first) : null;
  return left === null || (left >= 1 && left < most);
}

/** Sprints with something to report: the running ones, then the newest that ended. */
export function startedSprints(sprints: readonly Sprint[]): Sprint[] {
  return [...sprints.filter((sprint) => sprint.state === "ACTIVE"), ...sprints.filter((sprint) => sprint.state === "CLOSED").sort((a, b) => b.id - a.id)];
}

/** The two figures over the reports: open now, and finished in the last weeks. */
export function reportFigures({ statuses, weeks }: Pick<SpaceReport, "statuses" | "weeks">, lately = REPORT_LATELY_WEEKS) {
  return {
    open: statuses.reduce((sum, one) => sum + one.tickets, 0),
    lately: weeks.slice(-lately).reduce((sum, one) => sum + one.finished, 0),
  };
}
