/** The words and symbols a team-time calendar cell shows. */
import { TEAM_CALENDAR_KINDS } from "@/constants/teamTimeCalendar";
import { formatSummaryHours } from "@/utils/timelog/monthWeeks";
import type { TeamCalendarCell } from "@/utils/timelog/teamCalendar";

export const KIND_STYLE = Object.fromEntries(TEAM_CALENDAR_KINDS.map((k) => [k.kind, k])) as Record<
  TeamCalendarCell["kind"],
  (typeof TEAM_CALENDAR_KINDS)[number]
>;

/** The month grid has 28–31 narrow columns, so it says "L" where the week says "Leave". */
const COMPACT_SYMBOL: Partial<Record<TeamCalendarCell["kind"], string>> = { leave: "L", "half-leave": "½L", holiday: "H", missing: "0" };

export function cellText(cell: TeamCalendarCell, compact: boolean): string {
  const symbol = (compact && COMPACT_SYMBOL[cell.kind]) || KIND_STYLE[cell.kind].symbol;
  if (cell.kind === "hours") return formatSummaryHours(cell.hours) + (compact ? "" : "h");
  if (cell.kind === "half-leave" && cell.hours) return `${symbol} ${formatSummaryHours(cell.hours)}${compact ? "" : "h"}`;
  return symbol;
}

export function cellTitle(cell: TeamCalendarCell, person: string, day: string): string {
  const base = `${person} · ${day}`;
  if (cell.tag === "WFH" && !cell.hours) return base + " · WFH · No submitted or approved hours";
  if (cell.kind === "holiday") return `${base} · ${cell.title}`;
  const label = KIND_STYLE[cell.kind].label;
  return cell.hours ? `${base} · ${label} · ${cell.hours}h${cell.tag ? ` (${cell.tag})` : ""}` : `${base} · ${label}`;
}

export function cellPendingText(hours: number | undefined, pending: number, compact: boolean): string {
  // The month grid has 28–31 narrow columns, so it drops the words; the cell's title still spells them out.
  if (compact) return (hours ? formatSummaryHours(hours) + "+" : "") + formatSummaryHours(pending);
  return (hours ? hours + "h + " : "") + pending + "h waiting";
}
