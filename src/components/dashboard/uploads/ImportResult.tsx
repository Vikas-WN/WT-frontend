import { CheckCircle2 } from "lucide-react";

import { SummaryStrip } from "@/components/dashboard/ui/SummaryStrip";
import { UPLOADS_COPY } from "@/constants/uploads";
import { formatUILabel } from "@/utils/titleCase";

/** The server's own answer, shown as it came. */
export function ImportResult({ message, result }: { message: string; result: Record<string, unknown> }) {
  const counts = Object.entries(result).filter(([, value]) => typeof value === "number");
  const errors = Array.isArray(result.errors) ? result.errors : [];
  return (
    <div role="status" className="space-y-3">
      <p className="flex items-center gap-2 text-sm font-semibold text-wt-text"><CheckCircle2 className="size-4 text-wt-success" aria-hidden />{message}</p>
      {counts.length ? <SummaryStrip label="Import result" items={counts.map(([key, value]) => ({ id: key, label: formatUILabel(key.replaceAll("_", " ")), value: String(value) }))} /> : null}
      {errors.length ? <ul tabIndex={0} aria-label="Refused rows" className="max-h-56 space-y-1 overflow-auto text-sm text-wt-danger">{errors.map((item, index) => <li key={index}>{typeof item === "string" ? item : JSON.stringify(item)}</li>)}</ul> : null}
      <p className="text-xs text-wt-text-muted">{UPLOADS_COPY.resultHint}</p>
    </div>
  );
}
