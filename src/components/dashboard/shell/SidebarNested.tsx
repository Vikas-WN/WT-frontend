"use client";

import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import {
  SIDEBAR_ROW_ACTIVE_CLASS,
  SIDEBAR_ROW_CLASS,
  SIDEBAR_ROW_IDLE_CLASS,
} from "@/components/dashboard/ui/sidebarLayout";
import { Tooltip } from "@/components/ui/tooltip";
import { dashboardHref } from "@/constants/routes";
import type { AppNavEntry } from "@/constants/sidebarNavigation";
import { cn } from "@/lib/utils";

/** An entry with pages of its own (Reports). It is open while one of them is on screen. */
export function SidebarNested({
  entry,
  items,
  activeSection,
  rail,
  onExpandRail,
  onNavigate,
}: {
  entry: AppNavEntry;
  items: ReadonlyArray<{ navId: string; label: string }>;
  activeSection: string;
  rail: boolean;
  onExpandRail: () => void;
  onNavigate: () => void;
}) {
  const hasActive = items.some((item) => item.navId === activeSection);
  // UI state: the person's own choice; until they make one, the list follows the page.
  const [choice, setChoice] = useState<boolean | null>(null);
  const open = !rail && (choice ?? hasActive);
  const Icon = entry.icon;
  return (
    <div>
      <Tooltip label={entry.label} side="right" disabled={!rail}>
        <button
          type="button"
          aria-expanded={open}
          aria-label={entry.label}
          onClick={() => {
            if (rail) onExpandRail();
            setChoice(rail ? true : !open);
          }}
          className={cn(SIDEBAR_ROW_CLASS, "cursor-pointer", hasActive && !open ? SIDEBAR_ROW_ACTIVE_CLASS : SIDEBAR_ROW_IDLE_CLASS)}
        >
          <Icon className="size-4 shrink-0" strokeWidth={1.75} aria-hidden />
          {rail ? null : (
            <>
              <span className="min-w-0 flex-1 truncate">{entry.label}</span>
              <ChevronRight className={cn("size-3.5 shrink-0 transition-transform", open && "rotate-90")} aria-hidden />
            </>
          )}
        </button>
      </Tooltip>
      {open ? (
        <ul className="ml-4 mt-px space-y-px border-l border-[var(--wt-sidebar-border)] pl-2">
          {items.map((item) => {
            const active = item.navId === activeSection;
            return (
              <li key={item.navId}>
                <Link
                  prefetch={false}
                  href={dashboardHref(item.navId)}
                  aria-current={active ? "page" : undefined}
                  onClick={onNavigate}
                  className={cn(SIDEBAR_ROW_CLASS, "h-7", active ? SIDEBAR_ROW_ACTIVE_CLASS : SIDEBAR_ROW_IDLE_CLASS)}
                >
                  <span className="truncate">{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}
