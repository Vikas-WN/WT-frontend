/** False when the person asked for less motion, in their system settings or in the app. */
export function motionAllowed(): boolean {
  if (typeof window === "undefined") return false;
  return !document.documentElement.classList.contains("wt-reduce-motion")
    && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
