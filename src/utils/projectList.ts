// This file has no runtime imports so the unit tests can load it directly.
import type { ProjectCard } from "@/utils/projectCards";

export type ProjectFigure = "active" | "endingSoon" | "upcoming" | "inactive";
export type ProjectSortKey = "name" | "client" | "end";
export interface ProjectSort {
  key: ProjectSortKey;
  direction: "asc" | "desc";
}

const ENDING_SOON_DAYS = 30;

/** Each figure above the list is also its filter, so the number and the rows follow the same rule. */
export function matchesProjectFigure(card: Pick<ProjectCard, "state" | "timeline">, figure: ProjectFigure): boolean {
  if (figure === "endingSoon") return card.state === "active" && card.timeline.daysLeft !== null && card.timeline.daysLeft <= ENDING_SOON_DAYS;
  if (figure === "inactive") return card.state === "ended" || card.state === "inactive";
  return card.state === figure;
}

export function countProjectFigures(cards: readonly Pick<ProjectCard, "state" | "timeline">[]): Record<ProjectFigure, number> {
  const count = (figure: ProjectFigure) => cards.filter((card) => matchesProjectFigure(card, figure)).length;
  return { active: count("active"), endingSoon: count("endingSoon"), upcoming: count("upcoming"), inactive: count("inactive") };
}

function endKey(value: string): string {
  const parts = /^(\d{1,2})\/(\d{1,2})\/(\d{4})/.exec(value);
  return parts ? `${parts[3]}${parts[2].padStart(2, "0")}${parts[1].padStart(2, "0")}` : value.slice(0, 10).replace(/-/g, "");
}

/** Projects without a client or an end date come last in either direction. */
export function sortProjects<T extends Pick<ProjectCard, "name" | "client" | "end">>(cards: readonly T[], sort: ProjectSort): T[] {
  const value = (card: T) => (sort.key === "end" ? endKey(card.end) : card[sort.key].toLowerCase());
  const sign = sort.direction === "asc" ? 1 : -1;
  return [...cards].sort((a, b) => {
    const [x, y] = [value(a), value(b)];
    if (!x || !y) return x === y ? a.name.localeCompare(b.name) : x ? -1 : 1;
    return sign * x.localeCompare(y) || a.name.localeCompare(b.name);
  });
}
