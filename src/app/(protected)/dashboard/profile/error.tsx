"use client";

import { ErrorPanel } from "@/components/auth/ErrorPanel";

export default function ProfileError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <ErrorPanel
      error={error}
      reset={reset}
      context="Profile Error Boundary"
      title="Your profile couldn't load"
      description="Try again. If you were filling out the onboarding form, what you entered should still be there after reloading."
    />
  );
}
