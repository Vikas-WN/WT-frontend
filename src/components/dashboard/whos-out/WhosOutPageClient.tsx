"use client";

import Link from "next/link";
import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { DashboardPageShell } from "@/components/dashboard/DashboardPageShell";
import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { PageHero } from "@/components/dashboard/ui/PageHero";
import { SegmentedTabs } from "@/components/dashboard/ui/SegmentedTabs";
import { WhosOutAgenda } from "@/components/dashboard/whos-out/WhosOutAgenda";
import { WhosOutCalendar } from "@/components/dashboard/whos-out/WhosOutCalendar";
import { WhosOutDayPanel } from "@/components/dashboard/whos-out/WhosOutDayPanel";
import { WhosOutLegend } from "@/components/dashboard/whos-out/WhosOutLegend";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { CALENDAR_COPY, WHOS_OUT_COPY as COPY } from "@/constants/whosOutCalendar";
import { useWhosOut, type WhosOutScope } from "@/hooks/calendar/useWhosOut";
import { useCompactViewport } from "@/hooks/useCompactViewport";
import { pickDefaultDay } from "@/utils/whosOutCalendar";

type View = "month" | "agenda";
const FIRST_DAYS = 12;
const VIEWS = [{ value: "month", label: CALENDAR_COPY.viewCalendar }, { value: "agenda", label: CALENDAR_COPY.viewAgenda }] as const;
const SCOPES = [{ value: "team", label: COPY.myTeam }, { value: "org", label: COPY.everyone }] as const;

function CalendarSkeleton() {
  return (
    <div role="status" aria-label={COPY.loading} className="grid grid-cols-7 gap-2 p-3">
      {Array.from({ length: 35 }, (_, i) => <Skeleton key={i} className="h-12 sm:h-20" />)}
    </div>
  );
}

/** Who is away this month. For people who approve leave. */
export function WhosOutPageClient() {
  const out = useWhosOut();
  const phone = useCompactViewport();
  // UI state: the view once someone chose one (a phone starts with the agenda), the picked day, and how far the agenda is open.
  const [chosenView, setView] = useState<View | null>(null);
  const [pickedDay, setPickedDay] = useState<string | null>(null);
  const [opened, setOpened] = useState({ list: "", count: FIRST_DAYS });
  const [jump, setJump] = useState<{ day: string; at: number } | null>(null);
  const view = chosenView ?? (phone ? "agenda" : "month");
  // Another month or scope is another list, so it starts closed again.
  const listKey = `${out.scope}-${out.from}`;
  const visible = opened.list === listKey ? opened.count : FIRST_DAYS;
  const selectedDay = pickDefaultDay(pickedDay, out.from, out.to, out.todayIso, out.busyDays);

  if (!out.isApprover) {
    return (
      <DashboardPageShell>
        <PageHero title={COPY.title} description={COPY.description} />
        <section className="wt-list-workspace">
          <EmptyState title={COPY.noAccess} description={COPY.noAccessHint} action={<Button variant="outline" nativeButton={false} render={<Link href="/dashboard/leave" />}>{COPY.openLeave}</Button>} />
        </section>
      </DashboardPageShell>
    );
  }

  const thisMonth = out.todayIso >= out.from && out.todayIso <= out.to;
  const todayIndex = out.busyDays.indexOf(out.todayIso);
  const showToday = () => {
    setPickedDay(out.todayIso);
    if (!thisMonth) return out.goToday();
    if (todayIndex < 0) return;
    setOpened({ list: listKey, count: Math.max(visible, todayIndex + 1) });
    setJump({ day: out.todayIso, at: Date.now() });
  };

  return (
    <DashboardPageShell>
      <PageHero
        title={COPY.title}
        description={COPY.description}
        action={out.canSeeOrg ? <SegmentedTabs label={COPY.scope} value={out.scope} onChange={(value) => out.setScope(value as WhosOutScope)} options={SCOPES} /> : undefined}
      />
      <section className="wt-list-workspace" aria-label={COPY.calendar} aria-busy={out.loading}>
        <div className="wt-list-toolbar flex flex-wrap items-center gap-x-4 gap-y-2">
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="icon-sm" onClick={() => out.goMonth(-1)} aria-label={COPY.prev}><ChevronLeft aria-hidden /></Button>
            <h2 className="min-w-36 text-center text-base font-semibold text-wt-text" aria-live="polite">{out.monthLabel}</h2>
            <Button variant="ghost" size="icon-sm" onClick={() => out.goMonth(1)} aria-label={COPY.next}><ChevronRight aria-hidden /></Button>
            <Button variant="outline" size="sm" onClick={showToday}>{CALENDAR_COPY.today}</Button>
          </div>
          <WhosOutLegend />
          <SegmentedTabs className="sm:ml-auto" label={COPY.view} value={view} onChange={(value) => setView(value as View)} options={VIEWS} />
        </div>
        {out.failed ? (
          <EmptyState title={COPY.failed} description={COPY.failedHint} action={<Button variant="outline" onClick={out.retry}>{COPY.retry}</Button>} />
        ) : out.loading ? (
          <CalendarSkeleton />
        ) : view === "month" ? (
          <div className="grid xl:grid-cols-[minmax(0,1fr)_18rem]">
            <WhosOutCalendar out={out} selectedDay={selectedDay} onSelectDay={setPickedDay} />
            <div className="border-wt-border max-xl:border-t xl:border-l"><WhosOutDayPanel day={selectedDay} out={out} /></div>
          </div>
        ) : out.busyDays.length === 0 ? (
          <EmptyState title={COPY.emptyMonth(out.monthLabel)} description={COPY.emptyMonthHint} />
        ) : (
          <>
            {thisMonth ? (
              <div className="flex items-center justify-between gap-3 border-b border-wt-border px-4 py-2 text-sm font-medium text-wt-text">
                {COPY.outToday(out.occByDay.get(out.todayIso)?.length ?? 0)}
                {todayIndex >= 0 ? <Button variant="link" size="sm" onClick={showToday}>{COPY.showToday}</Button> : null}
              </div>
            ) : null}
            <WhosOutAgenda out={out} visible={visible} onShowMore={(count) => setOpened({ list: listKey, count })} jump={jump} />
          </>
        )}
        {!out.failed && !out.loading ? <p className="border-t border-wt-border px-4 py-2 text-xs text-wt-text-muted">{COPY.summary(out.peopleCount, out.holidayCount, out.monthLabel)}</p> : null}
      </section>
    </DashboardPageShell>
  );
}
