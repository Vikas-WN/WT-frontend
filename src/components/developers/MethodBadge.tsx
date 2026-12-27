import { WtStatusBadge } from "@/components/dashboard/ui/WtStatusBadge";
import type { EndpointMethod } from "@/types/developerPortal";

const METHOD_TONE = { GET: "success", POST: "info" } as const satisfies Record<EndpointMethod, string>;

export function MethodBadge({ method }: { method: EndpointMethod }) {
  return <WtStatusBadge tone={METHOD_TONE[method]} className="shrink-0 font-mono">{method}</WtStatusBadge>;
}
