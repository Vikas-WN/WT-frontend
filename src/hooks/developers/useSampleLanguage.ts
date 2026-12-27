"use client";

import { useSyncExternalStore } from "react";
import { SAMPLE_LANGUAGES } from "@/constants/developerPortal/copy";
import type { SampleLanguage } from "@/types/developerPortal";

const STORAGE_KEY = "wt-developer-language";
const DEFAULT_LANGUAGE: SampleLanguage = "curl";
const listeners = new Set<() => void>();
// Kept outside React so that every example on a page changes together. Storage may be blocked, so memory comes first.
let chosen: SampleLanguage | null = null;

function read(): SampleLanguage {
  if (chosen) return chosen;
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    chosen = SAMPLE_LANGUAGES.find((language) => language.id === stored)?.id ?? DEFAULT_LANGUAGE;
  } catch {
    chosen = DEFAULT_LANGUAGE;
  }
  return chosen;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

function choose(language: SampleLanguage) {
  chosen = language;
  try {
    window.localStorage.setItem(STORAGE_KEY, language);
  } catch {
    // Only the memory of the choice is lost.
  }
  listeners.forEach((listener) => listener());
}

/** The language of the examples: one choice for the whole portal, remembered in this browser. */
export function useSampleLanguage() {
  const language = useSyncExternalStore(subscribe, read, () => DEFAULT_LANGUAGE);
  return { language, choose };
}
