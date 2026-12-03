/**
 * Transient feedback for page-level loads and user actions: a toast, on desktop and phone alike.
 *
 * Do NOT sprinkle inline "Loading…/Refreshing…/Error" text lines on pages — use
 * a proper centred loader for loading, a centred empty state for "no data", and
 * these helpers for anything transient. (Contextual text *inside* a modal or a
 * search box is fine — that's not a page-level message.)
 */

import { showErrorToast, showSuccessToast } from "@/lib/toast";

export function notifyError(rawMessage: string): void {
  showErrorToast(rawMessage);
}

export function notifySuccess(message: string): void {
  showSuccessToast(message);
}
