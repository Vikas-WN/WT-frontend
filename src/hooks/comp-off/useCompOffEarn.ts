"use client";

import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useDashboardAction } from "@/components/dashboard/shared/useDashboardAction";
import { COMP_OFF_EARN_QUERY_KEYS as KEYS } from "@/constants/compOffEarn";
import { useAuth } from "@/context/AuthContext";
import { useCompOffCredits } from "@/hooks/comp-off/useCompOffCredits";
import { useRequestSend } from "@/hooks/requests/useRequestSend";
import { morphRequestIntoForm } from "@/lib/entryMorph";
import { showMissingFieldsToast } from "@/lib/toast";
import { compOffService } from "@/services/compOff.service";
import { loadCompOffProjectCatalog } from "@/services/compOffProjectCatalog.service";
import { formatApiDate, normalizeToApiDate } from "@/utils/apiDate";
import { isCompOffRequestType, isPendingRequestStatus, pickRowField, requestRowId, requestRowStatus } from "@/utils/compOff";
import { compOffEarnActionLabel } from "@/utils/compOffActionToast";
import { claimRows, type CompOffRow, creditsFromClaims, defaultClaimRange, EMPTY_EARN_FORM, type EarnForm, earnFormProblems, workedDateOf } from "@/utils/compOffEarn";
import { pickManagerEmailList } from "@/utils/leaveManagerDisplay";

const NO_ROWS: CompOffRow[] = [];

/** Claiming a comp-off credit for a day worked: the form, the credits, and the claims made so far. */
export function useCompOffEarn(enabled: boolean) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const email = String(user?.email ?? "").trim().toLowerCase();
  const { actionLoading, actionBusyLabel, runAction } = useDashboardAction();
  // Form state, the claim being edited, and the dates on the list.
  const [form, setForm] = useState<EarnForm>(EMPTY_EARN_FORM);
  const [editingId, setEditingId] = useState("");
  const [range, setRange] = useState(() => defaultClaimRange());

  const credits = useCompOffCredits(enabled);
  // Only the projects a person is allocated to: a claim needs a manager behind it.
  const projects = useQuery({ queryKey: KEYS.projects, enabled, staleTime: 300_000, queryFn: async () => (await loadCompOffProjectCatalog()).options });
  const from = range.from || defaultClaimRange().from;
  const to = range.to || defaultClaimRange().to;
  const claims = useQuery({
    queryKey: [...KEYS.requests, email, from, to],
    enabled: enabled && Boolean(email),
    queryFn: async () => {
      const rows = await compOffService.listEarnRequestRows({ fromDate: from, toDate: to, selfOnly: true });
      return claimRows(rows.filter((row) => isCompOffRequestType(row.request_type ?? row.requestType)));
    },
  });
  const rows = claims.data ?? NO_ROWS;
  const send = useRequestSend(rows, true);

  const reload = async () => {
    void queryClient.invalidateQueries({ queryKey: KEYS.credits });
    const result = await claims.refetch();
    if (result.error) throw result.error;
  };
  const reset = () => {
    setForm(EMPTY_EARN_FORM);
    setEditingId("");
  };

  const sendClaim = async () => {
    const problems = earnFormProblems(form, formatApiDate(new Date()));
    if (problems.length) {
      showMissingFieldsToast(problems, "submitting");
      throw new Error("Validation failed");
    }
    // A claim cannot be changed on the server: the pending one is withdrawn, then sent again with the new details.
    if (Number(editingId) > 0) await compOffService.cancelEarnRequest(Number(editingId));
    const workedDate = normalizeToApiDate(form.workedDate.trim());
    const projectCode = form.projectCode.trim();
    const comments = form.comments.trim();
    await compOffService.createEarnRequest({
      worked_date: workedDate,
      workedDate,
      project_code: projectCode,
      projectCode,
      work_description: comments,
      workDescription: comments,
      manager_emails: form.primaryManagers,
      managerEmails: form.primaryManagers,
      secondary_manager_emails: form.secondaryManagers,
      secondaryManagerEmails: form.secondaryManagers,
    });
    reset();
    // An edited claim arrives as a new one.
    send.sent();
    void reload().catch(() => undefined);
  };

  const edit = (row: CompOffRow) => {
    const requestId = requestRowId(row);
    if (!requestId || !isPendingRequestStatus(requestRowStatus(row))) return;
    void morphRequestIntoForm(requestId, () => {
      setEditingId(requestId);
      setForm({
        workedDate: workedDateOf(row) || "",
        projectCode: String(pickRowField(row, "project_code", "projectCode") ?? "").trim(),
        comments: String(pickRowField(row, "work_description", "workDescription", "comments", "comment") ?? "").trim(),
        primaryManagers: pickManagerEmailList(row, "primary"),
        secondaryManagers: pickManagerEmailList(row, "secondary"),
      });
    });
  };

  const withdraw = (requestId: string) =>
    void runAction(compOffEarnActionLabel("revoke"), async () => {
      const id = Number(requestId);
      if (!Number.isFinite(id) || id <= 0) throw new Error("Could not resolve request id for revoke.");
      try {
        await compOffService.cancelEarnRequest(id);
      } catch (error) {
        // It was decided meanwhile: show its real state with the message.
        await reload().catch(() => undefined);
        throw error;
      }
      if (editingId === requestId) reset();
      await reload();
    });

  return {
    form, setForm, editingId, reset, edit, withdraw,
    submit: () => {
      void runAction(compOffEarnActionLabel(editingId ? "update" : "submit"), sendClaim);
    },
    projects: projects.data ?? [],
    credits: { units: credits.data?.units ?? creditsFromClaims(rows), nextExpiry: credits.data?.nextExpiry ?? "", loading: credits.isLoading },
    rows,
    freshIds: send.freshIds,
    loading: claims.isFetching,
    failed: claims.isError,
    refresh: () => void runAction("Refresh", reload),
    retry: () => void claims.refetch(),
    range, setRange,
    busy: actionLoading,
    busyLabel: actionBusyLabel,
  };
}

export type CompOffEarn = ReturnType<typeof useCompOffEarn>;
