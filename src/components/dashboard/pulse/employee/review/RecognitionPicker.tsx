"use client";

import { Checkbox } from "@/components/ui/checkbox";
import { RECOGNITION_TYPES, type RecognitionType } from "@/constants/pulseRecognitions";
import type { RecognitionClaim } from "@/types/kpi";

/** Which recognitions the employee received this month: tick any number of the four. Each one picked adds to the
 *  recognition bonus once. Nothing else is asked (product decision, 2026-12-02): no "what was it for" note. The API's
 *  optional `note` is sent empty, and a note already saved on an older review is kept as it is. */
export function RecognitionPicker({
  value,
  onChange,
  disabled = false,
}: {
  value: readonly RecognitionClaim[];
  onChange: (next: RecognitionClaim[]) => void;
  disabled?: boolean;
}) {
  const picked = new Map(value.map((c) => [c.type, c]));
  const toggle = (type: RecognitionType) => {
    if (picked.has(type)) onChange(value.filter((c) => c.type !== type));
    else onChange(RECOGNITION_TYPES.filter((r) => r.type === type || picked.has(r.type)).map((r) => picked.get(r.type) ?? { type: r.type, note: "" }));
  };
  return (
    // Columns follow the area's own width, not the window's: beside the review sidebars a wide window still leaves it narrow.
    <div className="@container">
      <div className="grid gap-x-6 @md:grid-cols-2" role="group" aria-label="Recognitions received">
        {RECOGNITION_TYPES.map(({ type, label, hint }) => (
          <label key={type} className="flex cursor-pointer items-start gap-2.5 py-1.5">
            <Checkbox checked={picked.has(type)} disabled={disabled} onCheckedChange={() => toggle(type)} className="mt-0.5" />
            <span className="min-w-0 text-sm">
              <span className="block font-medium text-wt-text">{label}</span>
              <span className="block text-xs text-wt-text-muted">{hint}</span>
            </span>
          </label>
        ))}
      </div>
    </div>
  );
}
