import Link from "next/link";

import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { PageHero } from "@/components/dashboard/ui/PageHero";
import { LearningPageShell } from "@/components/learning-development/LearningPageShell";
import { Button } from "@/components/ui/button";
import { TRAININGS_HREF } from "@/constants/learning";

/** Old addresses: this part of learning now lives inside each training. */
export function LearningHubRedirect({ feature }: { feature: string }) {
  return (
    <LearningPageShell>
      <PageHero title={feature} />
      <EmptyState
        title="Open a training first"
        description={`Each training has its own ${feature.toLowerCase()}, in the tabs on its page.`}
        action={<Button nativeButton={false} render={<Link href={TRAININGS_HREF} />}>Browse trainings</Button>}
      />
    </LearningPageShell>
  );
}
