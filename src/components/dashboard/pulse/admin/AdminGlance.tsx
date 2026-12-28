"use client";

import { useQuery } from "@tanstack/react-query";
import { CheckCheck, CalendarClock } from "lucide-react";

import { SummaryStrip } from "@/components/dashboard/ui/SummaryStrip";
import { Button } from "@/components/ui/button";
import { PULSE_QUERY_KEYS } from "@/constants/pulse";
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

/** HR/Admin's month at a glance, on the overview: what waits on them, where the rest of the month is stuck, and how far
 *  approvals have got. The lists behind the other three figures are right below it. */
export function AdminGlance({ state, onOpen }: { state: AdminGlanceState; onOpen: (target: GlanceTarget) => void }) {
  const { month, glance, failed, retry } = state;
  if (failed) {
    return (
      <p className="text-sm text-wt-text-muted" role="alert">
        Couldn&apos;t load this month&apos;s figures.{" "}
        <button type="button" onClick={retry} className="font-semibold text-wt-brand hover:underline">
          Try again
        </button>
      </p>
    );
  }
  const label = formatMonthLabel(month);
  const waitingNote = !glance?.awaiting ? "You're all caught up" : glance.awaitingEarlierMonths ? `${glance.awaitingEarlierMonths} from earlier months` : "Ready for your decision";
  return (
    <SummaryStrip
      label={`${label} at a glance`}
      loading={!glance}
      items={[
        { id: "awaiting", label: "Waiting for approval", value: glance?.awaiting, tone: glance?.awaiting ? "info" : "default", hint: waitingNote, onSelect: () => onOpen("submissions") },
        { id: "managers", label: "With managers", value: glance?.withManagers, hint: `${label} reviews to be rated` },
        { id: "employees", label: "Yet to submit", value: glance?.yetToSubmit, hint: glance?.sentBack ? `${plural(glance.sentBack, "review")} sent back to redo` : "Not started or still in draft" },
        { id: "approved", label: `${label} approved`, value: glance ? `${glance.approved} of ${glance.expected}` : null, hint: glance ? `${Math.round(glance.approvedShare * 100)}% done` : null },
      ]}
    />
  );
}

/** The header's buttons: the next thing to do, and where review windows are opened. */
export function AdminHeaderActions({ state, onOpen }: { state: AdminGlanceState; onOpen: (target: GlanceTarget) => void }) {
  const awaiting = state.glance?.awaiting ?? 0;
  return (
    <>
      <Button type="button" variant="outline" onClick={() => onOpen("setup")}>
        <CalendarClock aria-hidden /> Windows &amp; setup
      </Button>
      {awaiting > 0 ? (
        <Button type="button" variant="brand" onClick={() => onOpen("submissions")}>
          <CheckCheck aria-hidden /> Review {plural(awaiting, "approval")}
        </Button>
      ) : null}
    </>
  );
}
