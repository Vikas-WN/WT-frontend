import { RequiredHint } from "@/components/ui/required-mark";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { UI_COPY } from "@/constants/uiCopy";
import { cn } from "@/lib/utils";

type FormActionBarProps = {
  onCancel: () => void;
  onSave: () => void;
  cancelLabel?: string;
  saveLabel?: string;
  savingLabel?: string;
  saving?: boolean;
  disabled?: boolean;
  hint?: ReactNode;
  /** Pin to the bottom of the scroll area while editing long forms. */
  sticky?: boolean;
  className?: string;
  children?: ReactNode;
};

const actionButtonClass =
  "w-full sm:w-auto";

export function FormActionBar({
  onCancel,
  onSave,
  cancelLabel = UI_COPY.cancel,
  saveLabel = UI_COPY.saveChanges,
  savingLabel = UI_COPY.saving,
  saving = false,
  disabled = false,
  hint,
  sticky = true,
  className = "",
  children,
}: FormActionBarProps) {
  const isDisabled = disabled || saving;

  return (
    <div
      className={cn(
        "border-t border-wt-border bg-wt-surface-1 px-4 py-3",
        sticky
          ? "sticky bottom-0 z-10"
          : null,
        className
      )}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0 flex-1">
          {children}
          <RequiredHint />
          {hint ? <p className="text-sm text-wt-text-muted">{hint}</p> : null}
        </div>
        <div className="flex shrink-0 flex-col gap-2 sm:flex-row sm:items-center">
          <Button
            type="button"
            variant="outline"
            className={actionButtonClass}
            disabled={isDisabled}
            onClick={onCancel}
          >
            {cancelLabel}
          </Button>
          <Button
            type="button"
            variant="brand"
            className={actionButtonClass}
            disabled={isDisabled}
            onClick={onSave}
          >
            {saving ? savingLabel : saveLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}
