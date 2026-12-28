import { Checkbox } from "@/components/ui/checkbox";
import { formatRoleLabel } from "@/utils/roles";

/** The roles a key may have, as plain checkboxes. */
export function RoleCheckList({ options, value, onChange }: { options: readonly string[]; value: readonly string[]; onChange: (next: string[]) => void }) {
  const toggle = (role: string) => onChange(value.includes(role) ? value.filter((item) => item !== role) : [...value, role]);
  return (
    <div className="grid gap-x-6 sm:grid-cols-2">
      {options.map((role) => (
        <label key={role} className="flex min-h-8 cursor-pointer items-center gap-2.5 text-sm text-wt-text pointer-coarse:min-h-11">
          <Checkbox checked={value.includes(role)} onCheckedChange={() => toggle(role)} />
          {formatRoleLabel(role)}
        </label>
      ))}
    </div>
  );
}
