import { flushSync } from "react-dom";

import { motionAllowed } from "@/lib/motionAllowed";

/**
 * The entry card and the entry form become each other, using the browser's View Transitions. Where those are missing,
 * or the person prefers less motion, the change is simply immediate.
 */

const CARD = "wt-entry-morph";
const REMARK = "wt-remark-morph";
/** Never hold up saving for an animation that does not report back (for example in a background tab). */
const LONGEST_MS = 700;

const cardOf = (entryId: number) => document.querySelector<HTMLElement>(`[data-entry-card="${entryId}"]`);
const formPanel = () => document.querySelector<HTMLElement>("[data-entry-form]");

function name(element: HTMLElement | null, on: boolean) {
  if (!element) return;
  element.style.viewTransitionName = on ? CARD : "";
  const remark = element.querySelector<HTMLElement>("[data-remark]");
  if (remark) remark.style.viewTransitionName = on ? REMARK : "";
}

function canMorph(): boolean {
  return typeof document.startViewTransition === "function" && motionAllowed();
}

async function morph(from: HTMLElement | null, to: () => HTMLElement | null, update: () => void): Promise<void> {
  if (!from || !canMorph()) {
    flushSync(update);
    to();
    return;
  }
  let target: HTMLElement | null = null;
  name(from, true);
  const transition = document.startViewTransition(() => {
    name(from, false);
    flushSync(update);
    target = to();
    // The morph is the entrance; the dialog's own one would play on top of it.
    if (target?.hasAttribute("data-entry-form")) target.dataset.morphed = "true";
    name(target, true);
  });
  // A newer transition skips this one, which rejects `ready`. The page is already up to date by then.
  transition.ready.catch(() => undefined);
  await Promise.race([
    transition.finished.catch(() => undefined),
    new Promise((resolve) => setTimeout(resolve, LONGEST_MS)),
  ]);
  name(target, false);
}

/** Grow the entry's card into the form that `update` opens. */
export function morphIntoForm(entryId: number, update: () => void): Promise<void> {
  return morph(cardOf(entryId), formPanel, update);
}

/** Shrink the form back into the entry's card while `update` closes it. A new entry has no card yet: it just closes. */
export function morphIntoCard(entryId: number | undefined, update: () => void): Promise<void> {
  if (entryId === undefined || !cardOf(entryId)) return morph(null, () => null, update);
  return morph(formPanel(), () => cardOf(entryId), update);
}

/** Grow a leave, comp-off or work-from-home request's row into the form that `update` fills in, and bring it into view. */
export function morphRequestIntoForm(requestId: string, update: () => void): Promise<void> {
  const row = document.querySelector<HTMLElement>(`[data-leave-request-id="${CSS.escape(requestId)}"]`);
  const form = () => {
    const element = document.querySelector<HTMLElement>("[data-request-form]");
    element?.scrollIntoView({ block: "start", behavior: "instant" });
    return element;
  };
  return morph(row, form, update);
}
