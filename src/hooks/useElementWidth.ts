"use client";

import { useEffect, useRef, useState } from "react";

/**
 * The rendered width (CSS px) of an element, kept up to date as it resizes. 0 until it has been measured.
 *
 * Charts use it to draw at their real width with a fixed height: an SVG stretched with `w-full` over a fixed viewBox
 * grows taller and its text larger on wide screens.
 */
export function useElementWidth<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const update = () => setWidth(Math.round(element.getBoundingClientRect().width));
    update();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(update);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return { ref, width };
}
