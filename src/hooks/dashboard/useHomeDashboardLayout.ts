"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { defaultLayout, reconcileLayout, type WidgetLayoutItem, type WidgetSize } from "@/utils/home/widgetLayout";

export type { WidgetSize };

const STORAGE_KEY = "wt-home-dashboard-layout-v1";

function isWidgetLayoutItem(value: unknown): value is WidgetLayoutItem {
  if (!value || typeof value !== "object") return false;
  const item = value as Record<string, unknown>;
  return (
    typeof item.id === "string" &&
    (item.size === "normal" || item.size === "wide") &&
    typeof item.hidden === "boolean"
  );
}

function readStoredLayout(): WidgetLayoutItem[] | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return null;
    return parsed.filter(isWidgetLayoutItem);
  } catch {
    return null;
  }
}

function writeStoredLayout(layout: WidgetLayoutItem[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(layout));
  } catch {
    // Private browsing / blocked storage — the layout just won't persist.
  }
}

/** Per-browser, drag-to-reorder / resize / show-hide layout for the Home
 *  dashboard's widget grid. Persisted to localStorage — a personal device
 *  preference, not shared state, so it doesn't need a backend round-trip. */
export function useHomeDashboardLayout(defaultOrder: readonly string[], defaultSizes: Readonly<Record<string, WidgetSize>> = {}) {
  // Seed straight from localStorage so the first paint already shows the
  // user's saved widget order/sizes/hidden state — reconciling only after
  // mount (the previous approach) always painted the untouched default
  // layout first, then snapped every customized grid to the real one a
  // moment later.
  const [layout, setLayout] = useState<WidgetLayoutItem[]>(() =>
    reconcileLayout(defaultOrder, readStoredLayout(), defaultSizes)
  );
  const isFirstRender = useRef(true);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    setLayout(reconcileLayout(defaultOrder, readStoredLayout(), defaultSizes));
    // Only re-reconcile if the widget catalog itself changes, not on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [defaultOrder.join(",")]);

  const persist = useCallback((next: WidgetLayoutItem[]) => {
    setLayout(next);
    writeStoredLayout(next);
  }, []);

  const reorder = useCallback(
    (draggedId: string, targetId: string) => {
      if (draggedId === targetId) return;
      setLayout((prev) => {
        const from = prev.findIndex((w) => w.id === draggedId);
        const to = prev.findIndex((w) => w.id === targetId);
        if (from === -1 || to === -1) return prev;
        const next = [...prev];
        const [moved] = next.splice(from, 1);
        next.splice(to, 0, moved);
        writeStoredLayout(next);
        return next;
      });
    },
    []
  );

  const toggleSize = useCallback(
    (id: string) => {
      setLayout((prev) => {
        const next = prev.map((w) =>
          w.id === id ? { ...w, size: (w.size === "wide" ? "normal" : "wide") as WidgetSize } : w
        );
        writeStoredLayout(next);
        return next;
      });
    },
    []
  );

  const setHidden = useCallback((id: string, hidden: boolean) => {
    setLayout((prev) => {
      const next = prev.map((w) => (w.id === id ? { ...w, hidden } : w));
      writeStoredLayout(next);
      return next;
    });
  }, []);

  const defaultOrderKey = defaultOrder.join(",");
  const resetLayout = useCallback(() => {
    persist(defaultLayout(defaultOrder, defaultSizes));
    // Depend on the joined ids (a stable primitive), not the `defaultOrder`
    // array reference itself, which callers typically pass as a new literal
    // on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [defaultOrderKey, persist]);

  return { layout, reorder, toggleSize, setHidden, resetLayout };
}
