import type { CSSProperties } from "react";
import { toast } from "sonner";

import { toSafeErrorMessage } from "@/utils/safeErrorMessage";
import { toastDuration, type ToastKind } from "@/utils/toastRepeats";

export const TOAST_DURATION_MS = 3600;

/** How many times each toast now on screen has been asked for. */
const live = new Map<string, number>();

function show(kind: ToastKind, message: string, explicitId?: string) {
  // A caller that names its toast manages it itself (progress, a form's missing fields): it replaces, never counts.
  const id = explicitId ?? `wt-${kind}-${message}`;
  const count = explicitId ? 1 : (live.get(id) ?? 0) + 1;
  if (!explicitId) live.set(id, count);
  const duration = toastDuration(kind, message, count);
  const forget = () => {
    live.delete(id);
  };
  toast[kind](message, {
    id,
    duration,
    // A repeat shows how many times, and its countdown ring starts again.
    description: count > 1 ? `×${count}` : undefined,
    className: `wt-toast--rev${count % 2}`,
    style: { "--duration": `${duration}ms` } as CSSProperties,
    onDismiss: forget,
    onAutoClose: forget,
  });
}

export function showSuccessToast(message: string, id?: string) {
  show("success", message, id);
}

export function showErrorToast(rawMessage: string, id?: string) {
  // Never show DB / SQL / exception text to users — see utils/safeErrorMessage.
  show("error", toSafeErrorMessage(rawMessage), id);
}

export function showWarningToast(message: string, id?: string) {
  show("warning", message, id);
}

/**
 * Shows a toast notification listing all missing required fields.
 * Useful for form validation where multiple fields are required.
 */
export function showMissingFieldsToast(missingFields: string[], action: string = "submit"): void {
  if (!missingFields.length) return;
  
  const fieldList = missingFields
    .map((field) => `• ${field}`)
    .join("\n");
    
  const message = 
    missingFields.length === 1
      ? `Please fill in the required field:\n${fieldList}`
      : `Please fill in the following required fields before ${action}:\n${fieldList}`;
      
  showErrorToast(message, `missing-fields-${action}`);
}
