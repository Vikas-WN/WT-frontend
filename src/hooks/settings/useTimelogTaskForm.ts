"use client";

import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { TIMELOG_TASK_COPY as COPY } from "@/constants/settings";
import { timelogTaskSettingsService } from "@/services/timelogTaskSettings.service";
import { DEFAULT_MAX_ENTRY_HOURS } from "@/utils/timelog/entryTimes";

const SETTINGS_KEY = ["timelog-task-settings"] as const;
const OPTIONS_KEY = ["timelog-options"] as const;
export const MAX_HOURS_STEP = 0.5;
export const MAX_HOURS_LIMIT = 24;

/** A task while it is edited: subtasks are one comma-separated text. */
export interface TaskDraft { key: string; label: string; subtasks: string }

export function useTimelogTaskForm() {
  const client = useQueryClient();
  const query = useQuery({ queryKey: SETTINGS_KEY, queryFn: timelogTaskSettingsService.get });
  // Edits that are not saved yet.
  const [tasks, setTasks] = useState<TaskDraft[]>([]);
  // Kept as text so the admin can clear and retype the number; validated before saving.
  const [maxHours, setMaxHours] = useState(String(DEFAULT_MAX_ENTRY_HOURS));
  // What the last save said.
  const [message, setMessage] = useState("");

  // Take on what the server says whenever it (re)loads.
  useEffect(() => {
    if (!query.data) return;
    setTasks(query.data.tasks.map((task) => ({ key: task.key, label: task.label, subtasks: task.subcategories.join(", ") })));
    setMaxHours(String(query.data.max_entry_hours ?? DEFAULT_MAX_ENTRY_HOURS));
  }, [query.data]);

  const hours = Number(maxHours);
  const maxHoursValid = Number.isFinite(hours) && hours >= MAX_HOURS_STEP && hours <= MAX_HOURS_LIMIT && Number.isInteger(hours / MAX_HOURS_STEP);

  const save = useMutation({
    mutationFn: () => timelogTaskSettingsService.save({
      max_entry_hours: hours,
      tasks: tasks.map((task) => ({ key: task.key, label: task.label, subcategories: task.subtasks.split(",").map((part) => part.trim()).filter(Boolean) })),
    }),
    onSuccess: async () => {
      setMessage(COPY.saved);
      await client.invalidateQueries({ queryKey: SETTINGS_KEY });
      await client.invalidateQueries({ queryKey: OPTIONS_KEY });
    },
    onError: () => setMessage(COPY.failed),
  });

  return {
    query,
    tasks,
    maxHours,
    maxHoursValid,
    message,
    saving: save.isPending,
    setMaxHours,
    updateTask: (index: number, patch: Partial<TaskDraft>) => setTasks((current) => current.map((task, i) => (i === index ? { ...task, ...patch } : task))),
    addTask: () => setTasks((current) => [...current, { key: "", label: "", subtasks: "" }]),
    removeTask: (index: number) => setTasks((current) => current.filter((_, i) => i !== index)),
    save: () => save.mutate(),
  };
}
