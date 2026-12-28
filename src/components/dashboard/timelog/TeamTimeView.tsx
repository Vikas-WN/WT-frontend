"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { HrTimeSummary } from "@/components/dashboard/timelog/HrTimeSummary";
import { ProjectTimelogPanel } from "@/components/dashboard/timelog/ProjectTimelogPanel/ProjectTimelogPanel";
import { TeamTimeCalendar } from "@/components/dashboard/timelog/TeamTimeCalendar";
import { PageTabs } from "@/components/dashboard/ui/PageTabs";
import { TEAM_CALENDAR_COPY as COPY } from "@/constants/teamTimeCalendar";

/** Team time: the calendar of everyone, or the same time by project (HR without a team: by month). */
export function TeamTimeView({ byProject }: { byProject: boolean }) {
  // A "time log submitted" link names a person, and only the project view opens that person.
  const linkedPerson = useSearchParams().get("employee");
  // UI state: the chosen view, until a link asks for another one.
  const [view, setView] = useState<string>(byProject && linkedPerson ? "summary" : "calendar");
  const [appliedLink, setAppliedLink] = useState(linkedPerson);
  if (linkedPerson !== appliedLink) {
    setAppliedLink(linkedPerson);
    if (byProject && linkedPerson) setView("summary");
  }

  return (
    <>
      <PageTabs
        aria-label={COPY.views}
        value={view}
        onValueChange={setView}
        items={[
          { value: "calendar", label: COPY.calendarView },
          { value: "summary", label: byProject ? COPY.projectsView : COPY.summaryView },
        ]}
      />
      {view === "calendar" ? <TeamTimeCalendar /> : byProject ? <ProjectTimelogPanel enabled /> : <HrTimeSummary />}
    </>
  );
}
