"use client";

import { useState } from "react";

import { WtFormDialog } from "@/components/allocation/WtFormDialog";
import type { SprintStep } from "@/components/dashboard/spaces/backlog/SprintHead";
import { ApiDateField, InputField, SelectField, TextAreaField } from "@/components/dashboard/ui/forms";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { SPRINT_COPY as COPY, SPRINT_DAYS, SPRINT_LIMITS } from "@/constants/spaces";
import { useChangeSpace } from "@/hooks/spaces/useSpaces";
import { showSuccessToast } from "@/lib/toast";
import { spaceService } from "@/services/space.service";
import type { PlanSection, Space, Sprint } from "@/types/space";
import { nextSprintName, openSprints, sprintLengthFits, sprintPlan } from "@/utils/sprints";

export type OpenSprintDialog = { step: "create"; sprint?: undefined; section?: undefined } | { step: SprintStep; sprint: Sprint; section: PlanSection };

/** Planning, changing, starting, ending or removing a sprint. */
export function SprintDialog({ space, dialog, onClose }: { space: Space; dialog: OpenSprintDialog; onClose: () => void }) {
  const { step, sprint, section } = dialog;
  const change = useChangeSpace();
  const run = (ask: Parameters<typeof change.mutate>[0], said: string) => change.mutate(ask, { onSuccess: () => { showSuccessToast(said); onClose(); } });
  const plan = sprint ? sprintPlan(sprint, new Date(), SPRINT_DAYS) : null;
  // The form as typed, until it is sent.
  const [name, setName] = useState(sprint?.name ?? nextSprintName(space.sprints, COPY.word));
  const [goal, setGoal] = useState(sprint?.goal ?? "");
  const [from, setFrom] = useState((step === "start" ? plan?.start : sprint?.start_date) ?? "");
  const [to, setTo] = useState((step === "start" ? plan?.end : sprint?.end_date) ?? "");
  const [rest, setRest] = useState("");
  const fits = sprintLengthFits(from, to, SPRINT_LIMITS.days);

  const dates = (
    <div>
      <div className="grid gap-4 sm:grid-cols-2">
        <ApiDateField label={COPY.from} required={step === "start"} value={from} onChange={setFrom} />
        <ApiDateField label={COPY.to} required={step === "start"} value={to} min={from || undefined} onChange={setTo} />
      </div>
      {fits ? null : <p role="alert" className="mt-1.5 text-sm text-wt-danger">{COPY.tooLong}</p>}
    </div>
  );

  switch (step) {
    case "remove":
      return <ConfirmDialog open tone="danger" title={COPY.removeTitle(sprint.name)} description={COPY.removeHint} confirmLabel={COPY.remove} loading={change.isPending} onCancel={onClose} onConfirm={() => run(() => spaceService.removeSprint(space.key, sprint.id), COPY.removed)} />;
    case "start":
      return (
        <WtFormDialog open maxWidthClass="max-w-lg" title={COPY.startTitle(sprint.name)} description={COPY.startHint} submitLabel={COPY.start} loading={change.isPending} submitDisabled={!from || !to || !fits} onClose={onClose} onSubmit={() => run(() => spaceService.startSprint(space.key, sprint.id, from, to), COPY.started)}>
          {dates}
        </WtFormDialog>
      );
    case "end":
      return (
        <WtFormDialog open maxWidthClass="max-w-lg" title={COPY.endTitle(sprint.name)} description={COPY.endDone(section.done, section.total)} submitLabel={COPY.end} loading={change.isPending} onClose={onClose} onSubmit={() => run(() => spaceService.endSprint(space.key, sprint.id, rest ? Number(rest) : null), COPY.ended)}>
          {section.done < section.total ? <SelectField label={COPY.endRest} value={rest} placeholder={COPY.backlog} onChange={setRest} options={openSprints(space.sprints).filter((one) => one.id !== sprint.id).map((one) => ({ value: String(one.id), label: one.name }))} /> : null}
        </WtFormDialog>
      );
    default:
      return (
        <WtFormDialog open maxWidthClass="max-w-lg" title={sprint ? COPY.edit : COPY.create} submitLabel={sprint ? COPY.save : COPY.create} loading={change.isPending} submitDisabled={!name.trim() || !fits} onClose={onClose} onSubmit={() => run(() => spaceService.saveSprint(space.key, sprint?.id ?? null, { name: name.trim(), goal: goal.trim(), start_date: from || null, end_date: to || null }), COPY.saved)}>
          <div className="space-y-4">
            <InputField label={COPY.name} required value={name} onChange={(text) => setName(text.slice(0, SPRINT_LIMITS.name))} />
            <TextAreaField label={COPY.goal} rows={2} value={goal} placeholder={COPY.goalHint} onChange={setGoal} maxLength={SPRINT_LIMITS.goal} />
            {dates}
          </div>
        </WtFormDialog>
      );
  }
}
