"use client";

import { Button } from "@/components/ui/button";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { PageHero } from "@/components/dashboard/ui/PageHero";
import { DashboardPageShell } from "@/components/dashboard/DashboardPageShell";
import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { ContentCard } from "@/components/dashboard/ui/ContentCard";
import { PageSectionHeader } from "@/components/dashboard/ui/PageSectionHeader";
import { INNER_PANEL_CLASS } from "@/components/dashboard/ui/uiLayout";
import { SegmentedTabs } from "@/components/dashboard/ui/SegmentedTabs";
import { ApprovedVersion } from "./ApprovedVersion";
import { EscalatedTimeLogs } from "./EscalatedTimeLogs";
import { useTimelogDecider } from "@/hooks/timelog/useTimelogDecider";
import { OverworkAlertsPanel } from "@/components/dashboard/overwork/OverworkAlertsPanel";
import { TeamTimeCalendar } from "@/components/dashboard/timelog/TeamTimeCalendar";
import { OnboardingGate } from "@/components/dashboard/shared/OnboardingGate";
import { useDashboardAction } from "@/components/dashboard/shared/useDashboardAction";
import { SelectField } from "@/components/dashboard/ui/forms";
import { ApprovalRemarkModal } from "@/components/dashboard/timelog/ApprovalRemarkModal/ApprovalRemarkModal";
import { HrEmployeeTimelogWeekModal } from "@/components/dashboard/timelog/HrEmployeeTimelogWeekModal";
import { HrMonthlyTimelogSummary } from "@/components/dashboard/timelog/HrMonthlyTimelogSummary";
import { MyWeeklyTimesheet } from "@/components/dashboard/timelog/MyWeeklyTimesheet";
import { ProjectTimelogPanel } from "@/components/dashboard/timelog/ProjectTimelogPanel/ProjectTimelogPanel";
import { DatePicker } from "@/components/ui/date-picker";
import { formatUiStatusLabel } from "@/utils/statusLabel";
import {
  currentMonthRef,
  type MonthRef,
} from "@/utils/timelog/monthWeeks";
import {
  useHrMonthlyTimelogSummary,
  type HrTimelogEmployee,
  type HrMonthlyTimelogRow,
} from "@/hooks/timelog/useHrMonthlyTimelogSummary";
import { WtLoaderCentered } from "@/components/dashboard/ui/WtLoader";
import { HrReviewNoticeBanner } from "@/components/hr-review/HrReviewNoticeBanner";
import { hrmsService } from "@/services/hrms.service";
import { toPagedRows } from "@/utils/apiRows";
import { isOffboardedUserStatus } from "@/utils/userStatus";
import { useDashboardAccess } from "@/components/dashboard/shared/useDashboardAccess";
import { TASK_CATEGORY_LABELS } from "@/utils/timelog/categories";
import { resolveTimelogProjectLabel } from "@/utils/timelog/projectLabel";
import { remarkLabel } from "@/utils/timelog/employeeEditability";
import {
  formatApiDate,
  parseApiDate,
} from "@/utils/apiDate";
import type { DayTimelogEntry } from "@/hooks/timelog/useDayTimelog.types";
import { timelogViewerRoles } from "@/utils/timelog/viewerRoles";
import { normalizeProjectTimelogsData } from "@/utils/timelog/normalizeProjectTimelogs";
import { normalizeDayTimelogEntries } from "@/utils/timelog/normalizeWeekSnapshot";
import { RefreshIconButton } from "@/components/dashboard/ui/RefreshIconButton";
import { SectionLoading } from "@/components/dashboard/ui/SectionLoading";
import { useTeamTimelogAccess } from "@/hooks/timelog/useTeamTimelogAccess";
import { ScrollableTable } from "@/components/dashboard/ui/ScrollableTable";
import {
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  WT_STICKY_TABLE_HEAD_CLASS,
  WtTable,
} from "@/components/dashboard/ui/wtTable";

function unwrapPayload<T>(response: unknown): T {
  return ((response as { data?: T }).data ?? response) as T;
}

/**
 * Formats API dates for UI display.
 *
 * API format:
 *   YYYY-MM-DD
 *
 * UI format:
 *   DD/MM/YYYY
 *
 * Example:
 *   2026-09-28 -> 28/09/2026
 */
function formatDisplayDate(value: string): string {
  const d = parseApiDate(value);

  if (!d) return "";

  const day = String(d.getDate()).padStart(2, "0");
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const year = d.getFullYear();

  return `${day}/${month}/${year}`;
}

function entryStatusClass(status: string): string {
  // Light/dark-aware — the old APPROVED/REJECTED pair used a light-mode-only
  // text tone (emerald-300 / rose-300) on a near-white light background,
  // which was close to unreadable outside dark mode.
  const map: Record<string, string> = {
    DRAFT:
      "rounded-md bg-wt-surface-3 px-2 py-0.5 text-xs font-medium text-wt-text-muted",
    SUBMITTED:
      "rounded-md bg-[var(--wt-brand-soft)] px-2 py-0.5 text-xs font-medium text-[var(--wt-brand)]",
    APPROVED:
      "rounded-md bg-emerald-500/12 px-2 py-0.5 text-xs font-medium text-emerald-700 dark:text-emerald-400",
    REJECTED:
      "rounded-md bg-rose-500/12 px-2 py-0.5 text-xs font-medium text-rose-700 dark:text-rose-400",
  };

  return map[status] ?? map.DRAFT;
}

export function TimelogPageClient() {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const { user } = useAuth();

  const roles = user?.roles ?? [];

  const viewerRoles = useMemo(
    () => timelogViewerRoles(roles),
    [roles]
  );

  const hasManagerAccess = roles.includes("ROLE_MANAGER");
  const hasHrAccess = roles.includes("ROLE_HR");
  const hasAdminAccess = roles.includes("ROLE_ADMIN");
  const hasAmRole = roles.includes("ROLE_AM");
  const isOffboarded = isOffboardedUserStatus(user?.status);

  // Read the shared access hook rather than the session's `user.status`.
  // That status is a claim frozen when the session was issued, so an employee
  // who signed in before finishing onboarding kept being shown "Onboarding
  // Pending" on Time Logs long after going ACTIVE (BUG_ID_313).
  // useDashboardAccess() resolves the gate from the live profile record instead.
  const { requiresSelfOnboarding } = useDashboardAccess();

  const subTab = pathname.endsWith("/dashboard/timelog/team")
    ? "team"
    : pathname.endsWith("/dashboard/timelog/projects")
      ? "projects"
      : "my";

  const {
    canViewTeamTimelogs,
    isCheckingAccess,
  } = useTeamTimelogAccess();

  const canSeeTeamTab = canViewTeamTimelogs;
  const isTeamView = subTab === "team";
  const isProjectView = subTab === "projects";
  const canManagerApprove = isTeamView || isProjectView;

  const isHrTeamView =
    isTeamView &&
    hasHrAccess &&
    !hasManagerAccess &&
    !hasAdminAccess;

  // Default to last 6 months (same range used when filters were empty).
  const [teamFromDate, setTeamFromDate] = useState(() => {
    const end = new Date();
    end.setHours(0, 0, 0, 0);

    const start = new Date(end);
    start.setMonth(start.getMonth() - 6);

    return formatApiDate(start);
  });

  const [teamToDate, setTeamToDate] = useState(() => {
    const end = new Date();
    end.setHours(0, 0, 0, 0);

    return formatApiDate(end);
  });

  const [employeeEntries, setEmployeeEntries] = useState<
    DayTimelogEntry[]
  >([]);

  const [entriesLoading, setEntriesLoading] = useState(false);

  const [teamEmployeeEmail, setTeamEmployeeEmail] =
    useState("");

  const [employeeOptions, setEmployeeOptions] = useState<
    Array<{ value: string; label: string }>
  >([]);

  const [hrMonth, setHrMonth] = useState<MonthRef>(() =>
    currentMonthRef()
  );

  // UI-only: Team time opens on the calendar; the week summary (HR/Admin) or the project list (managers) is one tab away.
  const [teamViewMode, setTeamViewMode] = useState<"calendar" | "summary">("calendar");

  const [hrWeekDetail, setHrWeekDetail] = useState<{
    email: string;
    label: string;
    weekStart: string;
  } | null>(null);

  const [rejectAction, setRejectAction] = useState<{
    entryId: number;
  } | null>(null);

  useEffect(() => {
    const employee = searchParams.get("employee");
    const from = searchParams.get("from");
    const to = searchParams.get("to");

    if (employee) setTeamEmployeeEmail(employee);
    if (from) setTeamFromDate(from);
    if (to) setTeamToDate(to);
  }, [searchParams]);

  const teamDateRange = useMemo(() => {
    if (teamFromDate.trim() && teamToDate.trim()) {
      return {
        from: teamFromDate.trim(),
        to: teamToDate.trim(),
      };
    }

    const end = new Date();
    end.setHours(0, 0, 0, 0);

    const start = new Date(end);
    start.setMonth(start.getMonth() - 6);

    return {
      from: formatApiDate(start),
      to: formatApiDate(end),
    };
  }, [teamFromDate, teamToDate]);

  const hrEmployees = useMemo<HrTimelogEmployee[]>(
    () =>
      employeeOptions.map((opt) => ({
        email: opt.value,
        label: opt.label,
      })),
    [employeeOptions]
  );

  // HR and Admin get the calendar on Team time; a project manager gets it next to their projects.
  const hasTeamCalendar =
    (isTeamView && (hasHrAccess || hasAdminAccess)) || (isProjectView && canSeeTeamTab);
  const showTeamCalendar = hasTeamCalendar && teamViewMode === "calendar";

  const hrMonthlySummary = useHrMonthlyTimelogSummary(
    hrEmployees,
    hrMonth,
    isHrTeamView
  );

  const hrMonthlyRows = useMemo(
    () =>
      hrMonthlySummary.rows.filter((row) =>
        Object.values(row.hoursByWeek).some(
          (hours) => Number(hours) > 0
        )
      ),
    [hrMonthlySummary.rows]
  );

  const { actionLoading, runAction } = useDashboardAction();

  const loadEmployeeEntries = useCallback(
    async (overrideEmail?: string) => {
      if (!isTeamView) return;

      const email = (
        overrideEmail ?? teamEmployeeEmail
      )
        .trim()
        .toLowerCase();

      if (!email) return;

      setEntriesLoading(true);

      try {
        const res =
          await hrmsService.getTimelogEmployeeEntries({
            employeeEmail: email,
            startDate: teamDateRange.from,
            endDate: teamDateRange.to,
            viewerRoles: viewerRoles.length
              ? viewerRoles
              : undefined,
          });

        setEmployeeEntries(
          normalizeDayTimelogEntries(
            unwrapPayload(res)
          )
        );
      } catch {
        setEmployeeEntries([]);
      } finally {
        setEntriesLoading(false);
      }
    },
    [
      isTeamView,
      teamEmployeeEmail,
      teamDateRange.from,
      teamDateRange.to,
      viewerRoles,
    ]
  );

  useEffect(() => {
    if (
      !isTeamView ||
      !teamEmployeeEmail.trim()
    ) {
      return;
    }

    void loadEmployeeEntries();
  }, [
    isTeamView,
    teamEmployeeEmail,
    teamDateRange.from,
    teamDateRange.to,
    loadEmployeeEntries,
  ]);

  const loadTeamEmployees = useCallback(async () => {
    const sortItems = (
      items: Array<{ value: string; label: string }>
    ) =>
      items.sort((a, b) =>
        a.label.localeCompare(b.label)
      );

    if (
      hasHrAccess ||
      (hasAdminAccess && !hasManagerAccess)
    ) {
      const res =
        await hrmsService.getOnboardList({
          page: "0",
          size: "500",
        });

      const rows = toPagedRows(
        (res as { data?: unknown }).data ?? res
      );

      setEmployeeOptions(
        sortItems(
          rows
            .map((r) => {
              const email = String(
                r.email ?? ""
              )
                .trim()
                .toLowerCase();

              const name = String(
                r.name ?? email
              ).trim();

              return email
                ? {
                    value: email,
                    label: name || email,
                  }
                : null;
            })
            .filter(
              (
                item
              ): item is {
                value: string;
                label: string;
              } => Boolean(item)
            )
        )
      );

      return;
    }

    // Source of truth for primary-manager inbox:
    // GET /timelog/projects
    const res =
      await hrmsService.getTimelogProjects();

    const data =
      normalizeProjectTimelogsData(
        (
          (res as { data?: unknown }).data ??
          res
        ) as unknown
      );

    const emails = new Map<
      string,
      string
    >();

    for (const project of data.projects) {
      for (const emp of project.employees) {
        if (emp.email) {
          emails.set(
            emp.email,
            emp.name || emp.email
          );
        }
      }
    }

    setEmployeeOptions(
      sortItems(
        Array.from(emails.entries()).map(
          ([value, label]) => ({
            value,
            label,
          })
        )
      )
    );
  }, [
    hasHrAccess,
    hasAdminAccess,
    hasManagerAccess,
  ]);

  useEffect(() => {
    if (!isTeamView && !isProjectView) {
      return;
    }

    void loadTeamEmployees().catch(() =>
      setEmployeeOptions([])
    );
  }, [
    loadTeamEmployees,
    isTeamView,
    isProjectView,
  ]);

  const canDecide = useTimelogDecider();
  const applyTimelogStatus = useCallback(
    async (
      entryId: number,
      status: "APPROVED" | "REJECTED",
      remark = ""
    ) => {
      const ok = await runAction(
        status === "APPROVED"
          ? "Approve Time Log"
          : "Reject Time Log",
        async () => {
          await hrmsService.updateTimelogStatus({
            timelog_id: entryId,
            status,
            manager_comment:
              remark || undefined,
          });

          setEmployeeEntries((prev) =>
            prev.map((entry) =>
              entry.id === entryId
                ? {
                    ...entry,
                    status,
                    manager_comment: remark || null,
                  }
                : entry
            )
          );

          await loadEmployeeEntries();
        }
      );

      return ok;
    },
    [runAction, loadEmployeeEntries]
  );

  const handleApproveEntry = useCallback(
    (entryId: number) => {
      void applyTimelogStatus(
        entryId,
        "APPROVED"
      );
    },
    [applyTimelogStatus]
  );

  const handleRejectConfirm = async (
    remark: string
  ) => {
    if (!remark.trim()) return;
    const action = rejectAction;

    if (!action) return;

    const ok = await applyTimelogStatus(
      action.entryId,
      "REJECTED",
      remark
    );

    if (ok) {
      setRejectAction(null);
    }
  };

  useEffect(() => {
    // /team is legacy; primary-manager inbox lives on /projects
    // (GET /timelog/projects).
    if (isTeamView && !isHrTeamView) {
      // Keep the query string: a notification deep link
      // (?employee=&from=&to=) must survive this legacy redirect.
      const search =
        typeof window !== "undefined"
          ? window.location.search
          : "";

      router.replace(
        `/dashboard/timelog/projects${search}`
      );
    }
  }, [
    isTeamView,
    isHrTeamView,
    router,
  ]);

  useEffect(() => {
    if (isCheckingAccess) return;

    if (
      (isTeamView || isProjectView) &&
      !canSeeTeamTab
    ) {
      router.replace("/dashboard/timelog");
    }
  }, [
    isTeamView,
    isProjectView,
    canSeeTeamTab,
    isCheckingAccess,
    router,
  ]);

  if (isOffboarded) {
    return (
      <DashboardPageShell>
        <p className="text-sm text-wt-text-muted">
          Time Log access is not available for
          offboarded users.
        </p>
      </DashboardPageShell>
    );
  }

  if (
    (isTeamView || isProjectView) &&
    isCheckingAccess
  ) {
    return (
      <DashboardPageShell>
        <SectionLoading label="Loading Time Logs…" />
      </DashboardPageShell>
    );
  }

  if (
    (isTeamView || isProjectView) &&
    !canSeeTeamTab
  ) {
    return (
      <DashboardPageShell>
        <p className="text-sm text-wt-text-muted">
          Redirecting…
        </p>
      </DashboardPageShell>
    );
  }

  return (
    <OnboardingGate
      requiresSelfOnboarding={
        requiresSelfOnboarding
      }
    >
      <DashboardPageShell>
        <PageHero title={isTeamView || isProjectView ? "Your team’s time" : "Your working week"} description={isTeamView || isProjectView ? "Review logged work, follow up on gaps, and keep the week moving." : "Capture your work as you go. Review your week before you submit."}/>
        <ContentCard className={!isTeamView && !isProjectView ? "!border-0 !bg-transparent !p-0 !shadow-none" : undefined}>
          {/*
            Personal Time Logs (/dashboard/timelog)
            is My-only — no Team tab.

            Team Time Logs lives under Manage →
            /dashboard/timelog/projects for
            manager/HR/admin roles only.
          */}
          <div className={!isTeamView && !isProjectView ? "space-y-6" : "space-y-6 p-4 sm:p-6"}>
            {hasAmRole ? (
              <HrReviewNoticeBanner />
            ) : null}

            {/* The server decides who sees these. A reporting manager without a manager role has no team page, so theirs show here. */}
            {isTeamView || isProjectView || !canSeeTeamTab ? <OverworkAlertsPanel /> : null}

            {!isTeamView && !isProjectView ? (
              <>
                <EscalatedTimeLogs />
                <MyWeeklyTimesheet />
              </>
            ) : null}

            {hasTeamCalendar ? (
              <SegmentedTabs
                label="Team time view"
                value={teamViewMode}
                onChange={(value) => setTeamViewMode(value as "calendar" | "summary")}
                options={[
                  { value: "calendar", label: "Calendar" },
                  { value: "summary", label: isProjectView ? "Projects" : "Summary" },
                ]}
              />
            ) : null}

            {showTeamCalendar ? (
              <div className={INNER_PANEL_CLASS}>
                <TeamTimeCalendar />
              </div>
            ) : null}

            {isProjectView &&
            canSeeTeamTab &&
            !showTeamCalendar ? (
              <ProjectTimelogPanel enabled />
            ) : null}

            {isHrTeamView && !showTeamCalendar ? (
              <div className={INNER_PANEL_CLASS}>
                <HrMonthlyTimelogSummary
                  month={hrMonth}
                  onMonthChange={setHrMonth}
                  weekStarts={
                    hrMonthlySummary.weekStarts
                  }
                  rows={hrMonthlyRows}
                  loading={
                    hrMonthlySummary.loading
                  }
                  error={
                    hrMonthlySummary.error
                  }
                  onRefresh={() =>
                    void hrMonthlySummary.reload()
                  }
                  onRowClick={(
                    row: HrMonthlyTimelogRow,
                    weekStart: string
                  ) => {
                    setHrWeekDetail({
                      email: row.email,
                      label: row.label,
                      weekStart,
                    });
                  }}
                />
              </div>
            ) : null}

            {isTeamView &&
            !isHrTeamView &&
            !showTeamCalendar ? (
              <div className={INNER_PANEL_CLASS}>
                <PageSectionHeader
                  title="Team Time Logs"
                  action={
                    <div className="flex flex-wrap items-end gap-2">
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 sm:min-w-[20rem]">
                        <DatePicker
                          label="From Date"
                          value={teamFromDate}
                          onChange={
                            setTeamFromDate
                          }
                          max={
                            teamToDate ||
                            undefined
                          }
                        />

                        <DatePicker
                          label="To Date"
                          value={teamToDate}
                          onChange={
                            setTeamToDate
                          }
                          min={
                            teamFromDate ||
                            undefined
                          }
                        />
                      </div>

                      <RefreshIconButton
                        onClick={() =>
                          void loadEmployeeEntries()
                        }
                        loading={
                          entriesLoading
                        }
                      />
                    </div>
                  }
                />

                <SelectField
                  label="Employee"
                  required
                  className="max-w-md"
                  value={teamEmployeeEmail}
                  onChange={(v) => {
                    setTeamEmployeeEmail(v);
                    setEmployeeEntries([]);
                  }}
                  placeholder="Select employee"
                  options={employeeOptions}
                />

                {entriesLoading ? (
                  <WtLoaderCentered label="" />
                ) : !teamEmployeeEmail.trim() ? (
                  <EmptyState
                    title="Select an Employee"
                    description="Choose a team member to review their time log entries."
                    className="py-10"
                  />
                ) : !employeeEntries.length ? (
                  <EmptyState
                    title="No Time Log Entries"
                    description={
                      teamFromDate.trim() &&
                      teamToDate.trim()
                        ? "There are no entries for this employee during the selected dates."
                        : "There are no entries for this employee."
                    }
                    className="py-10"
                  />
                ) : (
                  <ScrollableTable
                    maxHeightClass="max-h-[min(65vh,600px)]"
                  >
                    <WtTable>
                      <TableHeader
                        className={
                          WT_STICKY_TABLE_HEAD_CLASS
                        }
                      >
                        <TableRow className="hover:bg-transparent">
                          <TableHead>
                            Date
                          </TableHead>

                          <TableHead>
                            Project
                          </TableHead>

                          <TableHead>
                            Task Category
                          </TableHead>

                          <TableHead>
                            Sub Category
                          </TableHead>

                          <TableHead>
                            Description
                          </TableHead>

                          <TableHead className="text-center">
                            Hours
                          </TableHead>

                          <TableHead className="text-center">
                            Status
                          </TableHead>

                          {canManagerApprove ? (
                            <TableHead className="text-center">
                              Approve / Reject
                            </TableHead>
                          ) : null}
                        </TableRow>
                      </TableHeader>

                      <TableBody>
                        {employeeEntries.map(
                          (entry) => {
                            const taskLabel =
                              TASK_CATEGORY_LABELS[
                                entry.task_category
                              ] ??
                              entry.task_category;

                            const isActionable =
                              canDecide(entry);

                            return (
                              <TableRow
                                key={entry.id}
                              >
                                <TableCell className="whitespace-nowrap tabular-nums">
                                  {formatDisplayDate(
                                    entry.log_date
                                  )}
                                </TableCell>

                                <TableCell className="whitespace-nowrap">
                                  {resolveTimelogProjectLabel(
                                    entry
                                  )}
                                </TableCell>

                                <TableCell className="whitespace-nowrap">
                                  {taskLabel}
                                </TableCell>

                                <TableCell className="whitespace-nowrap">
                                  {entry.sub_category ||
                                    "—"}
                                </TableCell>

                                <TableCell className="max-w-[240px]">
                                  <span
                                    className="line-clamp-3 whitespace-pre-wrap break-words"
                                    title={
                                      entry.description ||
                                      undefined
                                    }
                                  >
                                    {entry.description ||
                                      "—"}
                                  </span>
                                  <ApprovedVersion entry={entry} canDecide={isActionable} />
                                </TableCell>

                                <TableCell className="text-center tabular-nums">
                                  {entry.hours}h
                                </TableCell>

                                <TableCell className="text-center">
                                  <span
                                    className={entryStatusClass(
                                      entry.status
                                    )}
                                  >
                                    {formatUiStatusLabel(
                                      entry.status
                                    )}
                                  </span>

                                  {entry.manager_comment ? (
                                    <div
                                      className="text-[10px] text-wt-text-muted mt-0.5 max-w-[120px] truncate"
                                      title={
                                        entry.manager_comment
                                      }
                                    >
                                      {remarkLabel(entry.status)}{" "}
                                      {
                                        entry.manager_comment
                                      }
                                    </div>
                                  ) : null}
                                </TableCell>

                                {canManagerApprove ? (
                                  <TableCell className="text-center whitespace-nowrap">
                                    {isActionable ? (
                                      <div className="flex gap-1 justify-center">
                                        <Button
                                          type="button"
                                          variant="outline"
                                          size="xs"
                                          className="border-emerald-300 px-1.5 py-0.5 text-[10px] text-emerald-700 hover:bg-emerald-50 dark:border-emerald-800 dark:text-emerald-400 dark:hover:bg-emerald-500/10"
                                          onClick={() =>
                                            handleApproveEntry(
                                              entry.id
                                            )
                                          }
                                        >
                                          Approve
                                        </Button>

                                        <Button
                                          type="button"
                                          variant="destructive"
                                          size="xs"
                                          className="px-1.5 py-0.5 text-[10px]"
                                          onClick={() =>
                                            setRejectAction(
                                              {
                                                entryId:
                                                  entry.id,
                                              }
                                            )
                                          }
                                        >
                                          Reject
                                        </Button>
                                      </div>
                                    ) : (
                                      <span className="text-xs text-wt-text-muted">
                                        —
                                      </span>
                                    )}
                                  </TableCell>
                                ) : null}
                              </TableRow>
                            );
                          }
                        )}
                      </TableBody>
                    </WtTable>
                  </ScrollableTable>
                )}
              </div>
            ) : null}
          </div>
        </ContentCard>

        {isHrTeamView &&
        hrWeekDetail ? (
          <HrEmployeeTimelogWeekModal
            open
            employeeEmail={
              hrWeekDetail.email
            }
            employeeLabel={
              hrWeekDetail.label
            }
            weekStart={
              hrWeekDetail.weekStart
            }
            weekStarts={
              hrMonthlySummary.weekStarts
            }
            onWeekStartChange={(
              weekStart
            ) =>
              setHrWeekDetail((prev) =>
                prev
                  ? {
                      ...prev,
                      weekStart,
                    }
                  : prev
              )
            }
            onClose={() =>
              setHrWeekDetail(null)
            }
          />
        ) : null}

        <ApprovalRemarkModal
          open={rejectAction !== null}
          title="Reject Time Log entry"
          actionLabel="Reject"
          actionVariant="destructive"
          loading={actionLoading}
          remarkPlaceholder="Rejection reason (required)"
          onConfirm={
            handleRejectConfirm
          }
          onCancel={() => {
            if (!actionLoading) {
              setRejectAction(null);
            }
          }}
        />
      </DashboardPageShell>
    </OnboardingGate>
  );
}
