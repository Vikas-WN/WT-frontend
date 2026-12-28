"use client";

import { useState } from "react";
import { EscalatedTimeLogs } from "@/components/dashboard/timelog/EscalatedTimeLogs";
import { AddTimeWorkspace } from "@/components/dashboard/timelog/AddTimeWorkspace";
import { TimelogTable } from "@/components/dashboard/timelog/TimelogTable/TimelogTable";
import { PageHero } from "@/components/dashboard/ui/PageHero";
import { PageTabs } from "@/components/dashboard/ui/PageTabs";
import { RefreshIconButton } from "@/components/dashboard/ui/RefreshIconButton";
import { ADD_TIME_COPY } from "@/constants/addTimelog";
import { useAuth } from "@/context/AuthContext";
import { useDayTimelog } from "@/hooks/timelog/useDayTimelog";

const COPY = ADD_TIME_COPY.page;
const VIEWS = [
  { value: "calendar", label: COPY.calendar },
  { value: "table", label: COPY.entries },
] as const;

/** My time logs. The calendar is where a week is filled in, so it comes first; every entry ever logged is one tab away. */
export function MyWeeklyTimesheet() {
  const { user } = useAuth();
  const timelog = useDayTimelog();
  // UI state: which view is open.
  const [view, setView] = useState<string>("calendar");

  return (
    <>
      <PageHero title={COPY.title} description={COPY.description} />
      <EscalatedTimeLogs />
      <div className="flex items-center justify-between gap-3">
        <PageTabs aria-label={COPY.views} value={view} onValueChange={setView} items={VIEWS} />
        <RefreshIconButton onClick={() => timelog.reload()} loading={timelog.loading} />
      </div>
      {view === "calendar" ? (
        <AddTimeWorkspace timelog={timelog} doj={user?.doj} />
      ) : (
        <TimelogTable
          entries={timelog.tableEntries}
          total={timelog.tableTotal}
          page={timelog.tablePage}
          size={timelog.tablePageSize}
          loading={timelog.tableLoading}
          failed={timelog.tableFailed}
          onRetry={timelog.reload}
          onPageChange={timelog.onTablePageChange}
          projectOptions={timelog.projectOptions}
          onOpenDay={(dateKey) => {
            timelog.openDay(dateKey);
            setView("calendar");
          }}
          onOpenCalendar={() => setView("calendar")}
        />
      )}
    </>
  );
}
