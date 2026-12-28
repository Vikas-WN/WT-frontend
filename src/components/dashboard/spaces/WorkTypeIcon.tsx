import { Bookmark, Bug, FileText, FlaskConical, LifeBuoy, Lightbulb, ListTree, Palette, SquareCheck, Zap, type LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import type { SpaceWorkType } from "@/types/space";

/** The names come from the server (app/domain/space_rules.py). */
export const WORK_TYPE_ICONS: Record<string, { icon: LucideIcon; label: string; className: string }> = {
  epic: { icon: Zap, label: "Lightning", className: "text-wt-brand" },
  story: { icon: Bookmark, label: "Bookmark", className: "text-wt-success" },
  task: { icon: SquareCheck, label: "Tick", className: "text-wt-info" },
  bug: { icon: Bug, label: "Bug", className: "text-wt-danger" },
  subtask: { icon: ListTree, label: "Branch", className: "text-wt-text-muted" },
  idea: { icon: Lightbulb, label: "Bulb", className: "text-wt-warning" },
  design: { icon: Palette, label: "Palette", className: "text-wt-brand" },
  test: { icon: FlaskConical, label: "Flask", className: "text-wt-success" },
  support: { icon: LifeBuoy, label: "Lifebuoy", className: "text-wt-info" },
  document: { icon: FileText, label: "Page", className: "text-wt-text-muted" },
};

export function WorkTypeIcon({ type, className }: { type: Pick<SpaceWorkType, "name" | "icon"> | undefined; className?: string }) {
  const { icon: Icon, className: tone } = WORK_TYPE_ICONS[type?.icon ?? ""] ?? WORK_TYPE_ICONS.task;
  return <Icon role="img" aria-label={type?.name ?? ""} className={cn("size-4 shrink-0", tone, className)} />;
}
