import type { KeyboardEvent } from "react";

const STEP: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };

/** Arrow keys walk a grid of day buttons (seven to a row); Home and End go to the ends of the week. Enter opens the day. */
export function onCalendarKeyDown(event: KeyboardEvent<HTMLElement>) {
  const days = [...event.currentTarget.querySelectorAll<HTMLButtonElement>("button[data-day]")];
  const at = days.indexOf(document.activeElement as HTMLButtonElement);
  if (at < 0) return;
  const weekStart = at - (at % 7);
  const next = event.key === "Home" ? weekStart : event.key === "End" ? weekStart + 6 : event.key in STEP ? at + STEP[event.key] : at;
  if (next === at || !days[next]) return;
  event.preventDefault();
  days[next].focus();
}
