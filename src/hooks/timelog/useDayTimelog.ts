"use client";
import { DEFAULT_MAX_ENTRY_HOURS } from "@/utils/timelog/entryTimes";

import { useCallback, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { hrmsService } from "@/services/hrms.service";
import { useAuth } from "@/context/AuthContext";
import { useMyLeaveRequests } from "@/hooks/leave/useMyLeaveRequests";
import { formatApiDate as formatApiDateDmy, parseApiDate } from "@/utils/apiDate";
import { requestFinalStatus } from "@/utils/userRequest";
import { LEAVE_DAY_LABEL, leaveLabelsByDate } from "@/utils/timelog/leaveDays";
import { usualHours } from "@/utils/timelog/weekProgress";
import { ApiError } from "@/api/error";
import { showErrorToast, showSuccessToast } from "@/lib/toast";
import { toUserFriendlyApiErrorMessage } from "@/utils/userFriendlyApiError";
import { formatApiDate, parseTimelogDate, toIsoDateKey } from "@/utils/timelog/weekDates";
import {
  projectOptionsFromPayload,
  normalizeTimelogOptionsPayload,
} from "@/utils/timelog/categories";
import { normalizeDayTimelogEntries } from "@/utils/timelog/normalizeWeekSnapshot";
import type {
  DayTimelogEntry,
  DayTimelogEntryForm,
  CalendarMonth,
  CalendarDayInfo,
} from "./useDayTimelog.types";
import { buildTimelogEntryPayload, primaryManagerEmailsFromEntries } from "@/utils/timelog/entryManager";
import { validateTimelogHours } from "@/utils/timelog/hoursValidation";
import { hoursBetween, validateEntryTimes } from "@/utils/timelog/entryTimes";
import { isApprovedCorrection, isEmployeeTimelogEditable, isRejectedTimelog, isTimelogDraft } from "@/utils/timelog/employeeEditability";
import { morphIntoCard, morphIntoForm } from "@/lib/entryMorph";
import { useSubmitWave } from "@/hooks/timelog/useSubmitWave";
import { ADD_TIME_COPY } from "@/constants/addTimelog";
import { useCompanyHolidays, type CompanyHolidays } from "@/hooks/timelog/useCompanyHolidays";

const DAYS_OF_WEEK = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

type ApiTimelogList = { items: DayTimelogEntry[]; total: number };

function parseApiEnvelope<T>(response: unknown): T {
  return ((response as { data?: T }).data ?? response) as T;
}

function summarizeDayEntries(entries: DayTimelogEntry[]) {
  const byStatus = (status: string) => entries.filter((e) => e.status.toUpperCase() === status);
  const hoursOf = (rows: DayTimelogEntry[]) => Number(rows.reduce((total, entry) => total + entry.hours, 0).toFixed(2));
  const approved = byStatus("APPROVED");
  const pending = byStatus("SUBMITTED");
  return {
    totalHours: hoursOf([...approved, ...pending]),
    entryCount: approved.length + pending.length,
    approvedHours: hoursOf(approved),
    approvedCount: approved.length,
    pendingHours: hoursOf(pending),
    pendingCount: pending.length,
    draftCount: byStatus("DRAFT").length,
    draftHours: hoursOf(byStatus("DRAFT")),
    rejectedCount: entries.filter((e) => e.status.toUpperCase() === "REJECTED").length,
  };
}

function usualHoursOn(date: Date, leaveLabel: string | undefined, holidayName: string | undefined, joinedOn: Date | null) {
  const leave = !leaveLabel ? null : leaveLabel === LEAVE_DAY_LABEL ? "full" : "half";
  return usualHours({ date, onHoliday: Boolean(holidayName), leave, joinedOn });
}

function buildCalendarMonth(
  year: number,
  month: number,
  entriesByDate: Record<string, DayTimelogEntry[]>,
  leaveByDate: Record<string, string> = {},
  wfhByDate: Record<string, string> = {},
  holidays: CompanyHolidays = { mandatory: {}, optional: {} },
  joinedOn: Date | null = null,
): CalendarMonth {
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const startPad = firstDay.getDay();
  const daysInMonth = lastDay.getDate();
  const today = new Date();
  const todayKey = formatApiDate(today);
  const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const days: CalendarDayInfo[] = [];

  const pushDay = (d: Date, isCurrentMonth: boolean) => {
    const dateKey = formatApiDate(d);
    const dayEntries = entriesByDate[dateKey] ?? [];
    days.push({
      date: d,
      dateKey,
      day: d.getDate(),
      isCurrentMonth,
      isToday: dateKey === todayKey,
      isFuture: d > todayStart,
      wfh: Boolean(wfhByDate[dateKey]),
      leave: leaveByDate[dateKey] ? { label: leaveByDate[dateKey] } : null,
      holiday: holidays.mandatory[dateKey]
        ? { name: holidays.mandatory[dateKey], optional: false }
        : holidays.optional[dateKey] ? { name: holidays.optional[dateKey], optional: true } : null,
      usualHours: usualHoursOn(d, leaveByDate[dateKey], holidays.mandatory[dateKey], joinedOn),
      ...summarizeDayEntries(dayEntries),
    });
  };

  for (let i = 0; i < startPad; i++) {
    pushDay(new Date(year, month, i - startPad + 1), false);
  }
  for (let i = 1; i <= daysInMonth; i++) {
    pushDay(new Date(year, month, i), true);
  }
  const remaining = 42 - days.length;
  for (let i = 1; i <= remaining; i++) {
    pushDay(new Date(year, month + 1, i), false);
  }

  return { year, month, days };
}

export { DAYS_OF_WEEK, MONTHS, buildCalendarMonth };

export function useDayTimelog() {
  const today = useMemo(() => new Date(), []);
  const todayKey = useMemo(() => formatApiDate(today), [today]);
  // A Timelog Approved/Rejected notification deep-links here with ?date=<log
  // date> (see resolveNotificationHref) so the employee lands on the actual
  // day the notification is about, not always the current month/today.
  const searchParams = useSearchParams();
  const deepLinkedDate = useMemo(() => {
    const raw = searchParams.get("date");
    if (!raw) return null;
    return parseTimelogDate(raw);
  }, [searchParams]);
  const [viewYear, setViewYear] = useState(() => (deepLinkedDate ?? today).getFullYear());
  const [viewMonth, setViewMonth] = useState(() => (deepLinkedDate ?? today).getMonth());
  const [selectedDate, setSelectedDate] = useState<string | null>(() =>
    deepLinkedDate ? formatApiDate(deepLinkedDate) : todayKey
  );
  // Re-apply when the linked date changes while this page is already open
  // (Next.js keeps the component mounted across same-page navigations, so the
  // initial-state defaults above only ever saw the first link).
  const deepLinkedKey = deepLinkedDate ? formatApiDate(deepLinkedDate) : null;
  const [appliedLinkKey, setAppliedLinkKey] = useState<string | null>(deepLinkedKey);
  if (deepLinkedDate && deepLinkedKey !== appliedLinkKey) {
    setAppliedLinkKey(deepLinkedKey);
    setViewYear(deepLinkedDate.getFullYear());
    setViewMonth(deepLinkedDate.getMonth());
    setSelectedDate(deepLinkedKey);
  }
  const [actionLoading, setActionLoading] = useState(false);
  const [showEntryForm, setShowEntryForm] = useState(false);
  const [editingEntry, setEditingEntry] = useState<DayTimelogEntry | null>(null);
  const [tablePage, setTablePage] = useState(0);
  const TABLE_PAGE_SIZE = 20;
  const queryClient = useQueryClient();

  const monthStart = useMemo(() => {
    const d = new Date(viewYear, viewMonth, 1);
    const start = new Date(d);
    start.setDate(start.getDate() - start.getDay());
    return start;
  }, [viewYear, viewMonth]);

  const monthEnd = useMemo(() => {
    const d = new Date(viewYear, viewMonth, 1);
    const end = new Date(viewYear, viewMonth + 1, 0);
    const remaining = 42 - (end.getDate() + d.getDay() - 1);
    end.setDate(end.getDate() + Math.max(0, remaining));
    return end;
  }, [viewYear, viewMonth]);

  const optionsQuery = useQuery({
    queryKey: ["timelog-options"],
    staleTime: 5 * 60 * 1000,
    queryFn: async () => {
      const res = await hrmsService.getTimelogOptions();
      return normalizeTimelogOptionsPayload(res);
    },
  });

  const logsQuery = useQuery({
    queryKey: ["day-timelog-logs", formatApiDate(monthStart), formatApiDate(monthEnd)],
    staleTime: 30 * 1000,
    queryFn: async () => {
      const res = await hrmsService.getTimelogs({ page: "0", size: "200" });
      const raw = parseApiEnvelope<ApiTimelogList>(res);
      const allItems = normalizeDayTimelogEntries(raw.items ?? raw);
      const ms = monthStart.getTime();
      const me = monthEnd.getTime();
      return allItems.filter((item) => {
        const itemDate = parseTimelogDate(item.log_date);
        return itemDate && itemDate.getTime() >= ms && itemDate.getTime() <= me;
      });
    },
  });

  const dayLogsQuery = useQuery({
    queryKey: ["day-timelog-day", selectedDate],
    staleTime: 15 * 1000,
    enabled: !!selectedDate,
    queryFn: async () => {
      if (!selectedDate) return [];
      const res = await hrmsService.getTimelogs({
        logDate: selectedDate,
        page: "0",
        size: "200",
      });
      const raw = parseApiEnvelope<ApiTimelogList>(res);
      return normalizeDayTimelogEntries(raw.items ?? raw);
    },
  });

  const tableLogsQuery = useQuery({
    queryKey: ["timelog-table", tablePage],
    staleTime: 60 * 1000,
    queryFn: async () => {
      const res = await hrmsService.getTimelogs({
        page: String(tablePage),
        size: String(TABLE_PAGE_SIZE),
      });
      const raw = parseApiEnvelope<ApiTimelogList>(res);
      return {
        items: normalizeDayTimelogEntries(raw.items ?? raw),
        total: Number(raw.total ?? 0),
      };
    },
  });

  const tableEntries = tableLogsQuery.data?.items ?? [];
  const tableTotal = tableLogsQuery.data?.total ?? 0;

  const allEntries = useMemo(() => logsQuery.data ?? [], [logsQuery.data]);
  const entriesByDate = useMemo(() => {
    const map: Record<string, DayTimelogEntry[]> = {};
    for (const entry of allEntries) {
      const key = toIsoDateKey(entry.log_date);
      if (!map[key]) map[key] = [];
      map[key].push(entry);
    }
    return map;
  }, [allEntries]);

  // Approved leave over the days the calendar shows, so a day off reads as leave rather than as a missing log.
  const { user } = useAuth();
  // Also cover the selected day: it can be in another month (a greyed cell, or after moving the calendar),
  // and the "you are on leave" prompt before adding time needs its leave.
  const selectedDay = selectedDate ? parseTimelogDate(selectedDate) : null;
  const leaveFrom = selectedDay && selectedDay < monthStart ? selectedDay : monthStart;
  const leaveTo = selectedDay && selectedDay > monthEnd ? selectedDay : monthEnd;
  const leaveRequests = useMyLeaveRequests(
    user?.email ?? "",
    true,
    formatApiDateDmy(leaveFrom),
    formatApiDateDmy(leaveTo),
  );
  const { leaveByDate, wfhByDate } = useMemo(() => {
    const helpers = { statusOf: requestFinalStatus, parseDate: parseApiDate, toKey: formatApiDate };
    return {
      leaveByDate: leaveLabelsByDate(leaveRequests.rows, helpers),
      wfhByDate: leaveLabelsByDate(leaveRequests.rows, helpers, true),
    };
  }, [leaveRequests.rows]);

  const companyHolidays = useCompanyHolidays();
  const joinedOn = useMemo(() => parseApiDate(user?.doj), [user?.doj]);
  const calendar = useMemo(
    () => buildCalendarMonth(viewYear, viewMonth, entriesByDate, leaveByDate, wfhByDate, companyHolidays, joinedOn),
    [viewYear, viewMonth, entriesByDate, leaveByDate, wfhByDate, companyHolidays, joinedOn],
  );
  // The chosen day can be outside the month on screen, so its usual hours are worked out on their own.
  const selectedUsualHours = selectedDate && selectedDay
    ? usualHoursOn(selectedDay, leaveByDate[selectedDate], companyHolidays.mandatory[selectedDate], joinedOn)
    : 0;

  const selectedDayEntries = useMemo(() => dayLogsQuery.data ?? [], [dayLogsQuery.data]);

  const projectOptions = useMemo(
    () => projectOptionsFromPayload(optionsQuery.data ?? null),
    [optionsQuery.data],
  );
  // The admin's limit for one entry; saving must use the same limit the form shows.
  const maxEntryHours = optionsQuery.data?.max_entry_hours ?? DEFAULT_MAX_ENTRY_HOURS;

  const navigateMonth = useCallback(
    (delta: number) => {
      const now = new Date();
      let newMonth = viewMonth + delta;
      let newYear = viewYear;
      if (newMonth < 0) {
        newYear -= 1;
        newMonth = 11;
      } else if (newMonth > 11) {
        newYear += 1;
        newMonth = 0;
      }
      if (newYear > now.getFullYear() || (newYear === now.getFullYear() && newMonth > now.getMonth())) return;
      setViewYear(newYear);
      setViewMonth(newMonth);
    },
    [viewMonth, viewYear],
  );

  const goToToday = useCallback(() => {
    const now = new Date();
    setViewYear(now.getFullYear());
    setViewMonth(now.getMonth());
    setSelectedDate(formatApiDate(now));
  }, []);

  const selectDate = useCallback((dateKey: string) => {
    setSelectedDate(dateKey);
    setShowEntryForm(false);
    setEditingEntry(null);
  }, []);

  /**
   * Retarget the date a new entry is being logged against, without closing the
   * open Add-entry form (unlike selectDate, which is for calendar-cell clicks).
   */
  const changeEntryDate = useCallback((dateKey: string) => {
    // The form's date picker sends dd/mm/yyyy; everything else here keys days as yyyy-mm-dd.
    setSelectedDate(toIsoDateKey(dateKey));
  }, []);

  const goToMonth = useCallback((year: number, month: number) => {
    setViewYear(year);
    setViewMonth(month);
  }, []);

  /** Every list that shows entries, so a corrected entry changes status everywhere at once. */
  const refreshLogs = useCallback(
    () => Promise.all(["day-timelog-logs", "day-timelog-day", "timelog-table"].map((key) => queryClient.invalidateQueries({ queryKey: [key] }))),
    [queryClient],
  );

  const { wave, begin: beginWave, settle: settleWave } = useSubmitWave();
  /** Close the form; when it was opened from an entry, it shrinks back into that entry's card. */
  const dismissForm = useCallback(
    () => morphIntoCard(editingEntry?.id, () => {
      setShowEntryForm(false);
      setEditingEntry(null);
    }),
    [editingEntry],
  );

  const runAction = useCallback(
    async (fn: () => Promise<unknown>) => {
      setActionLoading(true);
      try {
        await fn();
      } catch (error) {
        const msg =
          error instanceof ApiError
            ? error.message
            : error instanceof Error
              ? error.message
              : "An error occurred";
        throw new Error(msg);
      } finally {
        setActionLoading(false);
      }
    },
    [],
  );

  const handleAction = useCallback(
    async (fn: () => Promise<unknown>) => {
      try {
        await runAction(fn);
      } catch (error) {
        showErrorToast(
          toUserFriendlyApiErrorMessage(error, "An error occurred")
        );
      }
    },
    [runAction],
  );

  const saveAndSubmitEntry = useCallback(
    (form: DayTimelogEntryForm) =>
      handleAction(async () => {
        if (!selectedDate) return;
        const timesError = validateEntryTimes(form.start_time, form.end_time, maxEntryHours);
        if (timesError) throw new Error(timesError);
        const hours = hoursBetween(form.start_time, form.end_time) ?? 0;
        const hoursError = validateTimelogHours(hours);
        if (hoursError) throw new Error(hoursError);
        const times = { start_time: form.start_time, end_time: form.end_time };
        const entryPayload = buildTimelogEntryPayload(form, selectedDate, hours, times);
        if (!entryPayload.primaryManagerEmails?.length) {
          throw new Error("Select a project manager before submitting.");
        }
        if (editingEntry) {
          if (!isEmployeeTimelogEditable(editingEntry.status)) {
            throw new Error(ADD_TIME_COPY.saved.locked);
          }
          await hrmsService.updateTimelogEntry(editingEntry.id, entryPayload);
        } else {
          await hrmsService.createTimelogDraft({
            ...entryPayload,
            task_category: form.task_category || undefined,
          });
        }
        // A changed approved entry is already with HR and Admin. Submitting the day would send unrelated drafts too.
        const correcting = isApprovedCorrection(editingEntry);
        if (!correcting) {
          try {
            await hrmsService.submitTimelogDate({
              log_date: selectedDate,
              date: selectedDate,
              primaryManagerEmails: entryPayload.primaryManagerEmails,
              primary_manager_emails: entryPayload.primary_manager_emails,
            });
          } catch (error) {
            // The entry is saved as a draft by now, so show it as one.
            await refreshLogs();
            throw error;
          }
        }
        // Form first, then the new statuses: the change plays on the day, not hidden behind the form.
        await dismissForm();
        beginWave(selectedDate, selectedDayEntries);
        await refreshLogs();
        settleWave();
        if (correcting) showSuccessToast(ADD_TIME_COPY.saved.corrected);
        else showSuccessToast(isRejectedTimelog(editingEntry?.status) ? ADD_TIME_COPY.saved.resubmitted : ADD_TIME_COPY.saved.submitted);
      }),
    [selectedDate, selectedDayEntries, handleAction, refreshLogs, dismissForm, beginWave, settleWave, editingEntry, maxEntryHours]
  );

  const addEntry = useCallback(
    (form: DayTimelogEntryForm) =>
      handleAction(async () => {
        if (!selectedDate) return;
        const timesError = validateEntryTimes(form.start_time, form.end_time, maxEntryHours);
        if (timesError) throw new Error(timesError);
        const hours = hoursBetween(form.start_time, form.end_time) ?? 0;
        const hoursError = validateTimelogHours(hours);
        if (hoursError) throw new Error(hoursError);
        const times = { start_time: form.start_time, end_time: form.end_time };
        await hrmsService.createTimelogDraft({
          ...buildTimelogEntryPayload(form, selectedDate, hours, times),
          task_category: form.task_category || undefined,
        });
        await refreshLogs();
        await dismissForm();
        showSuccessToast(ADD_TIME_COPY.saved.draft);
      }),
    [selectedDate, handleAction, refreshLogs, dismissForm, maxEntryHours],
  );

  const updateEntry = useCallback(
    (entryId: number, form: DayTimelogEntryForm) =>
      handleAction(async () => {
        const existing = selectedDayEntries.find((entry) => entry.id === entryId);
        if (existing && !isEmployeeTimelogEditable(existing.status)) {
          throw new Error(ADD_TIME_COPY.saved.locked);
        }
        const timesError = validateEntryTimes(form.start_time, form.end_time, maxEntryHours);
        if (timesError) throw new Error(timesError);
        const hours = hoursBetween(form.start_time, form.end_time) ?? 0;
        const hoursError = validateTimelogHours(hours);
        if (hoursError) throw new Error(hoursError);
        const times = { start_time: form.start_time, end_time: form.end_time };
        if (!selectedDate) return;
        await hrmsService.updateTimelogEntry(
          entryId,
          buildTimelogEntryPayload(form, selectedDate, hours, times)
        );
        await refreshLogs();
        await dismissForm();
        showSuccessToast(isRejectedTimelog(existing?.status) ? ADD_TIME_COPY.saved.fixedDraft : ADD_TIME_COPY.saved.updated);
      }),
    [selectedDate, selectedDayEntries, handleAction, refreshLogs, dismissForm, maxEntryHours],
  );

  const deleteEntry = useCallback(
    (entryId: number) =>
      handleAction(async () => {
        const existing = selectedDayEntries.find((entry) => entry.id === entryId);
        if (existing && !isTimelogDraft(existing.status)) {
          throw new Error(ADD_TIME_COPY.saved.cannotDelete);
        }
        await hrmsService.deleteTimelogEntry(entryId);
        await refreshLogs();
        showSuccessToast("Entry deleted.");
      }),
    [selectedDayEntries, handleAction, refreshLogs],
  );

  const submitDay = useCallback(
    () =>
      handleAction(async () => {
        if (!selectedDate) return;
        const managers = primaryManagerEmailsFromEntries(selectedDayEntries);
        if (!managers.length) {
          throw new Error(
            "Each entry needs a project manager before submit. Edit drafts to select a manager."
          );
        }
        await hrmsService.submitTimelogDate({
          log_date: selectedDate,
          date: selectedDate,
          primaryManagerEmails: managers,
          primary_manager_emails: managers,
        });
        beginWave(selectedDate, selectedDayEntries);
        await refreshLogs();
        settleWave();
        showSuccessToast("Entries submitted for approval.");
      }),
    [selectedDate, selectedDayEntries, handleAction, refreshLogs, beginWave, settleWave]
  );

  const openAddForm = useCallback(() => {
    setEditingEntry(null);
    setShowEntryForm(true);
  }, []);

  const openEditForm = useCallback((entry: DayTimelogEntry) => {
    if (!isEmployeeTimelogEditable(entry.status)) {
      return;
    }
    void morphIntoForm(entry.id, () => {
      setEditingEntry(entry);
      setShowEntryForm(true);
    });
  }, []);

  const closeForm = useCallback(() => void dismissForm(), [dismissForm]);

  const onTablePageChange = useCallback((newPage: number) => {
    setTablePage(newPage);
  }, []);

  const reload = useCallback(() => {
    queryClient.invalidateQueries({ queryKey: ["day-timelog-logs"] });
    queryClient.invalidateQueries({ queryKey: ["day-timelog-day"] });
    queryClient.invalidateQueries({ queryKey: ["timelog-table"] });
    queryClient.invalidateQueries({ queryKey: ["timelog-options"] });
  }, [queryClient]);

  return {
    viewYear,
    viewMonth,
    calendar,
    selectedDate,
    // Whether selectedDate/viewYear/viewMonth came from a notification's
    // ?date= link — used to default MyWeeklyTimesheet into the calendar view,
    // which is the only view that actually shows the selected day highlighted.
    // The table view (the default otherwise) ignores selectedDate entirely, so
    // without this a Timelog Approved/Rejected notification silently updated
    // state the user never saw.
    hasDeepLinkedDate: Boolean(deepLinkedDate),
    selectedDayEntries,
    wave,
    projectOptions,
    maxEntryHours,
    selectedUsualHours,
    leaveByDate,
    reload,
    loading:
      (logsQuery.isFetching && !logsQuery.isPaused) ||
      (dayLogsQuery.isFetching && !dayLogsQuery.isPaused),
    /** Nothing to show yet. Background refreshes keep the current entries on screen. */
    monthLoading: logsQuery.isLoading,
    dayLoading: dayLogsQuery.isLoading,
    error: logsQuery.error || dayLogsQuery.error ? "Unable to load timelog data" : null,
    actionLoading,
    editingEntry,
    showEntryForm,
    navigateMonth,
    goToToday,
    goToMonth,
    selectDate,
    changeEntryDate,
    tableEntries,
    tableTotal,
    tablePage,
    tablePageSize: TABLE_PAGE_SIZE,
    tableLoading: tableLogsQuery.isFetching && !tableLogsQuery.isPaused,
    onTablePageChange,
    addEntry,
    saveAndSubmitEntry,
    updateEntry,
    deleteEntry,
    submitDay,
    openAddForm,
    openEditForm,
    closeForm,
  };
}
