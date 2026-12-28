import type { ReactNode } from "react";

import { Checkbox } from "@/components/ui/checkbox";

function RowText({ title, hint, titleId }: { title: string; hint?: ReactNode; titleId?: string }) {
  return (
    <span className="min-w-0">
      <span id={titleId} className="block text-sm font-medium text-wt-text">{title}</span>
      {hint ? <span className="mt-0.5 block max-w-[64ch] text-xs text-wt-text-muted">{hint}</span> : null}
    </span>
  );
}

/** Label and one line of explanation on the left, the control on the right. */
export function SettingRow({ title, hint, titleId, children }: { title: string; hint?: ReactNode; titleId?: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-8">
      <RowText title={title} hint={hint} titleId={titleId} />
      <div className="min-w-0 sm:shrink-0">{children}</div>
    </div>
  );
}

/** A yes or no. The whole row is the label. */
export function SettingToggle({ title, hint, checked, disabled, onChange }: {
  title: string;
  hint?: ReactNode;
  checked: boolean;
  disabled?: boolean;
  onChange: (next: boolean) => void;
}) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-6 px-4 py-3 transition-colors hover:bg-wt-surface-2 has-data-disabled:cursor-not-allowed">
      <RowText title={title} hint={hint} />
      <Checkbox checked={checked} disabled={disabled} onCheckedChange={(next) => onChange(next === true)} />
    </label>
  );
}
