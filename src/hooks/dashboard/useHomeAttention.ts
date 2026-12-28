"use client";

import { useMemo } from "react";

import { HOME_ATTENTION_COPY as COPY } from "@/constants/homeAttention";
import { DASHBOARD_ROUTES } from "@/constants/routes";
import type { HomeUpdate } from "@/hooks/dashboard/useHomeUpdates";
import { useMissingHours } from "@/hooks/dashboard/useMissingHours";
import { useOverworkAlerts } from "@/hooks/overwork/useOverworkAlerts";
import { parseApiDate } from "@/utils/apiDate";
import { formatEventRange } from "@/utils/eventTime";
import { formatShortRange } from "@/utils/shortDateRange";
import { formatApiDate as isoDate } from "@/utils/timelog/weekDates";
import type { MissingKind } from "@/utils/home/missingHours";

export type AttentionKind = "hours" | "training" | "overwork" | "form" | "event";

export interface AttentionItem {
  key: string;
  kind: AttentionKind;
  title: string;
  detail: string;
  /** Past its date: shown with the word "Overdue". */
  overdue?: boolean;
  action: string;
  href: string;
}

const DAYS_NAMED = 3;
const DAY_FORMAT = new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short" });

const HOURS_COPY: Record<MissingKind, { title: (days: number) => string; action: string }> = {
  rejected: { title: COPY.rejectedTitle, action: COPY.rejectedAction },
  missing: { title: COPY.missingTitle, action: COPY.missingAction },
  draft: { title: COPY.draftTitle, action: COPY.draftAction },
};
const HOURS_ORDER: readonly MissingKind[] = ["rejected", "missing", "draft"];

/** "9 Jan", from the API's dd/mm/yyyy. */
const shortDay = (value: string) => {
  const date = parseApiDate(value);
  return date ? formatShortRange(date, date) : value;
};

const nameDays = (days: readonly Date[]) =>
  days.slice(0, DAYS_NAMED).map((day) => DAY_FORMAT.format(day)).join(", ") + (days.length > DAYS_NAMED ? COPY.moreDays(days.length - DAYS_NAMED) : "");

/** Everything on Home that has a next step for this person, most urgent first. Approvals have a card of their own. */
export function useHomeAttention({ today, onProject, isApprover, overdueTrainings, updates }: { today: Date; onProject: boolean; isApprover: boolean; overdueTrainings: number; updates: readonly HomeUpdate[] }): AttentionItem[] {
  const missing = useMissingHours(onProject, today);
  const overwork = useOverworkAlerts(isApprover).data;

  return useMemo(() => {
    const items: AttentionItem[] = [];
    if (overdueTrainings > 0) items.push({ key: "training", kind: "training", title: COPY.trainingTitle(overdueTrainings), detail: "", overdue: true, action: COPY.trainingAction, href: DASHBOARD_ROUTES.learning });

    const forms = updates.flatMap((update) => (update.kind === "form" ? [update.form] : []));
    const formItems = forms.map((form): AttentionItem => ({
      key: `form-${form.id}`,
      kind: "form",
      title: form.title,
      detail: form.overdue ? COPY.formOverdue(form.due_date && shortDay(form.due_date)) : form.due_date ? COPY.formDue(shortDay(form.due_date)) : COPY.formFrom(form.created_by.name),
      overdue: form.overdue,
      action: COPY.formAction,
      href: `${DASHBOARD_ROUTES.forms}?formId=${form.id}`,
    }));
    items.push(...formItems.filter((item) => item.overdue));

    for (const kind of HOURS_ORDER) {
      const days = missing?.[kind] ?? [];
      if (days.length === 0) continue;
      items.push({ key: `hours-${kind}`, kind: "hours", title: HOURS_COPY[kind].title(days.length), detail: nameDays(days), action: HOURS_COPY[kind].action, href: `${DASHBOARD_ROUTES.timelog}?date=${isoDate(days[0])}` });
    }
    for (const alert of overwork ?? []) {
      if (alert.status !== "open") continue;
      items.push({ key: `overwork-${alert.id}`, kind: "overwork", title: COPY.overworkTitle(alert.employee_name), detail: COPY.overworkDetail(alert.limit_hours, alert.weeks.length), action: COPY.overworkAction, href: `${DASHBOARD_ROUTES.timelog}?overwork=${alert.id}` });
    }
    items.push(...formItems.filter((item) => !item.overdue));
    for (const update of updates) {
      if (update.kind !== "event") continue;
      const { event } = update;
      if (!event.invited || event.my_response !== null || !event.rsvp_open) continue;
      items.push({ key: `event-${event.id}`, kind: "event", title: event.title, detail: formatEventRange(event.start_time, event.end_time), action: COPY.eventAction, href: `${DASHBOARD_ROUTES.events}?eventId=${event.id}` });
    }
    return items;
  }, [missing, overdueTrainings, overwork, updates]);
}
