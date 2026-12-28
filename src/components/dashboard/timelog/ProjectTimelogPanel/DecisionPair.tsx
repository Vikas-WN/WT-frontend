import { Button } from "@/components/ui/button";
import { PROJECT_TIMELOG_COPY as COPY } from "@/constants/projectTimelogs";

type DecisionPairProps = { name: string; disabled: boolean; onApprove: () => void; onReject: () => void };

/** Approve and reject for one entry. `name` tells a screen reader which entry the buttons belong to. */
export function DecisionPair({ name, disabled, onApprove, onReject }: DecisionPairProps) {
  return (
    <div className="flex justify-end gap-1.5">
      <Button variant="outline" size="sm" type="button" disabled={disabled} aria-label={`${COPY.approve}: ${name}`} onClick={onApprove}>{COPY.approve}</Button>
      <Button variant="outline" size="sm" type="button" className="text-wt-danger" disabled={disabled} aria-label={`${COPY.reject}: ${name}`} onClick={onReject}>{COPY.reject}</Button>
    </div>
  );
}
