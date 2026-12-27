"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { legacySectionPath } from "@/utils/developerPortal/endpoints";

/**
 * /integrations-api was one long page, so people have links such as /integrations-api#projects. The redirect keeps the
 * "#projects", which only the browser can see: an effect sends it on to the page that has that section now.
 */
export function useLegacySection() {
  const router = useRouter();
  useEffect(() => {
    const target = legacySectionPath(window.location.hash);
    if (target) router.replace(target);
  }, [router]);
}
