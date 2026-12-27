"use client";

import { useMemo, useState } from "react";
import { DEVELOPER_ENDPOINTS } from "@/constants/developerPortal/endpoints";
import { groupEndpoints } from "@/utils/developerPortal/endpoints";
import { filterEndpoints } from "@/utils/developerPortal/search";

export function useEndpointFilter() {
  // UI state: what is typed in the filter.
  const [query, setQuery] = useState("");
  const shown = useMemo(() => filterEndpoints(query), [query]);
  const groups = useMemo(() => groupEndpoints(shown), [shown]);
  return { query, setQuery, groups, shown: shown.length, total: DEVELOPER_ENDPOINTS.length };
}
