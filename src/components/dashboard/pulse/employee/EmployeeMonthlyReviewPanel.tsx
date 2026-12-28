"use client";

import { useMemo, useState } from "react";

import { PathToPromotionCard } from "@/components/dashboard/pulse/employee/promotion/PathToPromotionCard";
import { SubmissionSummary } from "@/components/dashboard/pulse/employee/SubmissionSummary";
import { ReviewForm } from "@/components/dashboard/pulse/employee/review/ReviewForm";
import { isEditable } from "@/components/dashboard/pulse/employee/review/reviewModel";
import { MonthSwitcher } from "@/components/dashboard/pulse/shared/MonthSwitcher";
import { WindowPill } from "@/components/dashboard/pulse/shared/WindowPill";
import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { TableRowsSkeleton } from "@/components/dashboard/ui/SectionSkeleton";
import { useAuth } from "@/context/AuthContext";
import {
  useActiveCertifications,
  useActiveValues,
  useAdminReviewers,
  useApplicableKpis,
  useAllPulseProjects,
  usePulseManagerOptions,
  useMonthDraft,
  useMySubmissionMonths,
  useMyMonthSubmission,
  usePulseWindow,
} from "@/hooks/pulse/usePulse";
import { levelsByKpi } from "@/utils/pulse/lastMonth";
import { currentMonthKey, formatMonthLabel, shiftMonth } from "@/utils/pulseMonth";
import { PULSE_REVIEWER_PICKER_ROLES } from "@/constants/pulseCopy";
import { normalizeRoles } from "@/utils/roles";

/** Last month's window can still be the live one (a window opened at the end
 *  of a month runs into the next) — open on whichever month is accepting reviews. */
function useDefaultMonth(): string {
  const thisMonth = currentMonthKey();
  const lastMonth = shiftMonth(thisMonth, -1);
  const now = usePulseWindow(thisMonth, "self");
  const before = usePulseWindow(lastMonth, "self");
  if (now.data?.open) return thisMonth;
  return before.data?.open ? lastMonth : thisMonth;
}

function ClosedNotice({ month }: { month: string }) {
  return <EmptyState title={`${formatMonthLabel(month)} isn't open yet`} description="HR opens the monthly self-review on a schedule. When it opens you can rate your KPIs and values, and we'll notify you." />;
}

/** My monthly self-review, month by month: pick a month, fill it in while its
 *  window is open, and look back at past months read-only. */
export function EmployeeMonthlyReviewPanel() {
  const defaultMonth = useDefaultMonth();
  const [chosen, setChosen] = useState<string | null>(null);
  const month = chosen ?? defaultMonth;

  const { user } = useAuth();
  // DM / PM / AM / HR / Admin aren't reviewed by project managers — they pick an HR or Admin.
  const needsReviewer = useMemo(() => {
    const roles = normalizeRoles(user?.roles ?? []);
    return PULSE_REVIEWER_PICKER_ROLES.some((role) => roles.includes(role));
  }, [user?.roles]);

  const windowQ = usePulseWindow(month, "self");
  const existing = useMyMonthSubmission(month);
  const months = useMySubmissionMonths();
  // Last month's levels, so each KPI can show what you said before. Only a review that was actually sent counts.
  const previous = useMyMonthSubmission(shiftMonth(month, -1));
  const lastMonth = useMemo(
    () => (previous.data && !isEditable(previous.data) ? levelsByKpi(previous.data.kpi_ratings) : undefined),
    [previous.data]
  );
  const editable = existing.data ? isEditable(existing.data) : true;
  const draft = useMonthDraft(month, Boolean(windowQ.data?.open) && editable);
  // Bumped by "Reload latest" after another tab saved: forces the form to start over from the freshly fetched draft.
  const [reloads, setReloads] = useState(0);

  const kpis = useApplicableKpis();
  const values = useActiveValues();
  const certs = useActiveCertifications();
  // Every active project, and every manager to choose from: projects have no fixed set of managers.
  const projects = useAllPulseProjects();
  const reviewers = useAdminReviewers(needsReviewer);
  const managerOptions = usePulseManagerOptions(!needsReviewer);

  const loading = windowQ.isLoading || existing.isLoading || (draft.isLoading && draft.fetchStatus !== "idle");

  const formShown = !loading && Boolean(windowQ.data?.open) && !kpis.isLoading && !values.isLoading && !certs.isLoading && Boolean(draft.data && isEditable(draft.data)) && !(existing.data && !editable);

  const body = () => {
    if (loading) return <TableRowsSkeleton rows={6} columns={2} />;
    if (existing.data && !editable) return <SubmissionSummary submission={existing.data} />;
    if (!windowQ.data?.open) {
      return existing.data ? <SubmissionSummary submission={existing.data} /> : <ClosedNotice month={month} />;
    }
    if (kpis.isLoading || values.isLoading || certs.isLoading) return <TableRowsSkeleton rows={6} columns={2} />;
    if (!draft.data || !isEditable(draft.data)) {
      return draft.data ? (
        <SubmissionSummary submission={draft.data} />
      ) : (
        <EmptyState title="Couldn't load your review" description="Please refresh the page and try again." />
      );
    }
    return (
      <ReviewForm
        // Remount (re-seeding the form from fresh server data) only when the
        // underlying row changes — e.g. after a resubmit — not on every render.
        key={`${draft.data.id}-${draft.data.revision ?? draft.data.updated_at}-${reloads}`}
        initial={draft.data}
        ctx={{
          kpiRows: kpis.data ?? [],
          valueRows: values.data ?? [],
          certRows: certs.data ?? [],
          projectRows: projects.data ?? [],
          reviewerOptions: needsReviewer ? (reviewers.data ?? []) : null,
          managerOptions: needsReviewer ? null : (managerOptions.data ?? null),
          managerOptionsFailed: !needsReviewer && managerOptions.isError && !managerOptions.data,
          onRetryManagerOptions: () => void managerOptions.refetch(),
          lastMonth,
        }}
        projectsLoading={projects.isLoading || managerOptions.isLoading}
        needsRevision={draft.data.review_status === "NEEDS_REVIEW"}
        onSubmitted={() => void existing.refetch()}
        onReload={() => void draft.refetch().then(() => setReloads((n) => n + 1))}
      />
    );
  };

  return (
    <div className="min-w-0 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <MonthSwitcher value={month} onChange={setChosen} marks={months.data} />
        <WindowPill status={windowQ.data} loading={windowQ.isLoading} openLabel="Accepting submissions" closedLabel="Window closed" />
      </div>
      {/* While the form is open it places Path to Promotion itself (only on the Work and KPI steps). */}
      {formShown ? null : <PathToPromotionCard />}
      {body()}
    </div>
  );
}
