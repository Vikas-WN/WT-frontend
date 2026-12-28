"use client";

import type { UseQueryResult } from "@tanstack/react-query";

import { CardBody, CardEmpty, CardList, HomeCard } from "@/components/dashboard/home/HomeCard";
import { DetailList } from "@/components/dashboard/ui/DetailList";
import { HOME_HOLIDAYS_COPY, HOME_HOLIDAYS_MAX_ROWS, HOME_LEARNING_COPY, HOME_LIST_MAX_ROWS, HOME_PROJECTS_COPY } from "@/constants/homeCards";
import { DASHBOARD_ROUTES } from "@/constants/routes";
import type { HomeDayOff, useHomeHolidays, useHomeProjects } from "@/hooks/dashboard/useHomeCards";
import type { MyLearningSummary } from "@/types/learning";
import { holidayWhen } from "@/utils/holidayWhen";
import { formatShortRange } from "@/utils/shortDateRange";

const ROW_CLASS = "flex items-baseline justify-between gap-3 py-2 text-sm";
const NAME_CLASS = "min-w-0 truncate font-medium text-wt-text";
const SIDE_CLASS = "shrink-0 text-wt-text-muted tabular-nums";

export function ProjectsCard({ query }: { query: ReturnType<typeof useHomeProjects> }) {
  const rest = query.projects.length - HOME_LIST_MAX_ROWS;
  return (
    <HomeCard title={HOME_PROJECTS_COPY.title} href={DASHBOARD_ROUTES["my-allocations"]} cta={HOME_PROJECTS_COPY.cta}>
      <CardBody query={query}>
        {() =>
          query.projects.length === 0 ? (
            <CardEmpty text={HOME_PROJECTS_COPY.empty} />
          ) : (
            <>
              <CardList>
                {query.projects.slice(0, HOME_LIST_MAX_ROWS).map((project) => (
                  <li key={project.name} className={ROW_CLASS}>
                    <span className={NAME_CLASS} title={project.name}>{project.name}</span>
                    {project.percent > 0 ? <span className={SIDE_CLASS}>{project.percent}%</span> : null}
                  </li>
                ))}
              </CardList>
              {rest > 0 ? <p className="pt-1 text-xs text-wt-text-muted">{HOME_PROJECTS_COPY.more(rest)}</p> : null}
            </>
          )
        }
      </CardBody>
    </HomeCard>
  );
}

export function LearningCard({ query }: { query: UseQueryResult<MyLearningSummary | null> }) {
  return (
    <HomeCard title={HOME_LEARNING_COPY.title} href={DASHBOARD_ROUTES.learning} cta={HOME_LEARNING_COPY.cta}>
      <CardBody query={query}>
        {(summary) =>
          !summary || summary.enrolled_count === 0 ? (
            <CardEmpty text={HOME_LEARNING_COPY.empty} />
          ) : (
            <>
              {summary.overdue_mandatory_count > 0 ? <p className="mb-2 text-sm font-medium text-wt-danger">{HOME_LEARNING_COPY.overdue(summary.overdue_mandatory_count)}</p> : null}
              <DetailList
                items={[
                  { label: HOME_LEARNING_COPY.inProgress, value: summary.in_progress_count },
                  { label: HOME_LEARNING_COPY.completed, value: summary.completed_count },
                  { label: HOME_LEARNING_COPY.enrolled, value: summary.enrolled_count },
                  ...(summary.next_deadline_training_name ? [{ label: HOME_LEARNING_COPY.nextDue, value: [summary.next_deadline_training_name, summary.next_deadline].filter(Boolean).join(", "), wide: true }] : []),
                ]}
              />
            </>
          )
        }
      </CardBody>
    </HomeCard>
  );
}

export function HolidaysCard({ query, daysOff, today }: { query: ReturnType<typeof useHomeHolidays>; daysOff: readonly HomeDayOff[]; today: Date }) {
  return (
    <HomeCard title={HOME_HOLIDAYS_COPY.title} href={DASHBOARD_ROUTES["annual-calendar"]} cta={HOME_HOLIDAYS_COPY.cta}>
      <CardBody query={query}>
        {() =>
          daysOff.length === 0 ? (
            <CardEmpty text={HOME_HOLIDAYS_COPY.empty} />
          ) : (
            <CardList>
              {daysOff.slice(0, HOME_HOLIDAYS_MAX_ROWS).map((holiday) => (
                <li key={holiday.key} className="py-2">
                  <p className="flex items-baseline justify-between gap-3 text-sm">
                    <span className={NAME_CLASS}>{holiday.name}</span>
                    <span className={SIDE_CLASS}>{formatShortRange(holiday.date, holiday.date)}</span>
                  </p>
                  <p className="text-xs text-wt-text-muted">{[holidayWhen(holiday.date, today), holiday.optional ? HOME_HOLIDAYS_COPY.optional : ""].filter(Boolean).join(" · ")}</p>
                </li>
              ))}
            </CardList>
          )
        }
      </CardBody>
    </HomeCard>
  );
}
