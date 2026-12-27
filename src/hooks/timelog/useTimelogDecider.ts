import { useCallback } from "react";
import { useAuth } from "@/context/AuthContext";
import type { DayTimelogEntry } from "@/hooks/timelog/useDayTimelog.types";
import { canDecideTimelog } from "@/utils/timelog/employeeEditability";

/** Whether to offer this person Approve and Reject on an entry. The API makes the real check. */
export function useTimelogDecider(): (entry: DayTimelogEntry) => boolean {
  const { user } = useAuth();
  const roles = user?.roles;
  return useCallback((entry) => canDecideTimelog(entry, roles ?? []), [roles]);
}
