import type { PortalHealth } from "@/types/developerPortal";
import { readHealth } from "@/utils/developerPortal/health";

const HEALTH_PATH = "/api/health?deep=1";

export const portalHealthService = {
  /**
   * Plain fetch, not apiClient: this route belongs to the website itself (never to FastAPI, which apiClient may call
   * directly in development), and its 503 is an answer to show, not an error.
   */
  read: async (signal: AbortSignal): Promise<PortalHealth> => {
    const response = await fetch(HEALTH_PATH, { cache: "no-store", credentials: "omit", signal });
    return readHealth(response.status, await response.json().catch(() => null));
  },
};
