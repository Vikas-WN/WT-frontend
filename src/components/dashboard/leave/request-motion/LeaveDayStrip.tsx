"use client";

import type { CSSProperties } from "react";

import { SunEmblem } from "@/components/dashboard/leave/request-motion/emblems";
import { REQUEST_SCENE_COPY as COPY } from "@/constants/requestMotion";
import type { DayStrip, StripDay } from "@/utils/requests/dayStrip";

const weekday = (date: Date) => date.toLocaleDateString("en-GB", { weekday: "narrow" });

function DayTile({ day, index }: { day: StripDay; index: number }) {
  return (
    <li className="wt-day-tile" data-off={day.taken === 0 || undefined} style={{ "--i": index } as CSSProperties}>
      <span className="wt-day-fill" style={{ height: `${day.taken * 100}%` }} />
      <span className="relative text-[10px] opacity-70">{weekday(day.date)}</span>
      <span className="relative text-sm font-semibold tabular-nums">{day.date.getDate()}</span>
    </li>
  );
}

/** The days being asked for: each fills as it is picked, and the sun travels to the last one. */
export function LeaveDayStrip({ strip, dates, days }: { strip: DayStrip | null; dates: string; days: number }) {
  const sunAt = strip ? (strip.lastTaken < 0 ? 0 : strip.lastTaken) + 0.5 : 0.5;
  return (
    <div className="wt-scene wt-scene-leave mt-5" data-empty={!strip?.total || undefined}>
      <p className="flex flex-wrap items-baseline justify-between gap-x-4 text-sm">
        <span className="font-semibold text-wt-text" data-request-label>{dates || COPY.leaveEmpty}</span>
        {strip ? <span key={days} className="wt-count-in text-wt-text-muted">{days > 0 ? COPY.days(days) : COPY.noDays}</span> : null}
      </p>
      {strip ? (
        <div className="mt-1 overflow-x-auto pb-1" aria-hidden>
          <div className="relative w-max pt-11">
            <span className="wt-traveller" style={{ "--at": sunAt } as CSSProperties}><SunEmblem /></span>
            <ul className="flex gap-1.5">
              {strip.days.map((day, index) => <DayTile key={day.iso} day={day} index={index} />)}
              {strip.hidden ? <li className="self-center px-1 text-xs text-wt-text-muted">{COPY.more(strip.hidden)}</li> : null}
            </ul>
          </div>
        </div>
      ) : null}
    </div>
  );
}
