"use client";

import type { FormEvent } from "react";

import { SearchInput } from "@/components/dashboard/ui/SearchInput";
import { Button } from "@/components/ui/button";
import { SKILLS_COPY as COPY } from "@/constants/skillsMatrix";

/** The question comes first; an example fills it in and runs it. */
export function SkillsSearchForm({ value, onChange, onSubmit, onAsk }: { value: string; onChange: (value: string) => void; onSubmit: () => void; onAsk: (question: string) => void }) {
  const submit = (event: FormEvent) => {
    event.preventDefault();
    onSubmit();
  };
  return (
    <div className="space-y-2">
      <form role="search" onSubmit={submit} className="flex max-w-3xl gap-2">
        <SearchInput id="skills-question" value={value} onChange={onChange} placeholder={COPY.placeholder} aria-label={COPY.question} />
        <Button type="submit" variant="brand">{COPY.search}</Button>
      </form>
      <div className="flex flex-wrap items-center gap-x-1 text-sm">
        <span className="text-wt-text-muted">{COPY.tryLabel}</span>
        {COPY.examples.map((example) => <Button key={example} type="button" variant="ghost" size="sm" onClick={() => onAsk(example)}>{example}</Button>)}
      </div>
    </div>
  );
}
