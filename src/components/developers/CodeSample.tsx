"use client";

import { CodeBlock } from "@/components/developers/CodeBlock";
import { PORTAL_COPY, SAMPLE_LANGUAGES } from "@/constants/developerPortal/copy";
import { useSampleLanguage } from "@/hooks/developers/useSampleLanguage";
import { cn } from "@/lib/utils";
import type { CodeSamples } from "@/types/developerPortal";

/** The same request in each language, with one choice of language for the whole portal. */
export function CodeSample({ title, samples }: { title: string; samples: CodeSamples }) {
  const { language, choose } = useSampleLanguage();
  const choices = (
    <div role="group" aria-label={PORTAL_COPY.language} className="-ml-2 flex min-w-0 gap-1">
      {SAMPLE_LANGUAGES.map(({ id, label }) => (
        <button
          key={id}
          type="button"
          aria-pressed={language === id}
          onClick={() => choose(id)}
          className={cn(
            "h-9 rounded-lg px-2.5 text-[13px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-wt-brand",
            language === id ? "bg-wt-brand-soft text-wt-brand" : "text-wt-text-muted hover:text-wt-text"
          )}
        >
          {label}
        </button>
      ))}
    </div>
  );
  return <CodeBlock key={language} title={title} code={samples[language]} heading={choices} />;
}
