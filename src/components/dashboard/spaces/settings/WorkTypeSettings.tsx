"use client";

import { Plus } from "lucide-react";

import { RowTools } from "@/components/dashboard/spaces/settings/RowTools";
import { SettingsCard } from "@/components/dashboard/spaces/settings/SettingsCard";
import { WORK_TYPE_ICONS, WorkTypeIcon } from "@/components/dashboard/spaces/WorkTypeIcon";
import { DropdownSelect } from "@/components/dashboard/ui/DropdownSelect";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SPACE_LIMITS, SPACE_SETTINGS_COPY as COPY, WORK_LEVEL_OPTIONS } from "@/constants/spaces";
import { useRows } from "@/hooks/spaces/useRows";
import { useChangeSpace } from "@/hooks/spaces/useSpaces";
import { showSuccessToast } from "@/lib/toast";
import { spaceService } from "@/services/space.service";
import type { Space, WorkLevel, WorkTypeInput } from "@/types/space";

const ICON_OPTIONS = Object.entries(WORK_TYPE_ICONS).map(([value, { label }]) => ({ value, label }));

export function WorkTypeSettings({ space }: { space: Space }) {
  const change = useChangeSpace();
  const { rows, set, add, remove, shift, ready } = useRows<WorkTypeInput>(space.work_types);
  const save = () =>
    change.mutate(() => spaceService.setWorkTypes(space.key, rows.map(({ id, name, level, icon }) => ({ id, name: name.trim(), level, icon }))), { onSuccess: () => showSuccessToast(COPY.saved) });

  return (
    <SettingsCard title={COPY.types} hint={COPY.typesHint} onSave={save} disabled={!ready || change.isPending}>
      <ul className="space-y-2">
        {rows.map((row, index) => (
          <li key={row.key} className="flex flex-wrap items-center gap-2">
            <WorkTypeIcon type={row} />
            <Input aria-label={COPY.name} value={row.name} maxLength={SPACE_LIMITS.rowName} onChange={(event) => set(row.key, { name: event.target.value })} className="min-w-40 flex-1" />
            <div className="w-56"><DropdownSelect aria-label={COPY.level} value={row.level} clearSelectionOnEmptyInput={false} showClear={false} onChange={(level) => { if (level) set(row.key, { level: level as WorkLevel }); }} options={WORK_LEVEL_OPTIONS} /></div>
            <div className="w-32"><DropdownSelect aria-label={COPY.icon} value={row.icon} clearSelectionOnEmptyInput={false} showClear={false} onChange={(icon) => { if (icon) set(row.key, { icon }); }} options={ICON_OPTIONS} /></div>
            <RowTools name={row.name} index={index} count={rows.length} onShift={(by) => shift(index, by)} onRemove={() => remove(row.key)} />
          </li>
        ))}
      </ul>
      <Button variant="outline" size="sm" onClick={() => add({ name: "", level: "STANDARD", icon: "task" })}><Plus aria-hidden /> {COPY.addType}</Button>
    </SettingsCard>
  );
}
