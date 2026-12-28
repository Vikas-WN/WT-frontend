"use client";

import { useState } from "react";

import { CHAT_SHOW_FORMATTING_KEY as KEY } from "@/constants/chatComposer";

function remembered(): boolean {
  try {
    const choice = window.localStorage.getItem(KEY);
    // Until someone chooses, a phone keeps the room for the messages.
    return choice === null ? window.innerWidth >= 768 : choice !== "0";
  } catch {
    return true; // private mode
  }
}

/** Whether the formatting toolbar is shown; remembered in this browser. */
export function useShowFormatting(): [boolean, () => void] {
  // UI state: shown or hidden.
  const [shown, setShown] = useState(remembered);
  const toggle = () => {
    try {
      window.localStorage.setItem(KEY, shown ? "0" : "1");
    } catch {
      /* private mode: it holds for this visit */
    }
    setShown(!shown);
  };
  return [shown, toggle];
}
