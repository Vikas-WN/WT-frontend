"use client";

import { WithFace } from "@/components/dashboard/ui/person/WithFace";
import { personKey } from "@/utils/person";
import { useState } from "react";

import { CardBody, CardEmpty, CardList, HomeCard } from "@/components/dashboard/home/HomeCard";
import { SegmentedTabs } from "@/components/dashboard/ui/SegmentedTabs";
import { HOME_LIST_MAX_ROWS, HOME_WHOS_OUT_COPY as COPY } from "@/constants/homeCards";
import { DASHBOARD_ROUTES } from "@/constants/routes";
import type { HomeOutDay, useHomeWhosOut } from "@/hooks/dashboard/useHomeCards";

function reason({ entry, halfOnDay }: HomeOutDay["people"][number]): string {
  const kind = entry.type === "LEAVE" ? COPY.leave : COPY.wfh;
  return halfOnDay ? `${kind} · ${COPY.halfDay}` : kind;
}

const dayLabel = ({ date, people }: HomeOutDay, index: number) =>
  [index === 0 ? COPY.today : date.toLocaleDateString("en-GB", { weekday: "short" }), people.length || ""].filter(Boolean).join(" ");

/** Approvers: who is away today and on the next working days. */
export function WhosOutCard({ query }: { query: ReturnType<typeof useHomeWhosOut> }) {
  // UI state: the day whose people are listed.
  const [picked, setPicked] = useState(query.days[0].key);
  const day = query.days.find(({ key }) => key === picked) ?? query.days[0];
  const rest = day.people.length - HOME_LIST_MAX_ROWS;
  return (
    <HomeCard title={COPY.title} href={DASHBOARD_ROUTES["whos-out"]} cta={COPY.cta}>
      <CardBody query={query}>
        {() => (
          <>
            <SegmentedTabs label={COPY.days} value={day.key} onChange={setPicked} options={query.days.map((one, index) => ({ value: one.key, label: dayLabel(one, index) }))} className="mb-1 max-w-full self-start overflow-x-auto" />
            {day.people.length === 0 ? (
              <CardEmpty text={COPY.empty} />
            ) : (
              <CardList>
                {day.people.slice(0, HOME_LIST_MAX_ROWS).map((out) => (
                  <li key={out.person.email} className="flex items-center justify-between gap-3 py-2 text-sm">
                    <WithFace name={out.person.name} who={personKey({ email: out.person.email })}><span className="block truncate font-medium text-wt-text">{out.person.name}</span></WithFace>
                    <span className="shrink-0 text-wt-text-muted">{reason(out)}</span>
                  </li>
                ))}
              </CardList>
            )}
            {rest > 0 ? <p className="pt-1 text-xs text-wt-text-muted">{COPY.more(rest)}</p> : null}
          </>
        )}
      </CardBody>
    </HomeCard>
  );
}
