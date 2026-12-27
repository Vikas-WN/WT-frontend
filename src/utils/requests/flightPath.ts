/** Where a sent request is on its way to the list. Import-free so it can be unit-tested directly. */

export interface Point {
  x: number;
  y: number;
}
export interface FlightFrame extends Point {
  scale: number;
  opacity: number;
  /** Degrees. */
  tilt: number;
}

/** The part of the flight spent lifting off the button. */
const LIFT = 0.34;
const LIFT_PX = 84;

const clamp = (t: number) => Math.min(1, Math.max(0, t));
const easeOutBack = (t: number) => 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2;
const easeInOut = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

/** `t` runs 0 to 1. The target may move while the page scrolls, so each frame is worked out afresh. */
export function flightFrame(from: Point, to: Point, t: number): FlightFrame {
  const lifted = { x: from.x, y: from.y - LIFT_PX };
  if (t <= LIFT) {
    const lift = clamp(t / LIFT);
    return { x: from.x, y: from.y - LIFT_PX * easeOutBack(lift), scale: 0.3 + 0.7 * easeOutBack(lift), opacity: clamp(lift * 3), tilt: 0 };
  }
  const p = easeInOut(clamp((t - LIFT) / (1 - LIFT)));
  // A curve that bends sideways when the way is straight down, so it reads as flying and not dropping.
  const control = { x: (lifted.x + to.x) / 2 + (to.y - lifted.y) * 0.35, y: Math.min(lifted.y, to.y) - 40 };
  const along = (a: number, b: number, c: number) => (1 - p) ** 2 * a + 2 * (1 - p) * p * b + p ** 2 * c;
  return {
    x: along(lifted.x, control.x, to.x),
    y: along(lifted.y, control.y, to.y),
    scale: 1 - 0.72 * p,
    opacity: p > 0.88 ? clamp((1 - p) / 0.12) : 1,
    tilt: Math.sin(p * Math.PI) * (to.x < lifted.x ? -9 : 9),
  };
}
