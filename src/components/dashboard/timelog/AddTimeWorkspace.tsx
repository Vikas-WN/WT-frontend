"use client";

import { useRef } from "react";
import { DayEntriesPanel } from "@/components/dashboard/timelog/DayEntriesPanel/DayEntriesPanel";
import { DayEntryForm } from "@/components/dashboard/timelog/DayEntryForm/DayEntryForm";
import { NonWorkingDayDialog } from "@/components/dashboard/timelog/NonWorkingDayDialog";
import { TimelogCalendar } from "@/components/dashboard/timelog/TimelogCalendar/TimelogCalendar";
import { WeekGlance } from "@/components/dashboard/timelog/WeekGlance";
import { useAddTimelogGuard } from "@/hooks/timelog/useAddTimelogGuard";
import type { useDayTimelog } from "@/hooks/timelog/useDayTimelog";
import { inputValueToApiDate } from "@/utils/apiDate";
import { weekInView } from "@/utils/timelog/weekProgress";

type Props = { timelog: ReturnType<typeof useDayTimelog>; doj?: string };

/** Bring the day panel into view when it sits below the calendar (narrow screens); do nothing when it is beside it. */
function revealIfBelow(panel: HTMLElement | null) {
  if (!panel || panel.getBoundingClientRect().top < window.innerHeight * 0.6) return;
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  panel.scrollIntoView({ block: "start", behavior: calm ? "auto" : "smooth" });
}

/** The calendar view: the week, the month and the chosen day together, so logging never hides the calendar. */
export function AddTimeWorkspace({ timelog, doj }: Props) {
  const { selectedDate, wave } = timelog;
  const waveDate = wave?.dateKey ?? null;
  const guard = useAddTimelogGuard(selectedDate, timelog.leaveByDate, timelog.openAddForm, timelog.changeEntryDate);
  const panelRef = useRef<HTMLDivElement>(null);

  const openDay = (dateKey: string) => {
    timelog.selectDate(dateKey);
    revealIfBelow(panelRef.current);
  };

  return (
    <>
      <div className="@container">
        <div className="space-y-4">
          <WeekGlance days={weekInView(timelog.calendar.days, selectedDate)} selectedDate={selectedDate} onSelectDate={openDay} />
          <div className="grid items-start gap-4 @min-[62rem]:grid-cols-[minmax(0,1fr)_23rem]">
            <TimelogCalendar
              calendar={timelog.calendar}
              selectedDate={selectedDate}
              loading={timelog.monthLoading}
              viewYear={timelog.viewYear}
              viewMonth={timelog.viewMonth}
              doj={doj}
              onSelectDate={openDay}
              onNavigate={timelog.navigateMonth}
              onGoToToday={timelog.goToToday}
              onGoToMonth={timelog.goToMonth}
            />
            {selectedDate ? (
              // Side by side, the calendar sets the height and the panel fills it (its entries scroll); stacked, it grows.
              <div ref={panelRef} className="min-w-0 scroll-mt-4 @min-[62rem]:relative @min-[62rem]:self-stretch @min-[62rem]:*:absolute @min-[62rem]:*:inset-0">
                <DayEntriesPanel
                  selectedDate={selectedDate}
                  entries={timelog.selectedDayEntries}
                  wave={waveDate === selectedDate ? wave : null}
                  usualHours={timelog.selectedUsualHours}
                  loading={timelog.dayLoading}
                  actionLoading={timelog.actionLoading}
                  error={timelog.error}
                  onRetry={timelog.reload}
                  projectOptions={timelog.projectOptions}
                  onAdd={guard.requestAdd}
                  onEdit={timelog.openEditForm}
                  onDelete={timelog.deleteEntry}
                  onSubmit={timelog.submitDay}
                />
              </div>
            ) : null}
          </div>
        </div>
      </div>
      {timelog.showEntryForm ? (
        <DayEntryForm
          key={timelog.editingEntry?.id ?? "new"}
          entry={timelog.editingEntry}
          dayEntries={timelog.selectedDayEntries}
          projectOptions={timelog.projectOptions}
          actionLoading={timelog.actionLoading}
          maxEntryHours={timelog.maxEntryHours}
          selectedDate={selectedDate ?? ""}
          onDateChange={guard.requestDateChange}
          onSave={timelog.addEntry}
          onSaveAndSubmit={timelog.saveAndSubmitEntry}
          onUpdate={timelog.updateEntry}
          onCancel={timelog.closeForm}
        />
      ) : null}
      <NonWorkingDayDialog
        reason={guard.pending}
        dateLabel={guard.pendingDate ? inputValueToApiDate(guard.pendingDate) : ""}
        onConfirm={guard.confirm}
        onCancel={guard.cancel}
      />
    </>
  );
}
