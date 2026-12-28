import { Checkbox } from "@/components/ui/checkbox";

/** Whether a catalogue item is in use, and what turning it off does. */
export function ActiveField({ checked, onChange, hint }: { checked: boolean; onChange: (next: boolean) => void; hint: string }) {
  return (
    <label className="flex cursor-pointer items-start gap-2.5 text-sm text-wt-text">
      <Checkbox className="mt-0.5" checked={checked} onCheckedChange={(next) => onChange(Boolean(next))} />
      <span>
        <span className="block font-medium">Active</span>
        <span className="block text-xs text-wt-text-muted">{hint}</span>
      </span>
    </label>
  );
}
