"use client";

import { useQuery } from "@tanstack/react-query";
import { PORTAL_QUERY_KEYS } from "@/constants/developerPortal/queryKeys";
import { portalHealthService } from "@/services/portalHealth.service";
import type { PortalHealth } from "@/types/developerPortal";

const CHECK_EVERY_MS = 60_000;
const UNREACHABLE: PortalHealth = { web: "down", api: "unknown" };

export function usePortalHealth() {
  const query = useQuery({
    queryKey: PORTAL_QUERY_KEYS.health,
    queryFn: ({ signal }) => portalHealthService.read(signal),
    refetchInterval: CHECK_EVERY_MS,
    staleTime: 0,
    retry: 1,
  });
  // No answer at all is itself the status: the website can't be reached from here.
  const health = query.isError ? UNREACHABLE : query.data;
  const checkedAt = Math.max(query.dataUpdatedAt, query.errorUpdatedAt);
  return {
    health,
    checking: query.isFetching,
    checkedAt: checkedAt ? new Date(checkedAt).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }) : null,
    check: () => void query.refetch(),
  };
}
