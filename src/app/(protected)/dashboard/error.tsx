"use client";

import { ErrorPanel } from "@/components/auth/ErrorPanel";

export default function DashboardError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <ErrorPanel
      error={error}
      reset={reset}
      context="Dashboard Error Boundary"
      title="This page stopped working"
      description="Try again first. What you typed may still be there after a reload."
    />
  );
}
