"use client";

import type { CSSProperties } from "react";

import { HouseEmblem } from "@/components/dashboard/leave/request-motion/emblems";
import { REQUEST_SCENE_COPY as COPY } from "@/constants/requestMotion";
import { isoOf, weekOf } from "@/utils/requests/dayStrip";

const weekday = (date: Date) => date.toLocaleDateString("en-GB", { weekday: "narrow" });

/** The week around the chosen day. The house glides to that day and its windows light up: one of two for a half day. */
export function WfhWeekScene({ date, label, halfDay }: { date: Date | null; label: string; halfDay: boolean }) {
  const week = date ? weekOf(date) : [];
  const chosen = date ? isoOf(date) : "";
  const at = week.findIndex((day) => isoOf(day) === chosen);
  return (
    <div className="wt-scene wt-scene-wfh mt-4" data-empty={!date || undefined}>
      <p className="text-sm font-semibold text-wt-text" data-request-label>{date ? label : COPY.wfhEmpty}</p>
      {date ? (
        <div className="mt-1 overflow-x-auto pb-1" aria-hidden>
          <div className="relative w-max pt-11">
            <span className="wt-traveller" style={{ "--at": at + 0.5 } as CSSProperties}><HouseEmblem lit={halfDay ? 1 : 2} /></span>
            <ul className="flex gap-1.5" key={isoOf(week[0])}>
              {week.map((day, index) => (
                <li key={isoOf(day)} className="wt-day-tile" data-off={index > 4 || undefined} style={{ "--i": index } as CSSProperties}>
                  <span className="wt-day-fill" style={{ height: index === at ? (halfDay ? "50%" : "100%") : "0%" }} />
                  <span className="relative text-[10px] opacity-70">{weekday(day)}</span>
                  <span className="relative text-sm font-semibold tabular-nums">{day.getDate()}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      ) : null}
    </div>
  );
}
