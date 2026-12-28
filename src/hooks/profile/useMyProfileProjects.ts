"use client";

import { useQuery } from "@tanstack/react-query";

import { hrmsService } from "@/services/hrms.service";
import { buildProfileAssignedProjects, buildProfileRowsFromMyAllocationsDetail } from "@/utils/dashboard/projects";

type Rows = Array<Record<string, unknown>>;
const NO_ROWS: Rows = [];
const payload = (result: PromiseSettledResult<{ data?: unknown }>) => (result.status === "fulfilled" ? (result.value.data ?? result.value) : undefined);

/** The signed-in person's projects. The detailed list is used when there is one, else the assigned projects. */
export function useMyProfileProjects(enabled: boolean) {
  const query = useQuery({
    queryKey: ["my-profile", "projects"],
    enabled,
    queryFn: async (): Promise<Rows> => {
      const [detail, assigned, allocations] = await Promise.allSettled([
        hrmsService.getMyAllocationsDetail(),
        hrmsService.getAssignedProjects(),
        hrmsService.getMyAllocations(),
      ]);
      if (detail.status === "fulfilled") {
        const rows = buildProfileRowsFromMyAllocationsDetail(payload(detail));
        if (rows.length) return rows;
      }
      return buildProfileAssignedProjects(payload(assigned) ?? [], payload(allocations));
    },
  });
  return { rows: query.data ?? NO_ROWS, loading: query.isLoading };
}
