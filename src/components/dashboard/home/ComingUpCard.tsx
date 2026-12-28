import { CalendarDays, DoorOpen, PartyPopper, Plane, type LucideIcon } from "lucide-react";
import Link from "next/link";

import { CardBody, CardEmpty, CardList, HomeCard } from "@/components/dashboard/home/HomeCard";
import { HOME_COMING_UP_COPY as COPY, HOME_COMING_UP_MAX_ROWS } from "@/constants/homeInsights";
import type { useHomeComingUp } from "@/hooks/dashboard/useHomeComingUp";
import type { ComingUpKind } from "@/utils/home/comingUp";
import { daysUntil } from "@/utils/holidayWhen";

const ICON: Record<ComingUpKind, LucideIcon> = { room: DoorOpen, event: CalendarDays, holiday: PartyPopper, leave: Plane };

function dayName(day: Date, today: Date): string {
  const days = daysUntil(day, today);
  if (days === 0) return COPY.today;
  if (days === 1) return COPY.tomorrow;
  return day.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
}

/** My next two weeks in one list: rooms, events, holidays and leave. */
export function ComingUpCard({ query, today }: { query: ReturnType<typeof useHomeComingUp>; today: Date }) {
  const rest = query.items.length - HOME_COMING_UP_MAX_ROWS;
  return (
    <HomeCard title={COPY.title}>
      <CardBody query={query} rows={4}>
        {() =>
          query.items.length === 0 ? (
            <CardEmpty text={COPY.empty} />
          ) : (
            <>
              <CardList label={COPY.title}>
                {query.items.slice(0, HOME_COMING_UP_MAX_ROWS).map((item) => {
                  const Icon = ICON[item.kind];
                  return (
                    <li key={item.key} className="flex items-start gap-3 py-2">
                      <Icon className="mt-0.5 size-4 shrink-0 text-wt-text-faint" aria-hidden />
                      <div className="min-w-0 flex-1">
                        <p className="flex items-baseline justify-between gap-3 text-sm">
                          <Link href={item.href} className="min-w-0 truncate rounded-sm font-medium text-wt-text hover:text-wt-brand">{item.title}</Link>
                          <span className="shrink-0 text-wt-text-muted">{dayName(item.day, today)}</span>
                        </p>
                        <p className="truncate text-xs text-wt-text-muted">{item.detail}</p>
                      </div>
                    </li>
                  );
                })}
              </CardList>
              {rest > 0 ? <p className="pt-1 text-xs text-wt-text-muted">{COPY.more(rest)}</p> : null}
            </>
          )
        }
      </CardBody>
    </HomeCard>
  );
}
