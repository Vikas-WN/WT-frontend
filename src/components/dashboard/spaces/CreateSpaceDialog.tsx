"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { WtFormDialog } from "@/components/allocation/WtFormDialog";
import { InputField, SelectField, TextAreaField } from "@/components/dashboard/ui/forms";
import { spaceHref } from "@/constants/routes";
import { SPACE_LIMITS, SPACES_COPY as COPY } from "@/constants/spaces";
import { useCreateSpace } from "@/hooks/spaces/useSpaces";
import { showSuccessToast } from "@/lib/toast";
import type { SpaceProjectChoice } from "@/types/space";
import { cleanSpaceKey, isSpaceKey } from "@/utils/spaces";

export function CreateSpaceDialog({ choices, onClose }: { choices: readonly SpaceProjectChoice[]; onClose: () => void }) {
  const router = useRouter();
  const create = useCreateSpace();
  const only = choices.length === 1 ? choices[0] : null;
  // The form as typed, until it is sent. Name and key follow the project until they are changed.
  const [projectId, setProjectId] = useState(only ? String(only.project_id) : "");
  const [name, setName] = useState(only?.project_name ?? "");
  const [key, setKey] = useState(only?.key ?? "");
  const [description, setDescription] = useState("");

  function pick(id: string) {
    const project = choices.find((one) => String(one.project_id) === id);
    setProjectId(id);
    setName(project?.project_name.slice(0, SPACE_LIMITS.name) ?? "");
    setKey(project?.key ?? "");
  }

  function send() {
    create.mutate(
      { project_id: Number(projectId), key, name: name.trim(), description: description.trim() },
      {
        onSuccess: (space) => {
          showSuccessToast(COPY.created);
          router.push(spaceHref(space.key));
        },
      }
    );
  }

  return (
    <WtFormDialog open title={COPY.create} submitLabel={COPY.create} onClose={onClose} onSubmit={send} loading={create.isPending} submitDisabled={!projectId || !name.trim() || !isSpaceKey(key)} maxWidthClass="max-w-lg">
      <div className="space-y-4">
        <SelectField label={COPY.project} required value={projectId} onChange={pick} placeholder={COPY.pickProject} options={choices.map((one) => ({ value: String(one.project_id), label: one.project_name }))} />
        <InputField label={COPY.name} required value={name} onChange={(text) => setName(text.slice(0, SPACE_LIMITS.name))} />
        <InputField label={COPY.key} required value={key} onChange={(text) => setKey(cleanSpaceKey(text))} description={COPY.keyHint(key)} error={key && !isSpaceKey(key) ? COPY.keyWrong : null} />
        <TextAreaField label={COPY.about} rows={3} value={description} onChange={setDescription} maxLength={SPACE_LIMITS.description} />
      </div>
    </WtFormDialog>
  );
}
