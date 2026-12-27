import { motionAllowed } from "@/lib/motionAllowed";
import { flightFrame, type Point } from "@/utils/requests/flightPath";

/**
 * A sent request lifts off the button and flies to the list it now belongs to. The pass is a copy of what the form
 * was already showing (its picture and its dates), so it needs no text of its own. Decorative: hidden from
 * assistive technology, never clickable, and it removes itself.
 */

const FLIGHT_MS = 1050;
const TRAIL = 6;
const TRAIL_GAP = 0.022;

export interface RequestPass {
  node: HTMLElement;
  from: Point;
}

const centre = (element: Element): Point => {
  const box = element.getBoundingClientRect();
  return { x: box.left + box.width / 2, y: box.top + box.height / 2 };
};

/** Copy the pass from the form. Do this before sending: the form is empty afterwards. */
export function takeRequestPass(): RequestPass | null {
  const emblem = document.querySelector("[data-request-emblem]");
  const button = document.querySelector("[data-request-send]");
  if (!emblem || !button || !motionAllowed()) return null;
  const node = document.createElement("div");
  node.className = "wt-flight-pass";
  node.append(emblem.cloneNode(true));
  const label = document.createElement("span");
  label.textContent = document.querySelector("[data-request-label]")?.textContent ?? "";
  node.append(label);
  return { node, from: centre(button) };
}

/** Fly the pass to `[data-request-target]`, which pulses as it lands. `landed` runs then, or at once if nothing flies. */
export function flyRequestPass(pass: RequestPass | null, landed: () => void): void {
  const target = document.querySelector<HTMLElement>("[data-request-target]");
  if (!pass || !target || !motionAllowed()) {
    landed();
    return;
  }
  const layer = document.createElement("div");
  layer.className = "wt-flight";
  layer.setAttribute("aria-hidden", "true");
  const trail = Array.from({ length: TRAIL }, () => {
    const dot = document.createElement("i");
    dot.className = "wt-flight-dot";
    return dot;
  });
  layer.append(...trail, pass.node);
  document.body.append(layer);
  // Follow the pass down when the list is below the screen.
  if (centre(target).y > window.innerHeight * 0.8) target.scrollIntoView({ behavior: "smooth", block: "center" });

  const place = (element: HTMLElement, t: number, size: number, fade: number) => {
    const at = flightFrame(pass.from, centre(target), t);
    element.style.transform = `translate(${at.x}px, ${at.y}px) translate(-50%, -50%) rotate(${at.tilt}deg) scale(${at.scale * size})`;
    element.style.opacity = String(at.opacity * fade);
  };
  const startedAt = performance.now();
  const tick = (now: number) => {
    const t = Math.max(0, now - startedAt) / FLIGHT_MS;
    if (t >= 1 || !target.isConnected) {
      layer.remove();
      target.animate([{ boxShadow: "0 0 0 0 var(--wt-brand)" }, { boxShadow: "0 0 0 12px transparent" }], { duration: 620, easing: "ease-out" });
      landed();
      return;
    }
    place(pass.node, t, 1, 1);
    trail.forEach((dot, index) => {
      const behind = t - (index + 1) * TRAIL_GAP;
      place(dot, Math.max(0, behind), 1 - index * 0.12, behind > 0.36 ? 0.5 - index * 0.07 : 0);
    });
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
