"use client";

import { useState } from "react";

import { shifted } from "@/utils/spaces";

/** A list that is being edited: rename, add, remove, and move up or down. Every row keeps a key of its own, also one that isn't saved yet. */
export function useRows<T extends { id?: number; name: string }>(start: readonly T[]) {
  // The rows as they are being changed, until they are saved.
  const [rows, setAll] = useState(() => start.map((row, index) => ({ ...row, key: row.id === undefined ? `start-${index}` : String(row.id) })));
  const [added, setAdded] = useState(0);

  const names = rows.map((row) => row.name.trim().toLowerCase());
  return {
    rows,
    setAll,
    set: (key: string, changes: Partial<T>) => setAll(rows.map((row) => (row.key === key ? { ...row, ...changes } : row))),
    add: (row: T) => {
      setAll([...rows, { ...row, key: `new-${added}` }]);
      setAdded(added + 1);
    },
    remove: (key: string) => setAll(rows.filter((row) => row.key !== key)),
    shift: (index: number, by: -1 | 1) => setAll(shifted(rows, index, by)),
    /** Every row has a name of its own. */
    ready: names.every(Boolean) && new Set(names).size === names.length,
  };
}

export type Rows<T extends { id?: number; name: string }> = ReturnType<typeof useRows<T>>;
