"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight, CalendarRange, RotateCw } from "lucide-react";

import { DashboardPageShell } from "@/components/dashboard/DashboardPageShell";
import { PageHero } from "@/components/dashboard/ui/PageHero";
import { SegmentedTabs } from "@/components/dashboard/ui/SegmentedTabs";
import { SectionLoading } from "@/components/dashboard/ui/SectionLoading";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";
import {
  hrmsService,
  type WhosOutData,
  type WhosOutEntry,
  type WhosOutPerson,
} from "@/services/hrms.service";
import { normalizeRoles } from "@/utils/roles";
import { notifyError } from "@/lib/notify";
import { CALENDAR_COPY } from "@/constants/whosOutCalendar";
import { isHalfOnDay, pickDefaultDay, type CalendarOccurrence } from "@/utils/whosOutCalendar";
import { Legend, WhosOutCalendar } from "@/components/dashboard/whos-out/WhosOutCalendar";
import { WhosOutDayPanel } from "@/components/dashboard/whos-out/WhosOutDayPanel";
import { cn } from "@/lib/utils";

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const AGENDA_PAGE_SIZE = 12;

function iso(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate()
  ).padStart(2, "0")}`;
}
function parseMonthParam(v: string | null): Date | null {
  const m = /^(\d{4})-(\d{2})$/.exec(v ?? "");
  if (!m) return null;
  const d = new Date(Number(m[1]), Number(m[2]) - 1, 1);
  return Number.isNaN(d.getTime()) ? null : d;
}
function monthRange(anchor: Date): { from: string; to: string } {
  const from = new Date(anchor.getFullYear(), anchor.getMonth(), 1);
  const to = new Date(anchor.getFullYear(), anchor.getMonth() + 1, 0);
  return { from: iso(from), to: iso(to) };
}
function eachDayIso(fromIso: string, toIso: string): string[] {
  const out: string[] = [];
  const d = new Date(`${fromIso}T00:00:00`);
  const end = new Date(`${toIso}T00:00:00`);
  while (d <= end) {
    out.push(iso(d));
    d.setDate(d.getDate() + 1);
  }
  return out;
}
function initials(name: string): string {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() ?? "")
      .join("") || "?"
  );
}

type DayOccurrence = { person: WhosOutPerson; entry: WhosOutEntry } & CalendarOccurrence;

const ENTRY_LABEL: Record<string, string> = {
  LEAVE: "Leave",
  WFH: "WFH",
  WFH_EXCEPTION: "Extra WFH",
};
function entryLabel(e: WhosOutEntry, halfOnDay: boolean): string {
  const base = ENTRY_LABEL[e.type] ?? e.type;
  return halfOnDay ? `½ ${base}` : base;
}
function entryTone(e: WhosOutEntry): string {
  if (e.type === "LEAVE") {
    return "bg-amber-500/12 text-amber-700 dark:text-amber-400";
  }
  return "bg-[var(--wt-brand-soft)] text-[var(--wt-brand)]";
}

export function WhosOutPageClient() {
  const { user } = useAuth();
  const roles = useMemo(() => normalizeRoles(user?.roles ?? []), [user?.roles]);
  const canSeeOrg = roles.includes("ROLE_HR") || roles.includes("ROLE_ADMIN");
  const isApprover =
    canSeeOrg ||
    roles.includes("ROLE_MANAGER") ||
    roles.includes("ROLE_DM");

  const searchParams = useSearchParams();
  const initialMonth = useMemo(
    () => parseMonthParam(searchParams.get("month")) ?? new Date(),
    [searchParams]
  );
  // HR/Admin land on the whole-org view; managers/DMs are always team-scoped.
  const initialScope: "team" | "org" = canSeeOrg
    ? searchParams.get("scope") === "team"
      ? "team"
      : "org"
    : "team";

  const [anchor, setAnchor] = useState(
    () => new Date(initialMonth.getFullYear(), initialMonth.getMonth(), 1)
  );
  const [scope, setScope] = useState<"team" | "org">(initialScope);
  const [view, setView] = useState<"agenda" | "month">("month");
  const [data, setData] = useState<WhosOutData | null>(null);
  const [status, setStatus] = useState<"loading" | "done" | "error">("loading");
  const [visibleDays, setVisibleDays] = useState(AGENDA_PAGE_SIZE);
  // UI state only: which calendar day is picked (derived default below when none / out of the month).
  const [pickedDay, setPickedDay] = useState<string | null>(null);
  const reqSeq = useRef(0);
  const dayRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const load = useCallback(async () => {
    if (!isApprover) {
      setData(null);
      setStatus("done");
      return;
    }
    const { from, to } = monthRange(anchor);
    const seq = ++reqSeq.current;
    setStatus("loading");
    try {
      const res = await hrmsService.getWhosOut({ from, to, scope });
      if (seq !== reqSeq.current) return;
      setData(res?.data ?? null);
      setStatus("done");
    } catch {
      if (seq !== reqSeq.current) return;
      setData(null);
      setStatus("error");
      notifyError("Couldn't load the team calendar.");
    }
  }, [anchor, scope, isApprover]);

  useEffect(() => {
    void load();
  }, [load]);

  // Collapse the agenda back to the first page whenever the month or scope
  // changes so a fresh load doesn't start half-expanded. (Not on view toggle —
  // jumping from the month grid to a specific day needs to keep its expansion.)
  useEffect(() => {
    setVisibleDays(AGENDA_PAGE_SIZE);
  }, [anchor, scope]);

  const { from: fromIso, to: toIso } = monthRange(anchor);
  const monthLabel = `${MONTHS[anchor.getMonth()]} ${anchor.getFullYear()}`;
  const todayIso = iso(new Date());

  const holidaysByDay = useMemo(() => {
    const map = new Map<string, { name: string; is_optional: boolean }>();
    for (const h of data?.holidays ?? []) map.set(h.date, h);
    return map;
  }, [data]);

  const occByDay = useMemo(() => {
    const map = new Map<string, DayOccurrence[]>();
    for (const person of data?.people ?? []) {
      for (const entry of person.entries) {
        const holidayDays = new Set(entry.excluded_dates ?? []);
        for (const day of eachDayIso(
          entry.from_date < fromIso ? fromIso : entry.from_date,
          entry.to_date > toIso ? toIso : entry.to_date
        )) {
          // Do NOT skip weekends here — a multi-day leave/WFH entry that
          // spans a Sat/Sun (or where "today" itself falls on one) must
          // still show. Dropping weekend days silently hid people from the
          // agenda and from the "out today" count whenever the check
          // happened to land on a weekend.
          // A mandatory holiday inside a leave is not a leave day, so nobody is shown out on it.
          if (holidayDays.has(day)) continue;
          const list = map.get(day) ?? [];
          list.push({ person, entry, halfOnDay: isHalfOnDay(entry, day) });
          map.set(day, list);
        }
      }
    }
    for (const list of map.values()) {
      list.sort((a, b) => a.person.name.localeCompare(b.person.name));
    }
    return map;
  }, [data, fromIso, toIso]);

  const agendaDays = useMemo(
    () =>
      eachDayIso(fromIso, toIso).filter(
        (d) => holidaysByDay.has(d) || (occByDay.get(d)?.length ?? 0) > 0
      ),
    [fromIso, toIso, holidaysByDay, occByDay]
  );

  const goMonth = (delta: number) =>
    setAnchor((a) => new Date(a.getFullYear(), a.getMonth() + delta, 1));

  const openDayInAgenda = useCallback(
    (day: string) => {
      setView("agenda");
      // Make sure the target day is past the "show more" cut-off before scrolling.
      const idx = agendaDays.indexOf(day);
      if (idx >= 0) {
        setVisibleDays((n) =>
          idx < n ? n : Math.min(agendaDays.length, idx + AGENDA_PAGE_SIZE)
        );
      }
      window.setTimeout(() => {
        dayRefs.current[day]?.scrollIntoView({ block: "center", behavior: "smooth" });
      }, 80);
    },
    [agendaDays]
  );

  const selectedDay = pickDefaultDay(pickedDay, fromIso, toIso, todayIso, agendaDays);
  // People who are actually out on at least one day of the month (a leave that is only a holiday doesn't count).
  const totalPeople = useMemo(() => {
    const seen = new Set<string>();
    for (const list of occByDay.values()) for (const o of list) seen.add(o.person.email || o.person.name);
    return seen.size;
  }, [occByDay]);

  const outTodayCount = useMemo(
    () => (occByDay.get(todayIso) ?? []).length,
    [occByDay, todayIso]
  );

  if (!isApprover) {
    return (
      <DashboardPageShell>
        <PageHero title="Who's out" description="Team leave and work-from-home at a glance." raw />
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-wt-border px-6 py-16 text-center">
          <CalendarRange className="size-8 text-wt-text-faint" aria-hidden />
          <p className="max-w-xs text-sm text-wt-text-muted">
            This calendar is for people who approve leave. Check your own time off
            on the Leave page.
          </p>
        </div>
      </DashboardPageShell>
    );
  }

  return (
    <DashboardPageShell>
      <PageHero
        raw
        title="Who's out"
        description={`${
          scope === "org"
            ? "Approved leave, work from home and holidays."
            : "Approved leave, work from home and holidays for your team."
        }${status === "done" ? ` ${totalPeople} ${totalPeople === 1 ? "person has" : "people have"} time off in ${MONTHS[anchor.getMonth()]}.` : ""}`}
        action={
          canSeeOrg ? (
            <SegmentedTabs
              label="Scope"
              value={scope}
              onChange={(value) => setScope(value as "team" | "org")}
              options={[
                { value: "team", label: "My team" },
                { value: "org", label: "Everyone" },
              ]}
            />
          ) : undefined
        }
      />

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-wt-border bg-wt-surface-1 px-5 py-3.5">
        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon-sm" onClick={() => goMonth(-1)} aria-label="Previous month">
            <ChevronLeft className="size-4" />
          </Button>
          <span className="min-w-[9.5rem] text-center text-lg font-bold tracking-tight text-wt-text">{monthLabel}</span>
          <Button variant="outline" size="icon-sm" onClick={() => goMonth(1)} aria-label="Next month">
            <ChevronRight className="size-4" />
          </Button>
          <Button variant="outline" size="sm" onClick={() => setAnchor(new Date(new Date().getFullYear(), new Date().getMonth(), 1))}>
            Today
          </Button>
        </div>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <Legend />
          <SegmentedTabs
            label="View"
            value={view}
            onChange={(value) => setView(value as "month" | "agenda")}
            options={[
              { value: "month", label: CALENDAR_COPY.viewCalendar },
              { value: "agenda", label: CALENDAR_COPY.viewAgenda },
            ]}
          />
        </div>
      </div>

      {status === "done" ? (
        <button
          type="button"
          onClick={() => (view === "month" ? setPickedDay(todayIso) : openDayInAgenda(todayIso))}
          className="group flex w-full items-center gap-3 lg:hidden rounded-2xl border border-wt-border bg-gradient-to-br from-wt-surface-1 to-wt-surface-2/40 px-4 py-3 text-left transition-colors hover:border-[var(--wt-brand)]/40"
        >
          <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[var(--wt-brand-soft)] text-[var(--wt-brand)]">
            <CalendarRange className="size-[18px]" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-semibold text-wt-text">
              {outTodayCount === 0
                ? scope === "org"
                  ? "Everyone's in today"
                  : "Your team is all in today"
                : `${outTodayCount} ${outTodayCount === 1 ? "person" : "people"} out today`}
            </span>
            <span className="block truncate text-xs text-wt-text-muted">
              {(occByDay.get(todayIso) ?? [])
                .map((o) => o.person.name.split(" ")[0])
                .slice(0, 6)
                .join(", ") || "Tap to jump to today"}
            </span>
          </span>
          <ChevronRight className="size-4 shrink-0 text-wt-text-faint transition-transform group-hover:translate-x-0.5" />
        </button>
      ) : null}

      {status === "loading" && !data ? (
        <SectionLoading label="" />
      ) : status === "error" && !data ? (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-wt-border px-6 py-14">
          <CalendarRange className="size-8 text-wt-text-faint" aria-hidden />
          <Button variant="outline" size="sm" onClick={() => void load()}>
            <RotateCw className="mr-1.5 size-3.5" /> Try again
          </Button>
        </div>
      ) : view === "agenda" && agendaDays.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-wt-border px-6 py-16 text-center text-sm text-wt-text-muted">
          {scope === "org"
            ? `Nobody across the org has approved leave or WFH in ${monthLabel}.`
            : `Nobody on your team has approved leave or WFH in ${monthLabel}.`}
        </div>
      ) : view === "month" ? (
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start">
          <div className="rounded-xl border border-wt-border bg-wt-surface-1 p-4 sm:p-5">
          <WhosOutCalendar
            fromIso={fromIso}
            toIso={toIso}
            todayIso={todayIso}
            holidaysByDay={holidaysByDay}
            occByDay={occByDay}
            selectedDay={selectedDay}
            onSelectDay={setPickedDay}
          />
          </div>
          <WhosOutDayPanel
            day={selectedDay}
            todayIso={todayIso}
            occurrences={selectedDay ? (occByDay.get(selectedDay) ?? []) : []}
            holiday={selectedDay ? holidaysByDay.get(selectedDay) : undefined}
          />
        </div>
      ) : (
        <div className="space-y-2.5">
          {agendaDays.slice(0, visibleDays).map((day) => {
            const d = new Date(`${day}T00:00:00`);
            const holiday = holidaysByDay.get(day);
            const occ = occByDay.get(day) ?? [];
            return (
              <div
                key={day}
                ref={(el) => {
                  dayRefs.current[day] = el;
                }}
                className="rounded-2xl border border-wt-border bg-wt-surface-1 p-3.5"
              >
                <div className="flex items-baseline justify-between">
                  <p className="text-sm font-semibold text-wt-text">
                    {WEEKDAYS[(d.getDay() + 6) % 7]} {d.getDate()} {MONTHS[d.getMonth()].slice(0, 3)}
                  </p>
                  {day === todayIso ? (
                    <span className="text-[11px] font-medium text-[var(--wt-brand)]">Today</span>
                  ) : null}
                </div>
                {holiday ? (
                  <p className="mt-1 inline-flex items-center gap-1.5 rounded-md bg-rose-500/10 px-2 py-0.5 text-xs font-medium text-rose-700 dark:text-rose-400">
                    {holiday.name}
                    {holiday.is_optional ? (
                      <span className="text-rose-500/70">· optional</span>
                    ) : null}
                  </p>
                ) : null}
                {occ.length > 0 ? (
                  <ul className="mt-2.5 space-y-1.5">
                    {occ.map(({ person, entry, halfOnDay }, i) => (
                      <li key={`${person.email}-${i}`} className="flex items-center gap-2.5">
                        <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-wt-surface-3 text-[11px] font-semibold text-wt-text-muted">
                          {initials(person.name)}
                        </span>
                        <span className="min-w-0 flex-1 truncate text-sm text-wt-text">
                          {person.name}
                        </span>
                        <span
                          className={cn(
                            "shrink-0 rounded-md px-1.5 py-0.5 text-[11px] font-medium",
                            entryTone(entry)
                          )}
                        >
                          {entryLabel(entry, Boolean(halfOnDay))}
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
            );
          })}

          {agendaDays.length > visibleDays ? (
            <div className="flex justify-center pt-1">
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  setVisibleDays((n) => Math.min(n + AGENDA_PAGE_SIZE, agendaDays.length))
                }
              >
                Show {Math.min(AGENDA_PAGE_SIZE, agendaDays.length - visibleDays)} more
                {agendaDays.length - visibleDays === 1 ? " day" : " days"}
              </Button>
            </div>
          ) : null}
        </div>
      )}

      {status === "done" && (view === "month" || agendaDays.length > 0) ? (
        <p className="text-center text-xs text-wt-text-faint">
          {view === "agenda" && agendaDays.length > visibleDays
            ? `Showing ${visibleDays} of ${agendaDays.length} days · `
            : null}
          {totalPeople} {totalPeople === 1 ? "person" : "people"} with time off ·{" "}
          {(data?.holidays.length ?? 0)} holiday
          {(data?.holidays.length ?? 0) === 1 ? "" : "s"} in {monthLabel}
        </p>
      ) : null}
    </DashboardPageShell>
  );
}
