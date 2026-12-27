"use client";

import { useEffect, useState } from "react";

import { ACTION_MS } from "@/utils/companionPose";

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return true;
  return document.documentElement.classList.contains("wt-reduce-motion") || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Progress 0..1 of a signature action while `active`, driven by animation frames; null when idle, when motion is
 * reduced (the character then simply stays in its rest pose), or once the action has finished.
 */
export function useActionProgress(active: boolean): number | null {
  const [progress, setProgress] = useState<number | null>(null);

  useEffect(() => {
    if (!active || prefersReducedMotion()) return;
    let frame = 0;
    let started: number | null = null;
    const tick = (now: number) => {
      if (started === null) started = now;
      const p = (now - started) / ACTION_MS;
      if (p >= 1) {
        setProgress(null);
        return;
      }
      setProgress(p);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      setProgress(null);
    };
  }, [active]);

  return active ? progress : null;
}
