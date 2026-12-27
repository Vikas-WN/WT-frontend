/**
 * Every message gets its own toast. The one exception is the very same message arriving while its toast is still up:
 * that toast is counted (×2, ×3) instead of being stacked twice. Pure and import-free (unit-tested in
 * scripts/tests/toastRepeats.test.mjs); lib/toast.ts renders the result.
 */
export type ToastKind = "success" | "error" | "warning";

const BASE_MS: Record<ToastKind, number> = { success: 3600, warning: 5000, error: 6000 };
const FREE_CHARS = 60;
const PER_CHAR_MS = 40;
const MAX_MS = 10_000;

/** Longer to read, longer on screen. */
export function toastDuration(kind: ToastKind, message: string, count: number): number {
  const base = Math.min(MAX_MS, BASE_MS[kind] + Math.max(0, message.length - FREE_CHARS) * PER_CHAR_MS);
  // A repeat nudges the figure by a millisecond so the toaster restarts its timer.
  return base + count - 1;
}
