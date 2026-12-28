"use client";

import { useQuery } from "@tanstack/react-query";
import { COMP_OFF_EARN_QUERY_KEYS } from "@/constants/compOffEarn";
import { compOffService } from "@/services/compOff.service";
import { hrmsService } from "@/services/hrms.service";
import type { CompOffGrant } from "@/types/compOff";
import { formatApiDate, normalizeToApiDate } from "@/utils/apiDate";
import { remainingCreditUnitsFromGrants, sortGrantsFifo } from "@/utils/compOff";
import { nextCreditExpiry } from "@/utils/compOffEarn";

const settled = <T,>(result: PromiseSettledResult<T>) => (result.status === "fulfilled" ? result.value : null);

async function loadCredits() {
  const today = formatApiDate(new Date());
  const [balanceResult, grantsResult] = await Promise.allSettled([compOffService.getBalance(today), compOffService.getGrants()]);
  const balanceResponse = settled(balanceResult);
  const grantsResponse = settled(grantsResult);
  const balance = balanceResponse ? compOffService.parseBalanceResponse(balanceResponse) : null;
  const grants: CompOffGrant[] = grantsResponse ? sortGrantsFifo(compOffService.parseGrantsResponse(grantsResponse)) : [];
  const asOf = String(balance?.as_of_date ?? balance?.asOfDate ?? today).trim() || today;

  // The usable units come first (after what is reserved), so this never shows credits that sending a request would refuse.
  const usable = Number(balance?.usable_units ?? balance?.usableUnits ?? balance?.available_units ?? balance?.availableUnits);
  let units: number | null = Number.isFinite(usable) ? usable : null;
  if (units === null && grants.length) units = remainingCreditUnitsFromGrants(grants, today);
  if (units === null) {
    const profileBalance = Number((await hrmsService.getMyLeaveBalance().catch(() => null))?.data?.comp_off_balance);
    if (Number.isFinite(profileBalance)) units = profileBalance;
  }
  return { units, nextExpiry: nextCreditExpiry(grants, normalizeToApiDate(asOf) || asOf) };
}

/** How many comp-off days a person has, and when the first of them runs out. `units` is null when nobody could say. */
export function useCompOffCredits(enabled: boolean) {
  return useQuery({ queryKey: COMP_OFF_EARN_QUERY_KEYS.credits, enabled, queryFn: loadCredits });
}
