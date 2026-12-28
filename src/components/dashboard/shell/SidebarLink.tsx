"use client";

import Link from "next/link";

import {
  SIDEBAR_ROW_ACTIVE_CLASS,
  SIDEBAR_ROW_CLASS,
  SIDEBAR_ROW_IDLE_CLASS,
} from "@/components/dashboard/ui/sidebarLayout";
import { Tooltip } from "@/components/ui/tooltip";
import type { AppNavEntry } from "@/constants/sidebarNavigation";
import type { SidebarBadges } from "@/hooks/navigation/useSidebarBadges";
import { cn } from "@/lib/utils";

const BADGE_CLASS: Record<keyof SidebarBadges, string> = {
  requests: "bg-wt-brand-soft text-wt-brand",
  learning: "bg-wt-danger-soft text-wt-danger",
  compliance: "bg-wt-warning-soft text-wt-warning",
};

/** One page in the navigation. On the collapsed rail only the icon shows, and the name moves to a tooltip. */
export function SidebarLink({
  entry,
  href,
  active,
  count,
  rail,
  onNavigate,
}: {
  entry: Pick<AppNavEntry, "label" | "icon" | "badge">;
  href: string;
  active: boolean;
  count?: number | null;
  rail: boolean;
  onNavigate: () => void;
}) {
  const Icon = entry.icon;
  const name = count ? `${entry.label}, ${count} waiting` : entry.label;
  return (
    <Tooltip label={name} side="right" disabled={!rail}>
      <Link
        prefetch={false}
        href={href}
        onClick={onNavigate}
        aria-label={name}
        aria-current={active ? "page" : undefined}
        className={cn(SIDEBAR_ROW_CLASS, "relative", active ? SIDEBAR_ROW_ACTIVE_CLASS : SIDEBAR_ROW_IDLE_CLASS)}
      >
        <Icon className="size-4 shrink-0" strokeWidth={1.75} aria-hidden />
        {rail ? null : <span className="min-w-0 flex-1 truncate">{entry.label}</span>}
        {entry.badge && count ? (
          rail ? (
            <span aria-hidden className="absolute left-6 top-1.5 size-1.5 rounded-full bg-wt-danger-solid" />
          ) : (
            <span aria-hidden className={cn("shrink-0 rounded-sm px-1.5 text-xs font-semibold tabular-nums", BADGE_CLASS[entry.badge])}>{count > 999 ? "999+" : count}</span>
          )
        ) : null}
      </Link>
    </Tooltip>
  );
}
