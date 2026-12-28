import { Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tooltip } from "@/components/ui/tooltip";
import { TIMELOG_TASK_COPY as COPY } from "@/constants/settings";
import type { TaskDraft } from "@/hooks/settings/useTimelogTaskForm";

interface TimelogTaskRowProps {
  task: TaskDraft;
  position: number;
  onChange: (patch: Partial<TaskDraft>) => void;
  onRemove: () => void;
}

/** One task on one line; on a phone its fields stack. */
export function TimelogTaskRow({ task, position, onChange, onRemove }: TimelogTaskRowProps) {
  const named = (field: string) => `${field}, task ${position}`;
  const removeLabel = `Remove ${task.label || `task ${position}`}`;
  return (
    <li className="grid gap-2 py-3 md:grid-cols-[10rem_12rem_minmax(0,1fr)_2.125rem] md:py-1">
      <Input required aria-label={named(COPY.key)} placeholder={COPY.key} value={task.key} onChange={(event) => onChange({ key: event.target.value.toUpperCase() })} />
      <Input required aria-label={named(COPY.name)} placeholder={COPY.name} value={task.label} onChange={(event) => onChange({ label: event.target.value })} />
      <Input aria-label={named(COPY.subtasks)} placeholder={COPY.subtasks} title={task.subtasks} value={task.subtasks} onChange={(event) => onChange({ subtasks: event.target.value })} />
      <Tooltip label={removeLabel}>
        <Button type="button" variant="ghost" size="icon" aria-label={removeLabel} onClick={onRemove}><Trash2 aria-hidden /></Button>
      </Tooltip>
    </li>
  );
}
