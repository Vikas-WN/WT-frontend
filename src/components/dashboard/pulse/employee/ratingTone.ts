/** One colour per level, climbing from rose to emerald, so a column of ratings reads at a glance. */
export const LEVEL_TONE: Record<number, { bar: string; selected: string; hover: string }> = {
  1: { bar: "bg-wt-danger-solid", selected: "border-wt-danger-solid bg-wt-danger-soft text-wt-danger", hover: "hover:border-wt-danger-line" },
  2: { bar: "bg-wt-warning-solid", selected: "border-wt-warning-solid bg-wt-warning-soft text-wt-warning", hover: "hover:border-wt-warning-line" },
  3: { bar: "bg-wt-warning-solid", selected: "border-wt-warning-solid bg-wt-warning-soft text-wt-warning", hover: "hover:border-wt-warning-line" },
  4: { bar: "bg-wt-success-solid", selected: "border-wt-success-solid bg-wt-success-soft text-wt-success", hover: "hover:border-wt-success-line" },
  5: { bar: "bg-wt-success-solid", selected: "border-wt-success-solid bg-wt-success-soft text-wt-success", hover: "hover:border-wt-success-line" },
};
