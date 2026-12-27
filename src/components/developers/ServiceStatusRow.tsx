import { WtStatusBadge } from "@/components/dashboard/ui/WtStatusBadge";
import { STATUS_COPY } from "@/constants/developerPortal/copy";
import type { ServiceState } from "@/types/developerPortal";

interface ServiceStatusRowProps {
  label: string;
  detail: string;
  /** Missing until the first check has answered. */
  state?: ServiceState;
}

export function ServiceStatusRow({ label, detail, state }: ServiceStatusRowProps) {
  const shown = state ? STATUS_COPY.states[state] : { label: STATUS_COPY.loading, tone: "neutral" as const };
  return (
    <li className="flex items-center justify-between gap-4 px-4 py-4">
      <span className="min-w-0">
        <span className="block text-sm font-semibold text-wt-text">{label}</span>
        <span className="mt-0.5 block text-[13px] text-wt-text-muted">{detail}</span>
      </span>
      <WtStatusBadge tone={shown.tone} className="shrink-0">{shown.label}</WtStatusBadge>
    </li>
  );
}
