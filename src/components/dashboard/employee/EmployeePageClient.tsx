"use client";

import { Button } from "@/components/ui/button";
import { showErrorToast, showSuccessToast } from "@/lib/toast";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/context/AuthContext";
import { hrmsService } from "@/services/hrms.service";
import { toPagedRows } from "@/utils/apiRows";
import { formatActionErrorMessage, formatActionSuccessMessage } from "@/utils/actionToast";
import { RefreshIconButton } from "@/components/dashboard/ui/RefreshIconButton";
import {
  defaultInvitedEmployeesDateRange,
  filterInvitedRowsByCreatedAtRange,
  filterInvitedRowsByName,
  formatInvitedEmployeeTableRows,
  isResendableInvitedEmployeeRow,
  lastSevenDaysInvitedEmployeesDateRange,
} from "@/utils/dashboard/invitedEmployees";
import { compareApiDates, formatApiDateDisplay, parseApiDate } from "@/utils/apiDate";
import { createEmptyOnboardForm } from "@/utils/onboardFormState";
import { toUserFriendlyApiErrorMessage } from "@/utils/userFriendlyApiError";
import { DashboardPageShell } from "@/components/dashboard/DashboardPageShell";
import { MailCheck, UserRoundPlus } from "lucide-react";
import { OpsFigureStrip, OpsPanel, PeopleOpsHeader } from "@/components/dashboard/employee/PeopleOps";
import { HrOnboardForm } from "@/components/employee-onboarding/HrOnboardForm";
import { InvitedEmployeesTable } from "@/components/employee-onboarding/InvitedEmployeesTable";
import { OnboardingGate } from "@/components/dashboard/shared/OnboardingGate";
import { ApiDateField } from "@/components/dashboard/ui/forms";
import { SearchInput } from "@/components/dashboard/ui/SearchInput";
import { WtLoader } from "@/components/dashboard/ui/WtLoader";
import { TableRowsSkeleton } from "@/components/dashboard/ui/SectionSkeleton";
import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { defaultDashboardPathForRoles } from "@/constants/routes";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { useOnboardOptions } from "@/hooks/useOnboardOptions";
import { parseBandsList } from "@/utils/masters";
import { FALLBACK_ONBOARD_OPTIONS } from "@/utils/onboardFormOptions";
import { ApiError } from "@/api/error";

function invitedDateRangeError(from: string, to: string): string | null {
  const fromTrimmed = from.trim();
  const toTrimmed = to.trim();
  if (!fromTrimmed || !toTrimmed) {
    return "From date and To date are required.";
  }
  if (!parseApiDate(fromTrimmed)) {
    return "Please enter a valid from date in DD/MM/YYYY format.";
  }
  if (!parseApiDate(toTrimmed)) {
    return "Please enter a valid to date in DD/MM/YYYY format.";
  }
  if (compareApiDates(fromTrimmed, toTrimmed) > 0) {
    return "From date must be on or before To date.";
  }
  return null;
}

function isInsufficientRoleError(error: unknown): boolean {
  return (
    error instanceof ApiError &&
    error.status === 403 &&
    /insufficient role/i.test(error.message ?? "")
  );
}

export function EmployeePageClient() {
  const { user, refresh } = useAuth();
  const router = useRouter();
  const userRoles = user?.roles ?? [];
  const hasHrAccess = userRoles.includes("ROLE_HR") || userRoles.includes("ROLE_ADMIN");

  const [formSubmitting, setFormSubmitting] = useState(false);
  const [onboardForm, setOnboardForm] = useState(createEmptyOnboardForm);
  const [onboardFormKey, setOnboardFormKey] = useState(0);
  const [inviteOnboardingRows, setInviteOnboardingRows] = useState<
    Array<Record<string, unknown>>
  >([]);
  const [invitedListLoading, setInvitedListLoading] = useState(false);
  const [resendingInviteEmail, setResendingInviteEmail] = useState<string | null>(null);
  const [bulkResendingInvites, setBulkResendingInvites] = useState(false);
  const [invitedListFromDate, setInvitedListFromDate] = useState(
    () => defaultInvitedEmployeesDateRange().from
  );
  const [invitedListToDate, setInvitedListToDate] = useState(
    () => defaultInvitedEmployeesDateRange().to
  );
  const [invitedApiServerRange, setInvitedApiServerRange] = useState<{
    from: string;
    to: string;
  } | null>(null);
  const [invitedNameSearch, setInvitedNameSearch] = useState("");

  const debouncedInvitedNameSearch = useDebouncedValue(invitedNameSearch, 300);

  const invitedListFromDateRef = useRef(invitedListFromDate);
  const invitedListToDateRef = useRef(invitedListToDate);
  // Keep the latest value readable from callbacks; a ref must not be written while rendering.
  useEffect(() => {
    invitedListFromDateRef.current = invitedListFromDate;
    invitedListToDateRef.current = invitedListToDate;
  });

  const roleRetryRef = useRef(false);

  /**
   * HR-scoped onboarding calls can hit a 403 "Insufficient role" when the
   * browser holds a stale role snapshot (roles granted mid-session are only
   * picked up via /auth/me + an explicit refresh). On such a 403, refresh the
   * session once and retry the call before surfacing the error.
   */
  const runHrAction = useCallback(
    async (fn: () => Promise<void>) => {
      try {
        await fn();
        return;
      } catch (error) {
        if (!isInsufficientRoleError(error) || roleRetryRef.current) {
          throw error;
        }
        roleRetryRef.current = true;
        try {
          const freshUser = await refresh();
          if (freshUser) {
            await fn();
            return;
          }
        } finally {
          roleRetryRef.current = false;
        }
        throw error;
      }
    },
    [refresh]
  );

  const onboardOptionsQ = useOnboardOptions(hasHrAccess);
  const bandsQ = useQuery({
    queryKey: ["masters", "bands", onboardForm.user_type],
    enabled: hasHrAccess,
    staleTime: 30 * 60_000,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    queryFn: async () => {
      // Consultants are not assigned a band, but designation options are still
      // keyed by department + non-intern bands. Load the FULLTIME band set for
      // that lookup (API returns no bands for user_type=CONSULTANT).
      const userTypeForBands =
        onboardForm.user_type === "CONSULTANT"
          ? "FULLTIME"
          : onboardForm.user_type || undefined;
      const res = await hrmsService.getBands({
        userType: userTypeForBands,
      });
      return parseBandsList(res);
    },
  });

  const onboardOptions = onboardOptionsQ.data ?? FALLBACK_ONBOARD_OPTIONS;
  const onboardBands = bandsQ.data ?? [];
  const optionsLoading = !onboardOptionsQ.data || !bandsQ.data;

  useEffect(() => {
    if (!hasHrAccess || bandsQ.isLoading) return;
    if (bandsQ.isError) {
      showErrorToast(
        toUserFriendlyApiErrorMessage(
          bandsQ.error,
          bandsQ.error instanceof Error ? bandsQ.error.message : "Could not load bands."
        )
      );
      return;
    }
    if (bandsQ.isSuccess && !bandsQ.data.length) {
      showErrorToast(
        "No bands found. Restart the API (seeds bands on startup) or run alembic migrations."
      );
    }
  }, [hasHrAccess, bandsQ.isLoading, bandsQ.isError, bandsQ.isSuccess, bandsQ.data, bandsQ.error]);

  useEffect(() => {
    if (!user) return;
    if (!hasHrAccess) {
      router.replace(defaultDashboardPathForRoles(userRoles));
    }
  }, [user, hasHrAccess, userRoles, router]);

  async function runFormAction(label: string, fn: () => Promise<void>) {
    setFormSubmitting(true);
    try {
      await runHrAction(fn);
      showSuccessToast(formatActionSuccessMessage(label));
    } catch (error) {
      showErrorToast(
        toUserFriendlyApiErrorMessage(error, formatActionErrorMessage(label))
      );
    } finally {
      setFormSubmitting(false);
    }
  }

  const loadInviteOnboardingPreview = useCallback(
    async (range?: { from?: string; to?: string }) => {
      const from = (range?.from ?? invitedListFromDateRef.current).trim();
      const to = (range?.to ?? invitedListToDateRef.current).trim();
      const rangeError = invitedDateRangeError(from, to);
      if (rangeError) {
        throw new Error(rangeError);
      }

      setInvitedListLoading(true);
      try {
        await runHrAction(async () => {
          const res = await hrmsService.getInvitedUsers({
            fromDate: from,
            toDate: to,
            page: "0",
            size: "200",
          });
          const payload = ((res as { data?: unknown }).data ?? res) as Record<string, unknown>;
          const respFrom = formatApiDateDisplay(String(payload.from_date ?? "").trim());
          const respTo = formatApiDateDisplay(String(payload.to_date ?? "").trim());
          const rawRows = toPagedRows(payload.items ?? payload);
          const filteredRows = filterInvitedRowsByCreatedAtRange(rawRows, from, to);
          const serverRangeMismatch =
            Boolean(respFrom && respTo) && (respFrom !== from || respTo !== to);
          setInvitedApiServerRange(
            serverRangeMismatch ? { from: respFrom, to: respTo } : null
          );
          setInviteOnboardingRows(formatInvitedEmployeeTableRows(filteredRows));
        });
      } finally {
        setInvitedListLoading(false);
      }
    },
    [runHrAction]
  );

  const refreshInvitedList = useCallback(
    async (range?: { from?: string; to?: string }) => {
      const from = (range?.from ?? invitedListFromDateRef.current).trim();
      const to = (range?.to ?? invitedListToDateRef.current).trim();
      const rangeError = invitedDateRangeError(from, to);
      if (rangeError) {
        showErrorToast(rangeError);
        return;
      }
      try {
        await loadInviteOnboardingPreview(range);
      } catch (error) {
        showErrorToast(toUserFriendlyApiErrorMessage(error));
      }
    },
    [loadInviteOnboardingPreview]
  );

  const refreshInvitedListAfterCreate = useCallback(async () => {
    const from = invitedListFromDateRef.current.trim();
    const to = invitedListToDateRef.current.trim();
    if (invitedDateRangeError(from, to)) {
      const defaults = lastSevenDaysInvitedEmployeesDateRange();
      setInvitedListFromDate(defaults.from);
      setInvitedListToDate(defaults.to);
      try {
        await loadInviteOnboardingPreview(defaults);
      } catch {
        // Employee was created; list refresh failures should not hide success.
      }
      return;
    }
    try {
      await loadInviteOnboardingPreview();
    } catch {
      // Employee was created; list refresh failures should not hide success.
    }
  }, [loadInviteOnboardingPreview]);

  const resetOnboardForm = useCallback(() => {
    setOnboardForm(createEmptyOnboardForm());
    setOnboardFormKey((key) => key + 1);
  }, []);

  const handleOnboardFormError = useCallback((message: string) => {
    showErrorToast(message);
  }, []);

  const resendOnboardInvite = useCallback(
    (email: string) => {
      const normalized = email.trim().toLowerCase();
      if (!normalized) return;

      void (async () => {
        setResendingInviteEmail(normalized);
        try {
          await runHrAction(async () => {
            await hrmsService.resendOnboardInvite({ email: normalized });
          });
          showSuccessToast(
            "Invitation has been resent successfully.",
            `resend-invite-${normalized}`
          );
        } catch (error) {
          showErrorToast(
            toUserFriendlyApiErrorMessage(error, "Failed to resend onboarding invite.")
          );
        } finally {
          setResendingInviteEmail(null);
        }
      })();
    },
    [runHrAction]
  );

  const resendOnboardInvitesBulk = useCallback(async (emails: string[]) => {
    const unique = [
      ...new Set(emails.map((email) => email.trim().toLowerCase()).filter(Boolean)),
    ];
    if (!unique.length || bulkResendingInvites) return;

    setBulkResendingInvites(true);
    let sent = 0;
    let failed = 0;

    try {
      for (const email of unique) {
        setResendingInviteEmail(email);
        try {
          await runHrAction(async () => {
            await hrmsService.resendOnboardInvite({ email });
          });
          sent += 1;
        } catch {
          failed += 1;
        }
      }
    } finally {
      setResendingInviteEmail(null);
      setBulkResendingInvites(false);
    }

    if (failed === 0) {
      showSuccessToast(
        sent === 1
          ? "Invitation has been resent successfully."
          : `Invitations have been resent successfully to ${sent} employees.`
      );
      return;
    }
    if (sent === 0) {
      showErrorToast(
        `Failed to resend invites to ${failed} employee${failed === 1 ? "" : "s"}.`
      );
      return;
    }
    showErrorToast(
      `${sent} invite${sent === 1 ? "" : "s"} sent, ${failed} failed.`
    );
  }, [bulkResendingInvites, runHrAction]);

  useEffect(() => {
    if (!hasHrAccess) return;
    if (inviteOnboardingRows.length) return;
    void loadInviteOnboardingPreview().catch(() => {
      setInviteOnboardingRows([]);
    });
  }, [hasHrAccess, inviteOnboardingRows.length, loadInviteOnboardingPreview]);

  const filteredInviteRows = useMemo(
    () => filterInvitedRowsByName(inviteOnboardingRows, debouncedInvitedNameSearch),
    [inviteOnboardingRows, debouncedInvitedNameSearch]
  );

  const hasActiveNameSearch = Boolean(debouncedInvitedNameSearch.trim());
  const hasInvitedSourceRows = inviteOnboardingRows.length > 0;

  const awaitingCount = useMemo(
    () => inviteOnboardingRows.filter(isResendableInvitedEmployeeRow).length,
    [inviteOnboardingRows]
  );

  return (
    <DashboardPageShell>
      <OnboardingGate>
        {hasHrAccess ? (
          <div className="flex min-w-0 flex-col gap-6">
            <PeopleOpsHeader
              icon={UserRoundPlus}
              eyebrow="People operations"
              title="Onboarding"
              persona="HR"
              description="Create a new hire, send their invite, and follow everyone you invited until they finish self-service onboarding."
              stage="onboard"
            />

            <HrOnboardForm
              formKey={onboardFormKey}
              form={onboardForm}
              setForm={setOnboardForm}
              options={onboardOptions}
              bands={onboardBands}
              hasHrAccess={hasHrAccess}
              actionLoading={formSubmitting}
              optionsLoading={optionsLoading}
              runAction={runFormAction}
              onError={handleOnboardFormError}
              onSubmitSuccess={async () => {
                resetOnboardForm();
                await refreshInvitedListAfterCreate();
              }}
            />

            <section aria-labelledby="invited-employees-heading" className="flex min-w-0 flex-col gap-4">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h2
                    id="invited-employees-heading"
                    className="font-[family-name:var(--font-brand)] text-lg font-semibold tracking-tight text-wt-text"
                  >
                    Invited employees
                  </h2>
                  <p className="mt-0.5 text-sm text-wt-text-muted">
                    Everyone invited between {invitedListFromDate || "—"} and {invitedListToDate || "—"}.
                  </p>
                </div>
                <RefreshIconButton
                  onClick={() => void refreshInvitedList()}
                  loading={invitedListLoading}
                  label="Refresh Employees"
                />
              </div>

              <OpsFigureStrip
                loading={invitedListLoading && !hasInvitedSourceRows}
                items={[
                  { label: "Invited", value: inviteOnboardingRows.length, hint: "In the selected range", tone: "brand" },
                  {
                    label: "Awaiting employee",
                    value: awaitingCount,
                    hint: awaitingCount ? "Invite can be resent" : "Nobody is waiting",
                    tone: awaitingCount ? "warning" : "neutral",
                  },
                  {
                    label: "Moved on",
                    value: inviteOnboardingRows.length - awaitingCount,
                    hint: "Past the invite stage",
                    tone: "accent",
                  },
                ]}
              />

              <OpsPanel bodyClassName="space-y-4 p-0">
                <div className="flex flex-col gap-3 border-b border-wt-border px-5 py-4 lg:flex-row lg:items-end lg:justify-between">
                  <div className="w-full lg:max-w-sm">
                    <SearchInput
                      id="invited-employees-search"
                      value={invitedNameSearch}
                      onChange={setInvitedNameSearch}
                      placeholder="Search by employee name"
                      aria-label="Search invited employees by name"
                    />
                  </div>
                  <div className="flex flex-wrap items-end gap-2">
                    <ApiDateField
                      label="From Date"
                      value={invitedListFromDate}
                      onChange={setInvitedListFromDate}
                      className="w-40 shrink-0 max-sm:w-[calc(50%-0.25rem)]"
                    />
                    <ApiDateField
                      label="To Date"
                      value={invitedListToDate}
                      onChange={setInvitedListToDate}
                      className="w-40 shrink-0 max-sm:w-[calc(50%-0.25rem)]"
                    />
                    <Button
                      variant="brand"
                      type="button"
                      className="h-10 shrink-0 px-3 text-sm"
                      onMouseDown={(event) => {
                        // Avoid sticky mouse focus so no focus outline/glow remains after click.
                        if (event.button === 0) event.preventDefault();
                      }}
                      onClick={() => {
                        void refreshInvitedList({
                          from: invitedListFromDateRef.current,
                          to: invitedListToDateRef.current,
                        });
                      }}
                      disabled={invitedListLoading}
                    >
                      Apply Dates
                    </Button>
                    <Button
                      variant="outline"
                      type="button"
                      className="h-10 shrink-0 border-wt-border bg-wt-surface-1 px-3 text-sm font-medium text-wt-text shadow-sm hover:bg-wt-surface-2"
                      onMouseDown={(event) => {
                        if (event.button === 0) event.preventDefault();
                      }}
                      onClick={() => {
                        const { from, to } = lastSevenDaysInvitedEmployeesDateRange();
                        setInvitedListFromDate(from);
                        setInvitedListToDate(to);
                        void refreshInvitedList({ from, to });
                      }}
                      disabled={invitedListLoading}
                    >
                      Last 7 Days
                    </Button>
                  </div>
                </div>

                <div className="space-y-4 px-5 pb-5">
                  {invitedApiServerRange ? (
                    <p
                      className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-900 dark:text-amber-100"
                      role="status"
                    >
                      The server returned data for {invitedApiServerRange.from} —{" "}
                      {invitedApiServerRange.to} (fixed window). Rows shown are filtered to your
                      selected range ({invitedListFromDate} — {invitedListToDate}). Older invites may
                      be missing until the API honors{" "}
                      <code className="text-[11px]">fromDate</code> /{" "}
                      <code className="text-[11px]">toDate</code>.
                    </p>
                  ) : null}
                  {invitedListLoading && !filteredInviteRows.length ? (
                    <TableRowsSkeleton rows={8} columns={8} />
                  ) : !filteredInviteRows.length ? (
                    <EmptyState
                      icon={<MailCheck className="size-6" />}
                      title={
                        hasActiveNameSearch && hasInvitedSourceRows
                          ? "No invited employees match your search."
                          : "No invited employees in this date range."
                      }
                      description={
                        hasActiveNameSearch && hasInvitedSourceRows
                          ? "Try a different name or clear the search."
                          : "Widen the date range, or create a new hire above to send the first invite."
                      }
                    />
                  ) : (
                    <div className="relative">
                      {invitedListLoading ? (
                        <div className="absolute inset-0 z-10 flex items-center justify-center rounded-lg bg-wt-surface-1/60">
                          <WtLoader size="md" label="Loading invited employees" />
                        </div>
                      ) : null}
                      <InvitedEmployeesTable
                        rows={filteredInviteRows}
                        searchResetKey={debouncedInvitedNameSearch}
                        resendingEmail={resendingInviteEmail}
                        bulkResending={bulkResendingInvites}
                        onResendInvite={resendOnboardInvite}
                        onBulkResendInvite={resendOnboardInvitesBulk}
                      />
                    </div>
                  )}
                </div>
              </OpsPanel>
            </section>
          </div>
        ) : null}
      </OnboardingGate>
    </DashboardPageShell>
  );
}
