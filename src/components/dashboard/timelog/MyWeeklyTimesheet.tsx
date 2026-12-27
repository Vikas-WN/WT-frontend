"use client";

import { useState } from "react";
import { SegmentedTabs } from "@/components/dashboard/ui/SegmentedTabs";
import { CONTENT_CARD_CLASS } from "@/components/dashboard/ui/uiLayout";
import { RefreshIconButton } from "@/components/dashboard/ui/RefreshIconButton";
import { AddTimeWorkspace } from "@/components/dashboard/timelog/AddTimeWorkspace";
import { TimelogTable } from "@/components/dashboard/timelog/TimelogTable/TimelogTable";
import { useDayTimelog } from "@/hooks/timelog/useDayTimelog";
import { useAuth } from "@/context/AuthContext";

export function MyWeeklyTimesheet() {
  const { user } = useAuth();
  const timelog = useDayTimelog();
  // UI state. A Timelog Approved/Rejected notification deep-links to a specific date, but only the calendar view
  // surfaces that day; the table view ignores it. Start there so the deep link is visible instead of landing on an
  // unrelated page of "All entries".
  const [viewMode, setViewMode] = useState<"calendar" | "table">(() =>
    timelog.hasDeepLinkedDate ? "calendar" : "table"
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <SegmentedTabs
          label="View mode"
          value={viewMode}
          onChange={(v) => setViewMode(v as "calendar" | "table")}
          options={[
            { value: "table", label: "All entries" },
            { value: "calendar", label: "Add time logs" },
          ]}
        />
        <RefreshIconButton onClick={() => timelog.reload()} loading={timelog.loading} />
      </div>
      {viewMode === "calendar" ? (
        <AddTimeWorkspace timelog={timelog} doj={user?.doj} />
      ) : (
        <div className={`${CONTENT_CARD_CLASS} space-y-4 p-5`}>
          <TimelogTable
            entries={timelog.tableEntries}
            total={timelog.tableTotal}
            page={timelog.tablePage}
            size={timelog.tablePageSize}
            loading={timelog.tableLoading}
            onPageChange={timelog.onTablePageChange}
            projectOptions={timelog.projectOptions}
          />
        </div>
      )}
    </div>
  );
}
