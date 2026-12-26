import { SHARE_COPY as COPY } from "@/constants/keyShare";
import type { ShareEmailPreview } from "@/types/keyShare";

/** The email as the recipient will see it. The empty sandbox means nothing in it can run. */
export function ShareEmailPreviewFrame({ preview }: { preview: ShareEmailPreview }) {
  return (
    <div className="space-y-3">
      <p className="text-sm text-wt-text-muted">
        {COPY.previewSubject} <span className="font-medium text-wt-text">{preview.subject}</span>
      </p>
      <iframe
        title={COPY.previewTitle}
        srcDoc={preview.html}
        sandbox=""
        className="h-[min(60vh,560px)] w-full rounded-2xl border border-wt-border bg-white"
      />
    </div>
  );
}
