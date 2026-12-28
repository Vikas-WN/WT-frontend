import type { TalentPoolTableKey } from "@/utils/talentPool";

export const TALENT_POOL_COPY = {
  title: "Talent pool",
  description: "People without a client project, and how long they have been free.",
  lists: "Which people to show",
  search: "Search by name",
  person: "Person",
  previous: "Previous project",
  allocate: "Allocate",
  allocateName: (name: string) => `Allocate ${name}`,
  actions: "Actions",
  days: (n: number | null) => (n === null ? "—" : `${n} day${n === 1 ? "" : "s"}`),
  loading: "Loading the talent pool",
  loadFailed: "The talent pool could not be loaded",
  loadFailedHint: "Check your connection, then try again.",
  retry: "Try again",
  noMatch: "No one matches",
  noMatchHint: "Try another name.",
  clear: "Clear search",
  deniedTitle: "Not available",
  denied: "The talent pool is available to HR only.",
} as const;

export const TALENT_POOL_LISTS: Record<TalentPoolTableKey, { label: (n: number) => string; days: string; empty: string }> = {
  onBench: { label: (n) => `On bench (${n})`, days: "Time on bench", empty: "No one is on the bench" },
  unallocated: { label: (n) => `Not on a project (${n})`, days: "Time without a project", empty: "Everyone is on a client project" },
};
