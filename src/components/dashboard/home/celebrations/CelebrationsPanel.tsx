"use client";

import { useEffect, useMemo, useRef } from "react";

import { celebrationKey, type Celebration } from "@/utils/home/celebrations";
import { CelebrationRow } from "@/components/dashboard/home/celebrations/CelebrationRow";
import { CardList } from "@/components/dashboard/home/HomeCard";
import { SidePanel } from "@/components/dashboard/ui/SidePanel";
import { HOME_CELEBRATIONS_COPY as COPY } from "@/constants/homeCards";

const MONTH_FORMAT = new Intl.DateTimeFormat("en-GB", { month: "long" });
const MONTHS = Array.from({ length: 12 }, (_, i) => ({ month: i + 1, label: MONTH_FORMAT.format(new Date(2026, i, 1)) }));

/** The whole year, month by month, opened at this month. */
export function CelebrationsPanel({ entries, onClose }: { entries: readonly Celebration[]; onClose: () => void }) {
  const currentRef = useRef<HTMLElement>(null);
  const currentMonth = new Date().getMonth() + 1;
  const months = useMemo(
    () =>
      MONTHS.map(({ month, label }) => ({
        month,
        label,
        rows: entries.filter((entry) => entry.month === month).sort((a, b) => a.day - b.day || a.name.localeCompare(b.name)),
      })).filter(({ rows }) => rows.length > 0),
    [entries]
  );
  // Scrolls to this month once the panel has been laid out.
  useEffect(() => {
    const frame = window.requestAnimationFrame(() => currentRef.current?.scrollIntoView({ block: "start" }));
    return () => window.cancelAnimationFrame(frame);
  }, []);

  return (
    <SidePanel open onClose={onClose} title={COPY.dialogTitle}>
      {months.length === 0 ? <p className="text-sm text-wt-text-muted">{COPY.dialogEmpty}</p> : null}
      <div className="space-y-5">
        {months.map(({ month, label, rows }) => (
          <section key={month} ref={month === currentMonth ? currentRef : undefined} aria-label={label}>
            <h3 className="text-sm font-semibold text-wt-text">
              {label}
              {month === currentMonth ? <span className="ml-2 font-normal text-wt-text-muted">{COPY.thisMonth}</span> : null}
            </h3>
            <CardList>{rows.map((entry) => <CelebrationRow key={celebrationKey(entry)} entry={entry} />)}</CardList>
          </section>
        ))}
      </div>
    </SidePanel>
  );
}
