import Link from "next/link";

import { WebTrakBrand } from "@/components/shared/WebTrakBrand";
import { Button } from "@/components/ui/button";
import { DASHBOARD_ROUTES } from "@/constants/routes";

export default function NotFound() {
  return (
    <main className="grid min-h-dvh place-items-center bg-wt-page-bg px-6 py-10 text-wt-text">
      <div className="w-full max-w-md">
        <WebTrakBrand variant="header" />
        <h1 className="mt-8 text-2xl font-semibold tracking-[-0.015em]">This page doesn&apos;t exist</h1>
        <p className="mt-1.5 text-sm text-wt-text-muted">The address may be mistyped, or the page has moved. (404)</p>
        <div className="mt-5 flex flex-wrap gap-2">
          <Button nativeButton={false} render={<Link href={DASHBOARD_ROUTES.overview} />}>Back to the dashboard</Button>
          <Button variant="outline" nativeButton={false} render={<Link href="/login" />}>Sign in</Button>
        </div>
      </div>
    </main>
  );
}
