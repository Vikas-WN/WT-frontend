"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { SettingsCard } from "@/components/dashboard/spaces/settings/SettingsCard";
import { InputField, TextAreaField } from "@/components/dashboard/ui/forms";
import { spaceHref } from "@/constants/routes";
import { SPACE_LIMITS, SPACE_SETTINGS_COPY as COPY, SPACES_COPY } from "@/constants/spaces";
import { useChangeSpace } from "@/hooks/spaces/useSpaces";
import { showSuccessToast } from "@/lib/toast";
import { spaceService } from "@/services/space.service";
import type { Space } from "@/types/space";
import { cleanSpaceKey, isSpaceKey } from "@/utils/spaces";

export function DetailsSettings({ space }: { space: Space }) {
  const router = useRouter();
  const change = useChangeSpace();
  // The form as typed, until it is saved.
  const [name, setName] = useState(space.name);
  const [key, setKey] = useState(space.key);
  const [description, setDescription] = useState(space.description ?? "");

  const save = () =>
    change.mutate(() => spaceService.update(space.key, { name: name.trim(), description: description.trim(), ...(key !== space.key && { key }) }), {
      onSuccess: (saved) => {
        showSuccessToast(COPY.saved);
        // The key is in this page's address.
        if (saved.key !== space.key) router.replace(`${spaceHref(saved.key)}?view=settings`);
      },
    });

  return (
    <SettingsCard title={COPY.details} hint={COPY.detailsHint} onSave={save} disabled={!name.trim() || !isSpaceKey(key) || change.isPending}>
      <div className="grid gap-4 sm:grid-cols-2">
        <InputField label={SPACES_COPY.name} required value={name} onChange={(text) => setName(text.slice(0, SPACE_LIMITS.name))} />
        <InputField label={SPACES_COPY.key} required disabled={!space.key_can_change} value={key} onChange={(text) => setKey(cleanSpaceKey(text))} description={space.key_can_change ? SPACES_COPY.keyHint(key) : COPY.keyFixed} error={isSpaceKey(key) ? null : SPACES_COPY.keyWrong} />
      </div>
      <TextAreaField label={SPACES_COPY.about} rows={3} value={description} onChange={setDescription} maxLength={SPACE_LIMITS.description} />
    </SettingsCard>
  );
}
