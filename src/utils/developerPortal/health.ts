import type { PortalHealth } from "@/types/developerPortal";

/**
 * Reads the answer of GET /api/health?deep=1. It is 200 when the API is ready and 503 when it is not, both with the
 * name of this service. Anything else (an older version, a page from a proxy) says nothing about the API.
 */
export function readHealth(status: number, body: unknown): PortalHealth {
  const fromUs = typeof body === "object" && body !== null && "service" in body && body.service === "webtrak-frontend";
  if (!fromUs) return { web: status < 500 ? "working" : "unknown", api: "unknown" };
  switch (status) {
    case 200:
      return { web: "working", api: "backend" in body && body.backend === "ready" ? "working" : "unknown" };
    case 503:
      return { web: "working", api: "down" };
    default:
      return { web: "working", api: "unknown" };
  }
}
