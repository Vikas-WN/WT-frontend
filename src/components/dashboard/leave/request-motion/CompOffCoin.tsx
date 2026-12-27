"use client";

import { REQUEST_SCENE_COPY as COPY } from "@/constants/requestMotion";

const dayAndMonth = (date: Date) => date.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });

/** The day worked turns over into the day off it earns, once the day and the project are both chosen. */
export function CompOffCoin({ worked, ready }: { worked: Date | null; ready: boolean }) {
  return (
    <div className="wt-scene wt-scene-comp-off flex items-center gap-4" data-empty={!worked || undefined}>
      <span className="wt-coin" data-ready={ready || undefined} aria-hidden data-request-emblem>
        <span className="wt-coin-turn">
          <span className="wt-coin-face">{worked ? <b key={worked.getTime()} className="wt-count-in">{worked.getDate()}</b> : null}</span>
          <span className="wt-coin-face wt-coin-back">{COPY.compOffCoin}</span>
        </span>
      </span>
      <p className="text-sm">
        <span className="block font-semibold text-wt-text" data-request-label>{worked ? COPY.compOffWorked(dayAndMonth(worked)) : COPY.compOffEmpty}</span>
        <span className="text-wt-text-muted">{COPY.compOffEarns}</span>
      </p>
    </div>
  );
}
