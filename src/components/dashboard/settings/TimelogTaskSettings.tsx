"use client";

import { Plus } from "lucide-react";

import { LoadFailed } from "@/components/dashboard/pulse/shared/LoadFailed";
import { TableRowsSkeleton } from "@/components/dashboard/ui/SectionSkeleton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SETTINGS_COPY, TIMELOG_TASK_COPY as COPY } from "@/constants/settings";
import { MAX_HOURS_LIMIT, MAX_HOURS_STEP, useTimelogTaskForm } from "@/hooks/settings/useTimelogTaskForm";
import { DEFAULT_MAX_ENTRY_HOURS } from "@/utils/timelog/entryTimes";
import { SettingRow } from "./SettingRow";
import { SettingsSection } from "./SettingsSection";
import { TimelogTaskRow } from "./TimelogTaskRow";

const MAX_HOURS_HINT = `Longer work is split into separate entries. Default ${DEFAULT_MAX_ENTRY_HOURS} hours; half-hour steps up to ${MAX_HOURS_LIMIT}.`;

/** Settings → Time-log tasks (Admin): what people can choose when they log time. */
export function TimelogTaskSettings() {
  const form = useTimelogTaskForm();
  const { query, tasks } = form;
  return (
    <SettingsSection id="timelog-tasks" title={COPY.title} description={COPY.description} meta="Admin">
      {query.isLoading ? <TableRowsSkeleton rows={4} columns={3} /> : null}
      {query.isError ? <div className="p-4"><LoadFailed what="the task settings" onRetry={() => void query.refetch()} /></div> : null}
      {query.data ? (
        <>
          <SettingRow title={COPY.maxHours} hint={form.maxHoursValid ? MAX_HOURS_HINT : <span role="alert" className="text-wt-danger">{COPY.maxHoursError}</span>}>
            <Input type="number" inputMode="decimal" required aria-label={COPY.maxHours} aria-invalid={!form.maxHoursValid} min={MAX_HOURS_STEP} max={MAX_HOURS_LIMIT} step={MAX_HOURS_STEP} className="w-24 text-right tabular-nums" value={form.maxHours} onChange={(event) => form.setMaxHours(event.target.value)} />
          </SettingRow>
          <div className="px-4 py-3">
            <div aria-hidden className="hidden grid-cols-[10rem_12rem_minmax(0,1fr)_2.125rem] gap-2 pb-1 text-xs font-medium text-wt-text-muted md:grid">
              <span>{COPY.key} *</span><span>{COPY.name} *</span><span>{COPY.subtasks}</span>
            </div>
            <ul className="divide-y divide-wt-border md:divide-y-0">
              {tasks.map((task, index) => (
                <TimelogTaskRow key={index} task={task} position={index + 1} onChange={(patch) => form.updateTask(index, patch)} onRemove={() => form.removeTask(index)} />
              ))}
            </ul>
            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
              <Button variant="ghost" size="sm" type="button" onClick={form.addTask}><Plus aria-hidden />{COPY.add}</Button>
              <span className="text-xs text-wt-text-muted">{COPY.subtasksHint}</span>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3 px-4 py-3">
            <Button type="button" variant="outline" disabled={!tasks.length || !form.maxHoursValid || form.saving} onClick={form.save}>{form.saving ? SETTINGS_COPY.saving : COPY.save}</Button>
            <p role="status" className="text-sm text-wt-text-muted">{form.message}</p>
          </div>
        </>
      ) : null}
    </SettingsSection>
  );
}
