"use client";

import { Button } from "@/components/ui/button";

export function SessionIdleWarningDialog({
  open,
  minutesRemaining,
  onStaySignedIn,
}: {
  open: boolean;
  minutesRemaining: number;
  onStaySignedIn: () => void;
}) {
  if (!open) return null;

  const minutesLabel = minutesRemaining === 1 ? "1 minute" : `${minutesRemaining} minutes`;

  return (
    <div
      className="fixed inset-0 z-[190] flex items-center justify-center bg-slate-950/40 p-4 dark:bg-black/60"
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="session-idle-warning-title"
        aria-describedby="session-idle-warning-description"
        className="w-full max-w-md rounded-xl border border-wt-border bg-wt-surface-1 p-5 shadow-lg"
        onClick={(event) => event.stopPropagation()}
      >
        <h2
          id="session-idle-warning-title"
          className="text-lg font-semibold text-wt-text"
        >
          Still there?
        </h2>
        <p
          id="session-idle-warning-description"
          className="mt-1.5 text-sm text-wt-text-muted"
        >
          You will be signed out in {minutesLabel} because nothing has happened here for a while.
        </p>
        <div className="mt-5 flex">
          <Button type="button" variant="brand" autoFocus onClick={onStaySignedIn}>
            Stay signed in
          </Button>
        </div>
      </div>
    </div>
  );
}
