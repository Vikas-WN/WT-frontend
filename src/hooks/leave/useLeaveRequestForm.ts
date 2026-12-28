"use client";

import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import type { RunLeaveAction } from "@/hooks/leave/useLeaveAction";
import { useLeaveAttachmentRequirement } from "@/hooks/leave/useLeaveAttachmentRequirement";
import { useMyLeaveBalance } from "@/hooks/leave/useMyLeaveBalance";
import type { useRequestSend } from "@/hooks/requests/useRequestSend";
import { useSelfProfile } from "@/hooks/useSelfProfile";
import { morphRequestIntoForm } from "@/lib/entryMorph";
import { showErrorToast, showMissingFieldsToast } from "@/lib/toast";
import { hrmsService } from "@/services/hrms.service";
import { leaveAttachmentService } from "@/services/leaveAttachment.service";
import { leaveRequestService } from "@/services/leaveRequest.service";
import type { LeaveRow } from "@/services/teamLeaveRequests.service";
import { normalizeUserRequestType, USER_REQUEST_TYPE_SELECT_OPTIONS, userRequestActionLabel } from "@/utils/actionToast";
import { toPagedRows } from "@/utils/apiRows";
import { normalizeCompOffRequestType } from "@/utils/compOff";
import { activeAllocationsRequireClientApproval } from "@/utils/leaveAllocations";
import { leaveAttachmentRequired } from "@/utils/leaveAttachmentRules";
import { pickManagerEmailList } from "@/utils/leaveManagerDisplay";
import { createDefaultLeaveRequestForm } from "@/utils/leaveRequestForm";
import { buildUserRequestBody } from "@/utils/leaveRequestPayload";
import { checkLeaveRequest } from "@/utils/leaveRequestValidation";
import { isEmployeeEditableUserRequest, resolveUserRequestId } from "@/utils/userRequest";
import { MY_LEAVE_FORM_ALLOCATIONS_QUERY_KEY } from "@/constants/leaveQueryKeys";

const NO_ALLOCATIONS: LeaveRow[] = [];

function focusField(id: string) {
  setTimeout(() => {
    const field = document.getElementById(id);
    field?.scrollIntoView({ behavior: "smooth", block: "center" });
    field?.focus({ preventScroll: true });
  }, 100);
}

type Params = {
  active: boolean;
  userEmail: string;
  runAction: RunLeaveAction;
  send: ReturnType<typeof useRequestSend>;
  reloadRequests: () => Promise<void>;
};

/** The leave request being written or edited: its values, the rules that apply to this person, and sending it. */
export function useLeaveRequestForm({ active, userEmail, runAction, send, reloadRequests }: Params) {
  // Form state: the draft lives here so it survives a look at the Comp-off tab.
  const [values, setValues] = useState(createDefaultLeaveRequestForm);
  const [managers, setManagers] = useState<string[] | null>(null);
  const [secondaryManagers, setSecondaryManagers] = useState<string[]>([]);
  const [editingId, setEditingId] = useState("");
  const [attachment, setAttachment] = useState<File | null>(null);

  const { data: balance } = useMyLeaveBalance({ enabled: active });
  const { data: profile } = useSelfProfile(active);
  const requirement = useLeaveAttachmentRequirement();
  // The allocations decide whether the client's approval has to be confirmed.
  const allocations = useQuery({
    queryKey: [...MY_LEAVE_FORM_ALLOCATIONS_QUERY_KEY, userEmail],
    enabled: active && Boolean(userEmail),
    retry: false,
    queryFn: async () => {
      const response = await hrmsService.getMyAllocations();
      return toPagedRows(response.data ?? response);
    },
  });

  // Until someone is chosen, a new request goes to the reporting manager.
  const reportingManager = String(profile?.reporting_manager ?? "").trim().toLowerCase();
  const suggestedManagers = useMemo(() => (reportingManager.includes("@") ? [reportingManager] : []), [reportingManager]);
  const primaryManagers = managers ?? suggestedManagers;

  const attachmentRequired = leaveAttachmentRequired(requirement.data, values.request_type);
  const requiresClientApproval = activeAllocationsRequireClientApproval(allocations.data ?? NO_ALLOCATIONS);
  const type = normalizeUserRequestType(values.request_type);

  // Comp Off is offered only with usable credits, or while editing such a request.
  const credits = Number(balance?.comp_off_balance ?? 0);
  const offersCompOff = (Number.isFinite(credits) && credits > 0) || type === "COMP_OFF";
  const typeOptions = useMemo(() => {
    const base = USER_REQUEST_TYPE_SELECT_OPTIONS.filter((option) => option.value !== "WFH");
    return offersCompOff ? [...base, { value: "COMP_OFF" as const, label: "Comp Off" }] : base;
  }, [offersCompOff]);

  const reset = () => {
    setValues(createDefaultLeaveRequestForm());
    setAttachment(null);
    setManagers(null);
    setSecondaryManagers([]);
    setEditingId("");
  };

  const sendRequest = async () => {
    const check = checkLeaveRequest(values, {
      requiresClientApproval,
      attachmentRequired,
      hasAttachment: Boolean(attachment || values.reference_file_url),
      primaryManagers,
      secondaryManagers,
    });
    if (check.missing.length) {
      showMissingFieldsToast(check.missing, editingId ? "updating" : "submitting");
      if (check.firstFieldId) focusField(check.firstFieldId);
      return false;
    }
    const { fromDate, toDate, comments, isLeaveOrOptional } = check;

    if (normalizeCompOffRequestType(values.request_type) === "COMP_OFF") {
      await leaveRequestService.saveCompOffUsage({ editingId, fromDate, toDate, comments, primaryManagers, secondaryManagers });
    } else {
      if (check.type === "OPTIONAL") await leaveRequestService.checkOptionalLeave(fromDate, toDate);
      // The client's approval email is uploaded first; the request then names it.
      let referenceFileUrl = values.reference_file_url ?? null;
      if (attachment && attachmentRequired) referenceFileUrl = (await leaveAttachmentService.upload(attachment)).reference_file_url;
      const payload = buildUserRequestBody(
        {
          request_from_date: fromDate,
          request_to_date: toDate,
          request_type: values.request_type,
          comments,
          is_half_day: values.is_half_day,
          half_day_first: isLeaveOrOptional ? values.half_day_first : false,
          half_day_last: isLeaveOrOptional ? values.half_day_last : false,
          reference_file_url: referenceFileUrl,
          client_approval: check.needsClientApproval ? values.client_approval : undefined,
          selected_manager_emails: isLeaveOrOptional ? primaryManagers : undefined,
          secondary_manager_emails: isLeaveOrOptional && secondaryManagers.length ? secondaryManagers : undefined,
        },
        editingId ? { userRequestId: Number(editingId) } : {}
      );
      await leaveRequestService.save(payload, editingId);
    }
    reset();
    send.sent(editingId);
    // The request is in; the list catches up behind it, and a failed refresh is not a failed request.
    void reloadRequests().catch(() => undefined);
  };

  const submit = () => {
    void runAction(userRequestActionLabel(values.request_type, editingId ? "update" : "submit"), sendRequest);
  };

  const edit = (row: LeaveRow) => {
    if (!isEmployeeEditableUserRequest(row)) {
      showErrorToast("Only pending requests can be edited.");
      return;
    }
    const requestId = resolveUserRequestId(row);
    if (!requestId) {
      showErrorToast("Could not resolve request id for editing.");
      return;
    }
    void morphRequestIntoForm(requestId, () => {
      setValues({
        request_from_date: String(row.request_from_date ?? row.requestFromDate ?? ""),
        request_to_date: String(row.request_to_date ?? row.requestToDate ?? ""),
        request_type: String(row.request_type ?? row.requestType ?? "LEAVE"),
        comments: String(row.comments ?? ""),
        is_half_day: Boolean(row.is_half_day ?? row.isHalfDay ?? false),
        half_day_first: Boolean(row.half_day_first ?? row.halfDayFirst ?? false),
        half_day_last: Boolean(row.half_day_last ?? row.halfDayLast ?? false),
        client_approval: false,
        reference_file_url: String(row.reference_file_url ?? row.referenceFileUrl ?? "").trim() || null,
      });
      setAttachment(null);
      setManagers(pickManagerEmailList(row, "primary"));
      setSecondaryManagers(pickManagerEmailList(row, "secondary"));
      setEditingId(requestId);
    });
  };

  return {
    values, setValues, type, typeOptions, editingId,
    primaryManagers, setPrimaryManagers: setManagers, secondaryManagers, setSecondaryManagers,
    attachment, setAttachment, attachmentRequired, requiresClientApproval,
    rulesLoading: allocations.isLoading,
    submit, edit, reset,
  };
}

export type LeaveFormModel = ReturnType<typeof useLeaveRequestForm>;
