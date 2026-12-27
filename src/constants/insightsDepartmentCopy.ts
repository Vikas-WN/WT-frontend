/** Copy for the By-department card in Pulse insights. */
export const DEPARTMENT_COPY = {
  title: "By department",
  hintCycle: "Average six-month result. Open a department to see its bands and the people in them.",
  hintMonth: (label: string) => `Average final score, ${label}. Open a department to see its bands and the people in them.`,
  columns: { person: "Person", self: "Self", manager: "Manager", result: "Result" },
  noResult: "No result yet",
  bandCount: (n: number) => `${n} ${n === 1 ? "band" : "bands"}`,
} as const;
