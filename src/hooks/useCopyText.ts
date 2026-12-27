"use client";

import { useState } from "react";
import { showErrorToast } from "@/lib/toast";

/** Copy to the clipboard and remember that it worked, for a "Copied" label. */
export function useCopyText(failedMessage: string) {
  // UI-only: whether the last copy worked.
  const [copied, setCopied] = useState(false);
  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      showErrorToast(failedMessage);
    }
  };
  return { copied, copy: (text: string) => void copy(text) };
}
