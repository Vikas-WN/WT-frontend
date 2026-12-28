"use client";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { RefreshCw } from "lucide-react";

type RefreshIconButtonProps = {
  onClick: () => void;
  disabled?: boolean;
  loading?: boolean;
  label?: string;
  className?: string;
};

/**
 * Minimal icon-only refresh control.
 */
export function RefreshIconButton({
  onClick,
  disabled = false,
  loading = false,
  label = "Refresh",
  className,
}: RefreshIconButtonProps) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      onClick={onClick}
      disabled={disabled || loading}
      aria-label={label}
      title={label}
      className={cn(
        "shrink-0 disabled:opacity-40",
        className
      )}
    >
      <RefreshCw
        className={cn("size-4", loading && "animate-spin")}
        aria-hidden
      />
    </Button>
  );
}
