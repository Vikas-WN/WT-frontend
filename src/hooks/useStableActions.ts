"use client";

import { useLayoutEffect, useState } from "react";

type Actions = Record<string, (...args: never[]) => void>;

/** Fixed functions in front of changing ones. */
function fixedActions<T extends Actions>(first: T) {
  let newest: Actions = first;
  const fixed = Object.fromEntries(Object.keys(first).map((name) => [name, (...args: never[]) => newest[name](...args)])) as T;
  return { fixed, renew: (actions: T) => { newest = actions; } };
}

/** The same functions for as long as the component lives, always doing what the newest ones do. Memoised children then draw again only for new data. */
export function useStableActions<T extends Actions>(actions: T): T {
  const [{ fixed, renew }] = useState(() => fixedActions(actions));
  useLayoutEffect(() => renew(actions));
  return fixed;
}
