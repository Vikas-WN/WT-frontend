"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import {
  EDIT_LAST_WORKING_DAY_COPY,
  OFFBOARDING_DEPENDENT_QUERY_KEYS,
  OFFBOARDING_QUERY_KEY,
} from "@/constants/offboarding";
import { notifyError, notifySuccess } from "@/lib/notify";
import { hrmsService } from "@/services/hrms.service";
import type { OffboardAttritionRecord } from "@/types/offboard";
import { formatApiDateDisplay } from "@/utils/apiDate";
import { toUserFriendlyApiErrorMessage } from "@/utils/userFriendlyApiError";

export type EditOffboardLastWorkingDayInput = {
  empId: string;
  employeeName: string;
  lastWorkingDay: string;
};

/**
 * Save a new Last Working Day for an offboarded employee. The backend may also flip
 * their status (Inactive ↔ Serving Notice), so every list/profile that shows the
 * employee is refreshed, not just the offboarding table.
 */
export function useEditOffboardLastWorkingDay(onSaved?: () => void) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ empId, lastWorkingDay }: EditOffboardLastWorkingDayInput) => {
      const res = await hrmsService.updateOffboardLastWorkingDay(empId, {
        last_working_day: lastWorkingDay,
      });
      const record: OffboardAttritionRecord | null = res.data ?? null;
      return record;
    },
    onSuccess: async (record, input) => {
      const savedDate = formatApiDateDisplay(record?.last_working_day ?? input.lastWorkingDay);
      notifySuccess(EDIT_LAST_WORKING_DAY_COPY.success(input.employeeName, savedDate));
      onSaved?.();
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: OFFBOARDING_QUERY_KEY }),
        ...OFFBOARDING_DEPENDENT_QUERY_KEYS.map((queryKey) =>
          queryClient.invalidateQueries({ queryKey })
        ),
      ]);
    },
    onError: (error) =>
      notifyError(toUserFriendlyApiErrorMessage(error, EDIT_LAST_WORKING_DAY_COPY.errorFallback)),
  });
}
