"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type RefObject } from "react";
import { DRAG_STEP, dragRange, type DragMode, type DragStop, type MinuteRange } from "@/utils/timelog/timelineDrag";

type Options = {
  trackRef: RefObject<HTMLElement | null>;
  /** The entry being edited, or null while it has no valid times. */
  range: MinuteRange | null;
  /** The stretch of day drawn. */
  window: MinuteRange;
  others: readonly MinuteRange[];
  maxLength: number;
  onChange: (range: MinuteRange) => void;
  onStop: (stop: DragStop) => void;
};

type Grab = { mode: DragMode; x: number; range: MinuteRange; window: MinuteRange };

const HOUR = 60;
/** The edge gives a little past its stop, and never more than this many pixels. */
const MAX_GIVE = 7;

/** Pointer and keyboard control of the entry on the timeline. Escape during a drag puts it back. */
export function useTimelineDrag({ trackRef, range, window: visible, others, maxLength, onChange, onStop }: Options) {
  // UI state: what is held, with the day window frozen so the scale cannot change under the pointer.
  const [grab, setGrab] = useState<Grab | null>(null);
  // UI state: how many pixels the held edge is past its stop.
  const [give, setGive] = useState(0);
  const latest = useRef(onChange);
  // Side effect: the Escape listener below must call the newest handler without being re-attached on every move.
  useEffect(() => { latest.current = onChange; });

  const release = () => {
    setGrab(null);
    setGive(0);
    onStop(null);
  };

  // Side effect: while dragging, Escape cancels the drag instead of closing the form.
  useEffect(() => {
    if (!grab) return;
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      event.stopImmediatePropagation();
      latest.current(grab.range);
      setGrab(null);
      setGive(0);
    };
    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  }, [grab]);

  const apply = (next: MinuteRange) => {
    if (next.start !== range?.start || next.end !== range?.end) onChange({ start: next.start, end: next.end });
  };

  const grabProps = (mode: DragMode) => ({
    onPointerDown: (event: PointerEvent<HTMLElement>) => {
      if (!range || event.button !== 0) return;
      event.stopPropagation();
      event.currentTarget.setPointerCapture(event.pointerId);
      setGrab({ mode, x: event.clientX, range, window: visible });
    },
    onPointerMove: (event: PointerEvent<HTMLElement>) => {
      const width = trackRef.current?.clientWidth;
      if (!grab || !width) return;
      event.stopPropagation(); // an edge sits inside the entry, which listens too
      const perPixel = (grab.window.end - grab.window.start) / width;
      const next = dragRange(grab.range, grab.mode, (event.clientX - grab.x) * perPixel, { others, maxLength, window: grab.window });
      setGive(Math.sign(next.over) * Math.min(MAX_GIVE, (Math.abs(next.over) / perPixel) * 0.15));
      onStop(next.stop);
      apply(next);
    },
    onPointerUp: release,
    onPointerCancel: release,
  });

  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    const step = { ArrowLeft: -DRAG_STEP, ArrowDown: -DRAG_STEP, ArrowRight: DRAG_STEP, ArrowUp: DRAG_STEP, PageDown: -HOUR, PageUp: HOUR }[event.key];
    if (!range || step === undefined) return;
    event.preventDefault();
    const next = dragRange(range, event.shiftKey ? "end" : "move", step, { others, maxLength });
    onStop(next.stop);
    apply(next);
  };

  return { mode: grab?.mode ?? null, frozenWindow: grab?.window ?? null, give, grabProps, onKeyDown };
}
