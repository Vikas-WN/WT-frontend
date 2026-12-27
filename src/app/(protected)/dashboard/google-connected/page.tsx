import { Suspense } from "react";

import { GoogleConnectedPageClient } from "@/components/dashboard/settings/GoogleConnectedPageClient";

export default function GoogleConnectedPage() {
  return (
    <Suspense>
      <GoogleConnectedPageClient />
    </Suspense>
  );
}
