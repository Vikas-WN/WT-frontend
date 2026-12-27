import { MessageSquareText } from "lucide-react";
import { cn } from "@/lib/utils";
import { isRejectedTimelog, remarkLabel } from "@/utils/timelog/employeeEditability";

type Props = { status: string; remark: string | null; className?: string };

/** What the reviewer wrote. Stands out while the entry still has to be corrected; quiet otherwise. */
export function ManagerRemark({ status, remark, className }: Props) {
  if (!remark) return null;
  if (!isRejectedTimelog(status)) {
    return <p data-remark className={cn("text-xs text-wt-text-muted italic", className)}>{remarkLabel(status)} {remark}</p>;
  }
  return (
    <p data-remark className={cn("flex gap-2 rounded-lg border border-rose-500/25 bg-rose-500/8 px-3 py-2 text-sm text-wt-text", className)}>
      <MessageSquareText className="mt-0.5 size-4 shrink-0 text-rose-600 dark:text-rose-400" aria-hidden />
      <span className="min-w-0 whitespace-pre-wrap [overflow-wrap:anywhere]"><span className="font-semibold">{remarkLabel(status)}</span> {remark}</span>
    </p>
  );
}
