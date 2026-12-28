export type BucketKey = "office" | "work_from_home" | "on_leave";

export const BUCKET_ORDER: readonly BucketKey[] = ["office", "work_from_home", "on_leave"];

/** One name and colour per place, shared by the card's bar, its figures and the list of people. */
export const BUCKET_META: Record<BucketKey, { label: string; bar: string }> = {
  office: { label: "In the office", bar: "bg-chart-1" },
  work_from_home: { label: "Working from home", bar: "bg-chart-2" },
  on_leave: { label: "On leave", bar: "bg-chart-3" },
};

export function initialsOf(name: string): string {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() ?? "")
      .join("") || "?"
  );
}
