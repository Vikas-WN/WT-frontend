"use client";

import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/api/httpClient";
import { endpoints } from "@/api/endpoints";
import { Button } from "@/components/ui/button";

type Task = { key: string; label: string; subcategories: string[] };
type Settings = { tasks: Task[] };

export function TimelogTaskSettings() {
  const client = useQueryClient();
  const query = useQuery({
    queryKey: ["timelog-task-settings"],
    queryFn: () => apiClient.get<Settings>(endpoints.timelog.taskSettings),
  });
  const [tasks, setTasks] = useState<Task[]>([]);
  const [subtext, setSubtext] = useState<string[]>([]);
  const [message, setMessage] = useState("");
  useEffect(() => {
    if (!query.data) return;
    setTasks(query.data.tasks);
    setSubtext(query.data.tasks.map((task) => task.subcategories.join(", ")));
  }, [query.data]);
  const save = useMutation({
    mutationFn: () => apiClient.put<Settings>(endpoints.timelog.taskSettings, {
      contentType: "application/json",
      body: JSON.stringify({ tasks: tasks.map((task, index) => ({
        ...task, subcategories: subtext[index].split(",").map((s) => s.trim()).filter(Boolean),
      })) }),
    }),
    onSuccess: async () => {
      setMessage("Time-log tasks saved.");
      await client.invalidateQueries({ queryKey: ["timelog-task-settings"] });
      await client.invalidateQueries({ queryKey: ["timelog-options"] });
    },
    onError: () => setMessage("Could not save. Check that task keys and subtasks are unique."),
  });
  function update(index: number, patch: Partial<Task>) {
    setTasks((prev) => prev.map((task, i) => i === index ? { ...task, ...patch } : task));
  }
  return (
    <section className="space-y-4 rounded-3xl border border-wt-border bg-wt-surface-1 p-5">
      <h2 className="text-sm font-semibold">Time-log tasks</h2>
      <p className="text-xs text-wt-text-muted">Configure tasks and comma-separated subtasks for time-log entries. Changes apply across projects.</p>
      {query.isLoading && <p>Loading…</p>}
      {query.isError && <p>Could not load task settings.</p>}
      {tasks.map((task, index) => (
        <div key={index} className="grid gap-2 rounded-xl border border-wt-border p-3">
          <label>Task key
            <input className="block w-full rounded border p-2" value={task.key}
              onChange={(e) => update(index, { key: e.target.value.toUpperCase() })} />
          </label>
          <label>Task name
            <input className="block w-full rounded border p-2" value={task.label}
              onChange={(e) => update(index, { label: e.target.value })} />
          </label>
          <label>Subtasks
            <input className="block w-full rounded border p-2" value={subtext[index] ?? ""}
              onChange={(e) => setSubtext((prev) => prev.map((s, i) => i === index ? e.target.value : s))} />
          </label>
          <Button variant="outline" type="button" onClick={() => {
            setTasks((prev) => prev.filter((_, i) => i !== index));
            setSubtext((prev) => prev.filter((_, i) => i !== index));
          }}>Remove task</Button>
        </div>
      ))}
      <div className="flex gap-2">
        <Button variant="outline" type="button" onClick={() => {
          setTasks((prev) => [...prev, { key: "", label: "", subcategories: [] }]);
          setSubtext((prev) => [...prev, ""]);
        }}>Add task</Button>
        <Button type="button" disabled={!tasks.length || save.isPending || query.isLoading} onClick={() => save.mutate()}>Save</Button>
      </div>
      <p role="status" className="text-sm">{message}</p>
    </section>
  );
}
