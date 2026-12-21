"use client";

import { useState } from "react";
import { SegmentedTabs } from "@/components/dashboard/ui/SegmentedTabs";
import { CONTENT_CARD_CLASS } from "@/components/dashboard/ui/uiLayout";
import { RefreshIconButton } from "@/components/dashboard/ui/RefreshIconButton";
import { TimelogCalendar } from "@/components/dashboard/timelog/TimelogCalendar/TimelogCalendar";
import { DayEntriesPanel } from "@/components/dashboard/timelog/DayEntriesPanel/DayEntriesPanel";
import { DayEntryForm } from "@/components/dashboard/timelog/DayEntryForm/DayEntryForm";
import { TimelogTable } from "@/components/dashboard/timelog/TimelogTable/TimelogTable";
import { useDayTimelog } from "@/hooks/timelog/useDayTimelog";
import { useAddTimelogGuard } from "@/hooks/timelog/useAddTimelogGuard";
import { NonWorkingDayDialog } from "@/components/dashboard/timelog/NonWorkingDayDialog";
import { inputValueToApiDate } from "@/utils/apiDate";
import { useAuth } from "@/context/AuthContext";

export function MyWeeklyTimesheet() {
  const { user } = useAuth();

  const {
    calendar,
    selectedDate,
    selectedDayEntries,
    selectedDateTotal,
    projectOptions,
    maxEntryHours,
    loading,
    error,
    actionLoading,
    editingEntry,
    showEntryForm,
    viewYear,
    viewMonth,
    hasDeepLinkedDate,
    navigateMonth,
    goToToday,
    goToMonth,
    selectDate,
    changeEntryDate,
    addEntry,
    saveAndSubmitEntry,
    updateEntry,
    deleteEntry,
    submitDay,
    openAddForm,
    leaveByDate,
    openEditForm,
    closeForm,
    closePanel,
    tableEntries,
    tableTotal,
    tablePage,
    tablePageSize,
    tableLoading,
    onTablePageChange,
    reload,
  } = useDayTimelog();
  const addGuard = useAddTimelogGuard(selectedDate, leaveByDate, openAddForm, changeEntryDate);
  // A Timelog Approved/Rejected notification deep-links to a specific date, but
  // only the calendar view (via TimelogCalendar's selected-cell styling and the
  // day panel below) actually surfaces that day — the table view ignores it
  // entirely. Default there so the deep link is visible instead of landing on
  // an unrelated page of "All Entries".
  const [viewMode, setViewMode] = useState<"calendar" | "table">(() =>
    hasDeepLinkedDate ? "calendar" : "table"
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
        <RefreshIconButton onClick={() => reload()} loading={loading} />
      </div>
      <div className={`${CONTENT_CARD_CLASS} space-y-4 p-5`}>
        {viewMode === "calendar" ? (
          <>
            <TimelogCalendar
              calendar={calendar}
              selectedDate={selectedDate}
              loading={loading}
              viewYear={viewYear}
              viewMonth={viewMonth}
              doj={user?.doj}
              onSelectDate={selectDate}
              onNavigate={navigateMonth}
              onGoToToday={goToToday}
              onGoToMonth={goToMonth}
            />

            {showEntryForm ? (
              <DayEntryForm
                key={editingEntry?.id ?? "new"}
                entry={editingEntry}
                projectOptions={projectOptions}
                actionLoading={actionLoading}
                dayTotalHours={selectedDateTotal}
                maxEntryHours={maxEntryHours}
                selectedDate={selectedDate ?? ""}
                onDateChange={addGuard.requestDateChange}
                onSave={addEntry}
                onSaveAndSubmit={saveAndSubmitEntry}
                onUpdate={updateEntry}
                onCancel={closeForm}
              />
            ) : selectedDate ? (
              <DayEntriesPanel
                selectedDate={selectedDate}
                entries={selectedDayEntries}
                totalHours={selectedDateTotal}
                loading={loading}
                actionLoading={actionLoading}
                error={error}
                projectOptions={projectOptions}
                onAdd={addGuard.requestAdd}
                onEdit={openEditForm}
                onDelete={deleteEntry}
                onSubmit={submitDay}
                onClose={closePanel}
              />
            ) : null}
            <NonWorkingDayDialog
              reason={addGuard.pending}
              dateLabel={addGuard.pendingDate ? inputValueToApiDate(addGuard.pendingDate) : ""}
              onConfirm={addGuard.confirm}
              onCancel={addGuard.cancel}
            />
          </>
        ) : (
          <TimelogTable
            entries={tableEntries}
            total={tableTotal}
            page={tablePage}
            size={tablePageSize}
            loading={tableLoading}
            onPageChange={onTablePageChange}
            projectOptions={projectOptions}
          />
        )}
      </div>
    </div>
  );
}
