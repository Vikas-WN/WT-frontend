import { LazySpacePageClient } from "@/components/dashboard/lazyPages";

export default async function DashboardSpacePage({ params }: { params: Promise<{ key: string }> }) {
  const { key } = await params;
  // Another space is another page: nothing of the one before stays behind.
  return <LazySpacePageClient key={key} spaceKey={key.toUpperCase()} />;
}
