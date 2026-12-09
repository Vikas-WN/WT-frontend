/** Talent Pool page: the HR action that finds and fixes people at 100% talent pool + a project. */
export const TALENT_POOL_REPAIR_COPY = {
  check: "Check double allocations",
  checking: "Checking…",
  none: "No one is in the talent pool and on a project over 100%.",
  title: (n: number) => (n === 1 ? "1 person is over 100%" : `${n} people are over 100%`),
  body: "They are in the talent pool and on a project at the same time (for example 100% + 100%). Fixing lowers each one's talent pool share to what their projects leave free. Project allocations are not changed.",
  confirm: "Fix them",
  fixed: (n: number) => (n === 1 ? "Fixed 1 person's talent pool share." : `Fixed ${n} people's talent pool share.`),
} as const;
