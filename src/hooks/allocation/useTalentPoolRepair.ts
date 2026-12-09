"use client";

import { useMutation } from "@tanstack/react-query";

import { ApiError } from "@/api/error";
import { notifyError } from "@/lib/notify";
import { hrmsService } from "@/services/hrms.service";
import type { TalentPoolRepairResult } from "@/types/talentPool";
import { toUserFriendlyApiErrorMessage } from "@/utils/userFriendlyApiError";

/** Find (dryRun) or fix people left at 100% talent pool on top of a project. */
export function useTalentPoolRepair() {
  return useMutation({
    mutationFn: async (dryRun: boolean): Promise<TalentPoolRepairResult> => {
      const res = await hrmsService.repairTalentPoolDoubleAllocation(dryRun);
      return (res as { data?: TalentPoolRepairResult }).data ?? (res as unknown as TalentPoolRepairResult);
    },
    onError: (error) =>
      notifyError(toUserFriendlyApiErrorMessage(error, error instanceof ApiError ? error.message : "Couldn't check the talent pool.")),
  });
}
