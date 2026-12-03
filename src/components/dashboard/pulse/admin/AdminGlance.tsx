"use client";

import type { ComponentType, ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, CheckCheck, CheckCircle2, CalendarClock, Users, UserX } from "lucide-react";

import { Button } from "@/components/ui/button";
import { PULSE_QUERY_KEYS } from "@/constants/pulse";
import { cn } from "@/lib/utils";
import { hrmsService } from "@/services/hrms.service";
import { buildGlance, type Glance } from "@/utils/pulse/adminGlance";
import { plural } from "@/utils/pulse/insightsReading";
import { currentMonthKey, formatMonthLabel } from "@/utils/pulseMonth";
import type { MonthlySubmissionItem, PulseFollowUp } from "@/types/kpi";

export type GlanceTarget = "submissions" | "overview" | "setup";

export type AdminGlanceState = { month: string; glance: Glance | null; failed: boolean; retry: () => void };

/** The header's figures. Fetched again on each tab change (`view`), and whenever Pulse queries are invalidated (after
 *  an approval), so the numbers never lag behind what was just done. */
export function useAdminGlance(view: string): AdminGlanceState {
  const month = currentMonthKey();
  const query = useQuery({
    queryKey: [...PULSE_QUERY_KEYS.all, "admin-glance", month, view],
    queryFn: async () => {
      const [followUp, awaitingApproval] = await Promise.all([
        hrmsService.getPulseFollowUp(month) as Promise<PulseFollowUp>,
        hrmsService.listAllMonthlySubmissions({ reviewStatus: "MANAGER_SUBMITTED" }) as Promise<MonthlySubmissionItem[]>,
      ]);
      return buildGlance({ month, followUp, awaitingApproval });
    },
    staleTime: 15_000,
    // Keep the figures on screen while the next tab's copy loads.
    placeholderData: (previous) => previous,
  });
  return { month, glance: query.data ?? null, failed: query.isError && !query.data, retry: () => void query.refetch() };
}

function Tile({
  label,
  value,
  note,
  icon: Icon,
  onClick,
  highlight = false,
  children,
}: {
  label: string;
  value: ReactNode;
  note: string;
  icon: ComponentType<{ className?: string }>;
  onClick: () => void;
  highlight?: boolean;
  children?: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "group flex min-w-0 flex-col rounded-2xl border bg-wt-surface-1 p-4 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--wt-brand)]/50",
        highlight ? "border-[var(--wt-brand)]/50 bg-[var(--wt-brand-soft)]" : "border-wt-border hover:border-[var(--wt-brand)]/40"
      )}
    >
      <span className="flex items-center gap-2 text-xs font-medium text-wt-text-muted">
        <Icon className={cn("size-4 shrink-0", highlight ? "text-[var(--wt-brand)]" : "text-wt-text-faint")} aria-hidden />
        <span className="min-w-0 flex-1 leading-snug">{label}</span>
        <ArrowRight className="size-3.5 shrink-0 opacity-0 transition-opacity group-hover:opacity-70 group-focus-visible:opacity-70" aria-hidden />
      </span>
      <span className="mt-2 text-2xl font-semibold leading-none tabular-nums text-wt-text">{value}</span>
      <span className="mt-1.5 text-xs leading-snug text-wt-text-muted">{note}</span>
      {children}
    </button>
  );
}

/** HR/Admin's month at a glance, above the tabs: what waits on them, where the rest of the month is stuck, and how far
 *  approvals have got. Each figure opens the screen that deals with it. */
export function AdminGlance({ state, onOpen }: { state: AdminGlanceState; onOpen: (target: GlanceTarget) => void }) {
  const { month, glance, failed, retry } = state;
  if (failed) {
    return (
      <p className="rounded-2xl border border-wt-border bg-wt-surface-1 px-4 py-3 text-sm text-wt-text-muted" role="alert">
        Couldn&apos;t load this month&apos;s figures.{" "}
        <button type="button" onClick={retry} className="font-semibold text-[var(--wt-brand)] hover:underline">
          Try again
        </button>
      </p>
    );
  }
  const label = formatMonthLabel(month);
  const dash = "–";
  return (
    <section aria-label={`${label} at a glance`} aria-busy={!glance} className="grid grid-cols-2 gap-3 xl:grid-cols-4">
      <Tile
        label="Waiting for approval"
        icon={CheckCheck}
        value={glance?.awaiting ?? dash}
        highlight={Boolean(glance?.awaiting)}
        note={
          !glance ? "Loading…" : glance.awaiting === 0 ? "You're all caught up" : glance.awaitingEarlierMonths ? `${glance.awaitingEarlierMonths} from earlier months` : "Ready for your decision"
        }
        onClick={() => onOpen("submissions")}
      />
      <Tile label="With managers" icon={Users} value={glance?.withManagers ?? dash} note={`${label} reviews to be rated`} onClick={() => onOpen("overview")} />
      <Tile
        label="Yet to submit"
        icon={UserX}
        value={glance?.yetToSubmit ?? dash}
        note={glance?.sentBack ? `${plural(glance.sentBack, "review")} sent back to redo` : "Not started or still in draft"}
        onClick={() => onOpen("overview")}
      />
      <Tile
        label={`${label} approved`}
        icon={CheckCircle2}
        value={
          glance ? (
            <>
              {glance.approved}{" "}
              <span className="text-sm font-medium text-wt-text-muted">of {glance.expected}</span>
            </>
          ) : (
            dash
          )
        }
        note={glance ? `${Math.round(glance.approvedShare * 100)}% done` : "Loading…"}
        onClick={() => onOpen("overview")}
      >
        <span className="mt-2 block h-1.5 overflow-hidden rounded-full bg-wt-surface-3" aria-hidden>
          <span className="block h-full rounded-full bg-emerald-500 transition-[width] duration-500" style={{ width: `${(glance?.approvedShare ?? 0) * 100}%` }} />
        </span>
      </Tile>
    </section>
  );
}

/** The header's buttons: the next thing to do, and where review windows are opened. */
export function AdminHeaderActions({ state, onOpen }: { state: AdminGlanceState; onOpen: (target: GlanceTarget) => void }) {
  const awaiting = state.glance?.awaiting ?? 0;
  return (
    <>
      <Button type="button" variant="outline" size="sm" onClick={() => onOpen("setup")}>
        <CalendarClock className="size-4" aria-hidden /> Windows &amp; setup
      </Button>
      {awaiting > 0 ? (
        <Button type="button" variant="brand" size="sm" onClick={() => onOpen("submissions")}>
          <CheckCheck className="size-4" aria-hidden /> Review {plural(awaiting, "approval")}
        </Button>
      ) : null}
    </>
  );
}
