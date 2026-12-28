"use client";

import { useState } from "react";
import type { UseQueryResult } from "@tanstack/react-query";

import { celebrationKey, isMine, type Celebration } from "@/utils/home/celebrations";
import { CelebrationRow } from "@/components/dashboard/home/celebrations/CelebrationRow";
import { CelebrationsPanel } from "@/components/dashboard/home/celebrations/CelebrationsPanel";
import { CardBody, CardEmpty, CardList, HomeCard } from "@/components/dashboard/home/HomeCard";
import { HOME_CELEBRATIONS_COPY as COPY, HOME_CELEBRATIONS_MAX_ROWS } from "@/constants/homeCards";
import { useAuth } from "@/context/AuthContext";
import type { CelebrationsData } from "@/services/hrms.service";

/** Everyone whose day it is today, then who is next. */
export function CelebrationsCard({ query, entries }: { query: UseQueryResult<CelebrationsData | null>; entries: readonly Celebration[] }) {
  const { user } = useAuth();
  // UI state: whether the year view is open.
  const [open, setOpen] = useState(false);
  const today = entries.filter((entry) => entry.days_until === 0).length;
  const shown = entries.slice(0, Math.max(today, HOME_CELEBRATIONS_MAX_ROWS));
  return (
    <HomeCard title={COPY.title} cta={COPY.cta} onAction={() => setOpen(true)}>
      <CardBody query={query} rows={HOME_CELEBRATIONS_MAX_ROWS}>
        {() =>
          shown.length === 0 ? (
            <CardEmpty text={COPY.empty} />
          ) : (
            <CardList>{shown.map((entry) => <CelebrationRow key={celebrationKey(entry)} entry={entry} mine={isMine(entry, user?.email)} />)}</CardList>
          )
        }
      </CardBody>
      {open ? <CelebrationsPanel entries={entries} onClose={() => setOpen(false)} /> : null}
    </HomeCard>
  );
}
