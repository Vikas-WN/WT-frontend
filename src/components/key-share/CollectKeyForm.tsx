"use client";

import { RequiredMark } from "@/components/ui/required-mark";
import { KeyRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { COLLECT_COPY as COPY, KEY_NOTICES } from "@/constants/keyShare";
import type { KeyCollect } from "@/hooks/key-share/useKeyCollect";
import type { KeySharePreview } from "@/types/keyShare";
import { formatApiDateTimeDisplay } from "@/utils/apiDate";

/** What the key is for, the notices, then the access code. */
export function CollectKeyForm({ page, share }: { page: KeyCollect; share: KeySharePreview }) {
  return (
    <form
      className="px-6 pb-7 pt-7 sm:px-8"
      onSubmit={(event) => {
        event.preventDefault();
        if (page.canOpen) page.open();
      }}
    >
      <div className="wt-fade-up flex items-start gap-3.5">
        <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-[var(--wt-brand-soft)] text-[var(--wt-brand)]" aria-hidden>
          <KeyRound className="size-5" />
        </span>
        <div className="min-w-0">
          <h1 className="text-xl font-semibold leading-snug text-wt-text [overflow-wrap:anywhere]">{COPY.title(share.app_name)}</h1>
          <p className="mt-1 text-sm text-wt-text-muted">{COPY.intro(share.recipient_name, share.shared_by)}</p>
        </div>
      </div>

      <dl className="mt-5 grid gap-x-6 gap-y-3 rounded-2xl border border-wt-border bg-wt-surface-2 px-4 py-3.5 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-wt-text-muted">{COPY.linkUntil}</dt>
          <dd className="mt-0.5 font-medium text-wt-text">{formatApiDateTimeDisplay(share.link_expires_at)}</dd>
        </div>
        <div>
          <dt className="text-wt-text-muted">{COPY.keyUntil}</dt>
          <dd className="mt-0.5 font-medium text-wt-text">{share.key_expires_at ? formatApiDateTimeDisplay(share.key_expires_at) : COPY.noEnd}</dd>
        </div>
      </dl>

      {KEY_NOTICES.map((notice) => (
        <section key={notice.title} className="mt-5">
          <h2 className="text-sm font-semibold text-wt-text">{notice.title}</h2>
          <ul className="mt-1.5 list-disc space-y-1 pl-5 text-sm leading-relaxed text-wt-text-muted">
            {notice.points.map((point) => <li key={point}>{point}</li>)}
          </ul>
        </section>
      ))}

      <div className="mt-6 space-y-1.5">
        <Label htmlFor="access-code">{COPY.code}<RequiredMark /></Label>
        <Input
          id="access-code"
          aria-required
          value={page.code}
          maxLength={20}
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          placeholder={COPY.codePlaceholder}
          aria-invalid={page.error ? true : undefined}
          aria-describedby="access-code-hint"
          className="h-12 text-center font-mono text-lg uppercase tracking-[0.12em]"
          onChange={(event) => page.setCode(event.target.value)}
        />
        <p id="access-code-hint" className="text-xs text-wt-text-muted">{COPY.codeHint(share.shared_by)}</p>
        {page.error ? <p role="alert" className="text-sm text-rose-700 dark:text-rose-300">{page.error}</p> : null}
      </div>

      <label className="mt-4 flex cursor-pointer items-start gap-2.5 text-sm text-wt-text">
        <Checkbox className="mt-0.5" checked={page.accepted} onCheckedChange={(checked) => page.setAccepted(checked === true)} />
        <span>{COPY.accept} <RequiredMark /></span>
      </label>

      <Button type="submit" variant="brand" size="lg" className="mt-5 w-full" disabled={!page.canOpen}>
        {page.opening ? COPY.opening : COPY.open}
      </Button>
      <p className="mt-3 text-center text-xs text-wt-text-muted">{COPY.once}</p>
    </form>
  );
}
