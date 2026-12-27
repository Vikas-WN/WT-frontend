"use client";

import { RefreshCw } from "lucide-react";

import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { Button } from "@/components/ui/button";

type LoadFailedProps = {
  /** What could not be loaded, e.g. "the approvals". */
  what: string;
  onRetry: () => void;
  /** "inline" for a spot inside a card that has other content; "panel" for a whole section. */
  variant?: "panel" | "inline";
};

/** A failed load must never look like "nothing here": say it failed and let the person try again. */
export function LoadFailed({ what, onRetry, variant = "panel" }: LoadFailedProps) {
  return (
    <EmptyState
      variant={variant}
      title={`Couldn't load ${what}`}
      description="Check your connection and try again."
      action={
        <Button type="button" variant="outline" size="sm" onClick={onRetry}>
          <RefreshCw className="size-3.5" aria-hidden /> Try again
        </Button>
      }
    />
  );
}
