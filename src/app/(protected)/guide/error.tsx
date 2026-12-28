"use client";

import { ErrorPanel } from "@/components/auth/ErrorPanel";

export default function GuideError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <ErrorPanel
      error={error}
      reset={reset}
      context="Guide Error Boundary"
      title="The guide couldn't load"
      description="Try again. If it keeps happening, tell IT."
    />
  );
}
