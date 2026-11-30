/** One colour per level, climbing from rose to emerald, so a column of ratings reads at a glance. */
export const LEVEL_TONE: Record<number, { bar: string; selected: string; hover: string }> = {
  1: { bar: "bg-rose-500", selected: "border-rose-500 bg-rose-500/12 text-rose-800 dark:text-rose-200", hover: "hover:border-rose-500/50" },
  2: { bar: "bg-orange-500", selected: "border-orange-500 bg-orange-500/12 text-orange-800 dark:text-orange-200", hover: "hover:border-orange-500/50" },
  3: { bar: "bg-amber-500", selected: "border-amber-500 bg-amber-500/12 text-amber-800 dark:text-amber-200", hover: "hover:border-amber-500/50" },
  4: { bar: "bg-lime-500", selected: "border-lime-600 bg-lime-500/12 text-lime-800 dark:text-lime-200", hover: "hover:border-lime-500/50" },
  5: { bar: "bg-emerald-500", selected: "border-emerald-500 bg-emerald-500/12 text-emerald-800 dark:text-emerald-200", hover: "hover:border-emerald-500/50" },
};
