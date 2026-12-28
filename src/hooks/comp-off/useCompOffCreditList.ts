"use client";

import { useQuery } from "@tanstack/react-query";
import { compOffService } from "@/services/compOff.service";

export interface CompOffCredit {
  workedDate: string;
  expiryDate: string;
  daysUntilExpiry: number;
  status: string;
  projectName: string;
}

const COMP_OFF_CREDIT_LIST_QUERY_KEY = ["comp-off", "credit-list"] as const;

function toCredit(row: Record<string, unknown>): CompOffCredit {
  const code = String(row.project_code ?? row.projectCode ?? "").trim();
  const name = String(row.project_name ?? row.projectName ?? "").trim();
  return {
    workedDate: String(row.worked_date ?? row.workedDate ?? ""),
    expiryDate: String(row.expiry_date ?? row.expiryDate ?? ""),
    daysUntilExpiry: Number(row.days_until_expiry ?? row.daysUntilExpiry ?? 0),
    status: String(row.status ?? "PENDING"),
    projectName: name || code || "—",
  };
}

/** The person's own comp-off credits with their expiry, read afresh each time the panel opens. */
export function useCompOffCreditList(open: boolean) {
  return useQuery({
    queryKey: COMP_OFF_CREDIT_LIST_QUERY_KEY,
    queryFn: async () => compOffService.parseExpiryResponse(await compOffService.getExpiry()).rows.map((row) => toCredit(row as Record<string, unknown>)),
    enabled: open,
    staleTime: 0,
  });
}
