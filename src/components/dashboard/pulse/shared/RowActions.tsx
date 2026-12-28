import { Pencil, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";

/** Edit and delete at the end of a row, always in sight: hidden buttons can't be found by touch. */
export function RowActions({ name, onEdit, onDelete, deleteLabel = "Delete" }: { name: string; onEdit?: () => void; onDelete?: () => void; deleteLabel?: string }) {
  return (
    <div className="flex shrink-0 gap-0.5">
      {onEdit ? <Button type="button" variant="ghost" size="icon-sm" onClick={onEdit} aria-label={`Edit ${name}`}><Pencil aria-hidden /></Button> : null}
      {onDelete ? <Button type="button" variant="ghost" size="icon-sm" onClick={onDelete} aria-label={`${deleteLabel} ${name}`}><Trash2 aria-hidden /></Button> : null}
    </div>
  );
}
