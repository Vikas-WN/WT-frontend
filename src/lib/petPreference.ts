"use client";

import { useCallback, useSyncExternalStore } from "react";

import { companionById, type CompanionId } from "@/constants/companions";

const KEY = "wt-pet-enabled";
const CHANGED = "wt-pet-changed";
const PIN_KEY = "wt-pet-pin";
const CHARACTER_KEY = "wt-pet-character";
const memory = new Map<string, string | null>();

function readPreference(key: string) {
  if (memory.has(key)) return memory.get(key) ?? null;
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function storePreference(key: string, value: string | null) {
  try {
    if (value === null) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, value);
    memory.delete(key);
  } catch {
    memory.set(key, value);
  }
  window.dispatchEvent(new Event(CHANGED));
}

function subscribe(onChange: () => void): () => void {
  window.addEventListener(CHANGED, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(CHANGED, onChange);
    window.removeEventListener("storage", onChange);
  };
}

/** Whether Knot, the desk pet, is shown. On by default; this browser remembers the choice (it is a personal, per-device thing). */
export function usePetEnabled(): [boolean, (enabled: boolean) => void] {
  const enabled = useSyncExternalStore(subscribe, () => readPreference(KEY) !== "0", () => true);
  const set = useCallback((next: boolean) => {
    storePreference(KEY, next ? "1" : "0");
  }, []);
  return [enabled, set];
}

// Device-local choice, synchronized across open tabs and usable without storage.
export function usePetCharacter() {
  const character = useSyncExternalStore(subscribe, () => companionById(readPreference(CHARACTER_KEY)).id, () => "knot" as CompanionId);
  const setCharacter = useCallback((id: CompanionId) => {
    storePreference(CHARACTER_KEY, id);
  }, []);
  return [character, setCharacter] as const;
}

/** Store the horizontal position as a fraction so it survives rotation and window resizing. */
function readPin() {
  const value = readPreference(PIN_KEY);
  if (!value) return null;
  const fraction = Number(value);
  return fraction >= 0 && fraction <= 1 ? fraction : null;
}

export function usePetPin() {
  const pin = useSyncExternalStore(subscribe, readPin, () => null);
  const setPin = useCallback((next: number | null) => {
    storePreference(PIN_KEY, next === null ? null : String(next));
  }, []);
  return [pin, setPin] as const;
}
