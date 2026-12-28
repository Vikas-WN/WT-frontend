import { endpoints } from "@/api/endpoints";
import { apiClient } from "@/api/httpClient";
import { compOffService } from "@/services/compOff.service";
import {
  calendarDaysInclusive,
  sameDayCompOffEarnDatesInUsageRange,
  sameDayCompOffUsageErrorMessage,
  sameDayOptionalLeaveEarnErrorMessage,
} from "@/utils/compOff";
import { updateOwnedUserRequest } from "@/utils/userRequest";

async function earnedOnTheseDates(fromDate: string, toDate: string): Promise<string[]> {
  const grants = await compOffService.getGrants();
  return sameDayCompOffEarnDatesInUsageRange(compOffService.parseGrantsResponse(grants), fromDate, toDate);
}

/** If the credits cannot be loaded, nothing is claimed here: the caller's own check or the server decides. */
async function earnedOnTheseDatesOrNone(fromDate: string, toDate: string): Promise<string[]> {
  try {
    return await earnedOnTheseDates(fromDate, toDate);
  } catch {
    return [];
  }
}

type CompOffUsage = {
  editingId: string;
  fromDate: string;
  toDate: string;
  comments: string;
  primaryManagers: string[];
  secondaryManagers: string[];
};

export const leaveRequestService = {
  /** An optional holiday cannot be taken on a day that earned a comp-off credit. */
  async checkOptionalLeave(fromDate: string, toDate: string): Promise<void> {
    const sameDay = await earnedOnTheseDatesOrNone(fromDate, toDate);
    if (sameDay.length) throw new Error(sameDayOptionalLeaveEarnErrorMessage(sameDay));
  },

  /** Sends a new leave request, or the changes to one that is still pending. */
  async save(payload: Record<string, unknown>, editingId: string): Promise<void> {
    if (editingId) await updateOwnedUserRequest(payload);
    else await apiClient.post(endpoints.userRequest.root, { contentType: "application/json", body: JSON.stringify(payload) });
  },

  /** Uses comp-off credits for these calendar days, after checking there are enough. */
  async saveCompOffUsage({ editingId, fromDate, toDate, comments, primaryManagers, secondaryManagers }: CompOffUsage): Promise<void> {
    const days = calendarDaysInclusive(fromDate, toDate);
    if (days < 1) throw new Error("Select at least one calendar day.");
    const available = await compOffService.resolveAvailableUnits(fromDate);
    if (!Number.isFinite(available) || available < days) {
      const sameDay = await earnedOnTheseDatesOrNone(fromDate, toDate);
      if (sameDay.length) throw new Error(sameDayCompOffUsageErrorMessage(sameDay));
    }
    if (!Number.isFinite(available) || available <= 0) {
      throw new Error("No approved comp-off credits available. Submit an earn request and get it approved before applying for usage.");
    }
    if (available < days) throw new Error(`Insufficient comp-off balance. Available: ${available}, requested: ${days} day(s).`);

    // The manager the person chose comes first: the backend honours manager_comp_off_email before the primary managers,
    // so one resolved from the project list would silently replace the choice.
    const manager = primaryManagers[0]?.trim().toLowerCase() || (await compOffService.resolveUsageManagerCompOffEmail()) || "";
    const request = { request_from_date: fromDate, request_to_date: toDate, request_type: "COMP_OFF" as const, comments };
    if (editingId) {
      await compOffService.updateRequest({
        user_request_id: Number(editingId),
        ...request,
        ...(manager ? { manager_comp_off_email: manager } : {}),
        primary_manager_emails: primaryManagers,
        secondary_manager_emails: secondaryManagers,
        primaryManagerEmails: primaryManagers,
        secondaryManagerEmails: secondaryManagers,
        is_half_day: false,
        isHalfDay: false,
      });
      return;
    }
    await compOffService.createUsageRequest({
      ...request,
      manager_comp_off_email: manager,
      primary_manager_emails: primaryManagers,
      secondary_manager_emails: secondaryManagers,
    });
  },
};
