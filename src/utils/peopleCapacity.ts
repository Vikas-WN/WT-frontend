// This file has no runtime imports so the unit tests can load it directly.
import type { AllocationItem } from "@/types/allocationView";

type CapacityItem = Pick<AllocationItem, "email" | "name" | "percent" | "bench" | "timeline">;

/** How much of someone's time is on projects today. Free time in the talent pool and allocations that haven't started don't count. */
export function capacityByPerson(items: readonly CapacityItem[]): Map<string, number> {
  const used = new Map<string, number>();
  for (const item of items) {
    const counts = !item.bench && item.timeline.tone !== "quiet" && item.timeline.tone !== "upcoming";
    used.set(personKey(item), (used.get(personKey(item)) ?? 0) + (counts ? item.percent ?? 0 : 0));
  }
  return used;
}

export function personKey(item: Pick<AllocationItem, "email" | "name">): string {
  return (item.email || item.name).toLowerCase();
}

/** One group per person, in the order they first appear. */
export function groupByPerson<T extends Pick<AllocationItem, "email" | "name">>(items: readonly T[]): { key: string; items: T[] }[] {
  const groups = new Map<string, T[]>();
  for (const item of items) groups.set(personKey(item), [...(groups.get(personKey(item)) ?? []), item]);
  return [...groups].map(([key, members]) => ({ key, items: members }));
}
