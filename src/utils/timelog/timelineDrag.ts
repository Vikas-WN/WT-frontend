/**
 * Dragging an entry on the drawn day: where it may go. No imports, so it can be unit-tested directly.
 * Everything is in minutes since midnight.
 */

export const DRAG_STEP = 15;
const MIN_LENGTH = 30;
/** 24:00 is not a time an entry can end at, so the last stop is 23:45. */
const LAST_STOP = 24 * 60 - DRAG_STEP;

export type MinuteRange = { start: number; end: number };
export type DragMode = "move" | "start" | "end";
/** What stopped the drag: the longest entry allowed, another entry, or nothing. */
export type DragStop = "cap" | "overlap" | null;
export type DragResult = MinuteRange & {
  stop: DragStop;
  /** Minutes the pointer went past the stop (signed), for a slight give in the edge. */
  over: number;
};

type Limits = {
  others: readonly MinuteRange[];
  maxLength: number;
  /** The stretch of day on screen; a drag stays inside it. */
  window?: MinuteRange;
};

const snap = (minutes: number) => Math.round(minutes / DRAG_STEP) * DRAG_STEP;

function moveBy(range: MinuteRange, delta: number, others: readonly MinuteRange[], from: number, to: number): DragResult {
  const length = range.end - range.start;
  const target = snap(range.start + delta);
  // Every quarter hour, plus the spots that touch another entry: those may be off the grid.
  const starts = others.flatMap((other) => [other.end, other.start - length]);
  for (let at = Math.ceil(from / DRAG_STEP) * DRAG_STEP; at + length <= to; at += DRAG_STEP) starts.push(at);
  const free = starts.filter((at) => at >= from && at + length <= to
    && others.every((other) => at >= other.end || at + length <= other.start));
  if (!free.length) return { ...range, stop: "overlap", over: 0 };
  const start = free.reduce((best, at) => (Math.abs(at - target) < Math.abs(best - target) ? at : best));
  const blocked = others.some((other) => target < other.end && target + length > other.start);
  return { start, end: start + length, stop: blocked ? "overlap" : null, over: 0 };
}

/** The range after dragging `delta` minutes: on quarter hours, never over another entry or longer than allowed. */
export function dragRange(range: MinuteRange, mode: DragMode, delta: number, { others, maxLength, window }: Limits): DragResult {
  const from = window?.start ?? 0;
  const to = Math.min(window?.end ?? LAST_STOP, LAST_STOP);
  if (Math.abs(delta) < DRAG_STEP / 2) return { ...range, stop: null, over: 0 };
  if (mode === "move") return moveBy(range, delta, others, from, to);

  // Work outwards from the edge that stays put, so both edges share one set of rules.
  const outward = mode === "end" ? 1 : -1;
  const fixed = mode === "end" ? range.start : range.end;
  const edge = mode === "end" ? range.end : range.start;
  const reach = (minutes: number) => (minutes - fixed) * outward;
  const neighbours = others.map((other) => reach(mode === "end" ? other.start : other.end)).filter((distance) => distance > 0);
  const toNeighbour = Math.min(Infinity, ...neighbours);
  const toEdge = reach(mode === "end" ? to : from);
  const furthest = Math.min(maxLength, toNeighbour, toEdge);
  if (furthest < MIN_LENGTH) return { ...range, stop: toNeighbour < MIN_LENGTH ? "overlap" : null, over: 0 };

  const wanted = reach(snap(edge + delta));
  const length = Math.max(MIN_LENGTH, Math.min(furthest, wanted));
  const moved = fixed + length * outward;
  const past = wanted > furthest && furthest < toEdge;
  return {
    start: mode === "end" ? fixed : moved,
    end: mode === "end" ? moved : fixed,
    stop: past ? (toNeighbour <= maxLength ? "overlap" : "cap") : null,
    over: past ? (reach(edge + delta) - furthest) * outward : 0,
  };
}
