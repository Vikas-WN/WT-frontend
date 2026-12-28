import { CardBody, CardEmpty, HomeCard } from "@/components/dashboard/home/HomeCard";
import { HOME_TIME_SPENT_COPY as COPY, hoursFigure } from "@/constants/homeInsights";
import { DASHBOARD_ROUTES } from "@/constants/routes";
import type { HomeTimeSpent, useHomeWeek } from "@/hooks/dashboard/useHomeWeek";
import { cn } from "@/lib/utils";
import { formatShortRange } from "@/utils/shortDateRange";
import { formatDuration } from "@/utils/timelog/entryTimes";

type Weeks = HomeTimeSpent["weeks"];

/** One column per week, this week in full colour. */
function WeekColumns({ weeks }: { weeks: Weeks }) {
  const most = Math.max(...weeks.map(({ hours }) => hours), 1);
  return (
    <ul aria-label={COPY.weeks} className="mt-3 grid grid-flow-col auto-cols-fr gap-1 text-center text-xs text-wt-text-muted">
      {weeks.map(({ start, hours }, index) => {
        const label = formatShortRange(start, start);
        return (
          <li key={label} aria-label={COPY.week(label, hours)}>
            <span className="block font-medium tabular-nums text-wt-text" aria-hidden>{hoursFigure(hours)}</span>
            <span className="mx-auto mt-1 flex h-16 w-6 items-end border-b border-wt-border-md" aria-hidden>
              <span className={cn("w-full rounded-t bg-wt-brand", index < weeks.length - 1 && "opacity-60")} style={{ height: `${(hours / most) * 100}%` }} />
            </span>
            <span className="mt-1 block truncate" aria-hidden>{label}</span>
          </li>
        );
      })}
    </ul>
  );
}

/** Submitted hours of the last weeks: per week, then by project, most first. */
export function TimeSpentCard({ query }: { query: ReturnType<typeof useHomeWeek>["timeSpent"] }) {
  return (
    <HomeCard title={COPY.title} href={DASHBOARD_ROUTES.timelog} cta={COPY.cta}>
      <CardBody query={query}>
        {({ rows, total, from, weeks }) =>
          rows.length === 0 ? (
            <CardEmpty text={COPY.empty} />
          ) : (
            <>
              <p className="text-sm text-wt-text-muted">{COPY.total(total, formatShortRange(from, from))}</p>
              {weeks.length > 1 ? <WeekColumns weeks={weeks} /> : null}
              <ul className="mt-4 space-y-3">
                {rows.map((row) => (
                  <li key={row.name} className="text-sm">
                    <p className="flex items-baseline justify-between gap-3">
                      <span className="min-w-0 truncate font-medium text-wt-text" title={row.name}>{row.name}</span>
                      <span className="shrink-0 tabular-nums text-wt-text-muted">{formatDuration(row.hours)} · {row.share}%</span>
                    </p>
                    <span className="mt-1.5 block h-2 rounded-r bg-wt-surface-3" aria-hidden>
                      <span className="block h-full rounded-r bg-wt-brand" style={{ width: `${row.share}%` }} />
                    </span>
                  </li>
                ))}
              </ul>
            </>
          )
        }
      </CardBody>
    </HomeCard>
  );
}
