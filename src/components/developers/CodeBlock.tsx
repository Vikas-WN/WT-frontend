"use client";

import { Check, Copy } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { PORTAL_COPY } from "@/constants/developerPortal/copy";
import { useCopyText } from "@/hooks/useCopyText";

interface CodeBlockProps {
  /** Says what the code is, for the heading and the copy button. */
  title: string;
  code: string;
  /** Shown instead of the title, such as the choice of language. */
  heading?: ReactNode;
}

/** Give it a `key` when the code can change, so "Copied" doesn't stay for other code. */
export function CodeBlock({ title, code, heading }: CodeBlockProps) {
  const { copied, copy } = useCopyText(PORTAL_COPY.copyFailed);
  const Icon = copied ? Check : Copy;
  return (
    <div className="min-w-0 overflow-hidden rounded-xl border border-wt-border bg-wt-surface-1">
      <div className="flex min-h-12 items-center justify-between gap-2 border-b border-wt-border py-1 pl-4 pr-2">
        {heading ?? <span className="min-w-0 truncate text-[13px] font-medium text-wt-text-muted">{title}</span>}
        <Button type="button" variant="ghost" size="sm" onClick={() => copy(code)} aria-label={PORTAL_COPY.copyLabel(title)}>
          <Icon aria-hidden />
          <span aria-live="polite">{copied ? PORTAL_COPY.copied : PORTAL_COPY.copy}</span>
        </Button>
      </div>
      <pre tabIndex={0} aria-label={title} className="max-h-[32rem] overflow-auto bg-wt-surface-2 p-4 text-[13px] leading-relaxed text-wt-text focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-wt-brand">
        <code className="font-mono">{code}</code>
      </pre>
    </div>
  );
}
