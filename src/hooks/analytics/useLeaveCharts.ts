"use client";

import { useMemo } from "react";

import { WEEKDAYS } from "@/constants/homeAnalytics";
import { LEAVE_ANALYTICS_COPY as COPY, LEAVE_BALANCE_TYPES, LEAVE_STATES, MONTHS } from "@/constants/homeLeaveCard";
import { useAuth } from "@/context/AuthContext";
import type { ChartFilters } from "@/hooks/analytics/useChartFilters";
import { useMyLeaveRequests } from "@/hooks/leave/useMyLeaveRequests";
import { useCompanyHolidays } from "@/hooks/timelog/useCompanyHolidays";
import { formatUserRequestTypeLabel } from "@/utils/actionToast";
import { groupFacts, matching, rank, sumOf } from "@/utils/analytics/crossFilter";
import { formatApiDate, parseApiDate } from "@/utils/apiDate";
import { leaveDaysOf, type LeaveDay } from "@/utils/home/leaveYear";
import { formatBalanceDays } from "@/utils/leaveRequestDisplay";
import { formatShortRange } from "@/utils/shortDateRange";
import { formatApiDate as isoDate } from "@/utils/timelog/weekDates";
import { requestFinalStatus } from "@/utils/userRequest";

const daysOf = (fact: LeaveDay) => fact.days;
const total = (facts: readonly LeaveDay[]) => sumOf(facts, daysOf);
const amount = (value: number) => formatBalanceDays(value).amount;
const inWords = (value: number) => `${amount(value)} ${formatBalanceDays(value).unit}`;

function nameOf(dimension: string, value: string): string {
  switch (dimension) {
    case "month": return MONTHS[Number(value)];
    case "weekday": return WEEKDAYS[Number(value)];
    case "state": return LEAVE_STATES.find(({ id }) => id === value)?.label ?? value;
    case "type": return formatUserRequestTypeLabel(value);
    default: return value;
  }
}

/** My leave this year, day by day, and everything its charts draw for what is picked. */
export function useLeaveCharts(today: Date, { filters }: ChartFilters) {
  const { user } = useAuth();
  const { mandatory } = useCompanyHolidays();
  const year = today.getFullYear();
  const query = useMyLeaveRequests(user?.email ?? "", true, formatApiDate(new Date(year, 0, 1)), formatApiDate(new Date(year, 11, 31)));

  const facts = useMemo(
    () => leaveDaysOf(query.rows, today, { types: LEAVE_BALANCE_TYPES, statusOf: requestFinalStatus, parseDate: parseApiDate, toKey: isoDate, holidays: new Set(Object.keys(mandatory)) }),
    [query.rows, today, mandatory]
  );

  const charts = useMemo(() => {
    const byMonth = groupFacts(matching(facts, filters, ["month"]), "month");
    const columns = MONTHS.map((name, index) => {
      const month = byMonth.get(String(index)) ?? [];
      const values = LEAVE_STATES.map(({ id }) => total(month.filter(({ dims }) => dims.state === id)));
      const parts = LEAVE_STATES.flatMap(({ label }, state) => (values[state] > 0 ? [`${label} ${amount(values[state])}`] : []));
      return { id: String(index), label: name.slice(0, 3), shortLabel: name[0], total: amount(total(month)), detail: `${name}: ${inWords(total(month))}${parts.length ? ` (${parts.join(", ")})` : ""}`, values };
    });
    const bars = (dimension: string) => {
      const ranked = rank(matching(facts, filters, [dimension]), dimension, daysOf);
      const most = ranked[0]?.total ?? 1;
      return ranked.map(({ value, total: days, share }) => ({ id: value, label: nameOf(dimension, value), value: COPY.value(inWords(days), share), percent: (days / most) * 100 }));
    };
    // One row per request and state, newest first: a request over two months can be used in one and booked in the next.
    const rows = [...groupFacts(matching(facts, filters), "request").values()]
      .flatMap((request) => [...groupFacts(request, "state").values()])
      .sort((a, b) => b[0].date.localeCompare(a[0].date))
      .map((days) => [
        formatShortRange(new Date(`${days[0].date}T00:00:00`), new Date(`${days[days.length - 1].date}T00:00:00`)),
        amount(total(days)),
        nameOf("type", days[0].dims.type),
        nameOf("state", days[0].dims.state),
      ]);
    const inState = (state: string) => total(facts.filter(({ dims }) => dims.state === state));
    return { columns, bars, rows, used: inState("USED"), booked: inState("BOOKED"), waiting: inState("WAITING") };
  }, [facts, filters]);

  return { query, year, isEmpty: facts.length === 0, nameOf, ...charts };
}
