"use client";

import { useEffect, useRef } from "react";
import { WhosOutDayPeople } from "@/components/dashboard/whos-out/WhosOutDayPeople";
import { Button } from "@/components/ui/button";
import { CALENDAR_COPY, WHOS_OUT_COPY as COPY } from "@/constants/whosOutCalendar";
import type { WhosOut } from "@/hooks/calendar/useWhosOut";
import { cn } from "@/lib/utils";

const PAGE = 12;

type WhosOutAgendaProps = {
  out: WhosOut;
  visible: number;
  onShowMore: (count: number) => void;
  /** The day to bring into view; `at` makes asking twice for the same day work. */
  jump: { day: string; at: number } | null;
};

/** Only the days on which someone is out or that are a holiday, as a list. The phone's view of the month. */
export function WhosOutAgenda({ out, visible, onShowMore, jump }: WhosOutAgendaProps) {
  const list = useRef<HTMLOListElement>(null);
  // Scrolls the page, which React can't do while rendering.
  useEffect(() => {
    if (!jump) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    list.current?.querySelector(`[data-day="${jump.day}"]`)?.scrollIntoView({ block: "center", behavior: calm ? "auto" : "smooth" });
  }, [jump]);
  const left = out.busyDays.length - visible;

  return (
    <>
      <ol ref={list} className="divide-y divide-wt-border">
        {out.busyDays.slice(0, visible).map((day) => {
          const today = day === out.todayIso;
          return (
            <li key={day} data-day={day} className={cn("grid gap-x-6 gap-y-2 px-4 py-3 sm:grid-cols-[8rem_minmax(0,1fr)]", today && "bg-wt-brand-soft")}>
              <div>
                <h2 className="text-sm font-semibold text-wt-text">{new Date(`${day}T00:00:00`).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" })}</h2>
                <p className="text-xs text-wt-text-muted">{today ? `${CALENDAR_COPY.today} · ` : ""}{CALENDAR_COPY.peopleOut(out.occByDay.get(day)?.length ?? 0)}</p>
              </div>
              <WhosOutDayPeople occurrences={out.occByDay.get(day) ?? []} holiday={out.holidaysByDay.get(day)} />
            </li>
          );
        })}
      </ol>
      {left > 0 ? (
        <div className="flex justify-center border-t border-wt-border p-3">
          <Button variant="outline" size="sm" onClick={() => onShowMore(Math.min(visible + PAGE, out.busyDays.length))}>{COPY.showMore(Math.min(PAGE, left))}</Button>
        </div>
      ) : null}
    </>
  );
}
