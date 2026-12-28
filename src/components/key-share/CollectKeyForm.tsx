"use client";

import { RequiredMark } from "@/components/ui/required-mark";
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
      className="p-5 sm:p-6"
      onSubmit={(event) => {
        event.preventDefault();
        if (page.canOpen) page.open();
      }}
    >
      <header>
        <h1 className="text-xl font-semibold leading-snug text-wt-text [overflow-wrap:anywhere]">{COPY.title(share.app_name)}</h1>
        <p className="mt-1 text-sm text-wt-text-muted">{COPY.intro(share.recipient_name, share.shared_by)}</p>
      </header>

      <dl className="mt-5 grid gap-x-6 gap-y-3 border-y border-wt-border py-3 text-sm sm:grid-cols-2">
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
          <ul className="mt-1.5 list-disc space-y-1 pl-5 text-sm text-wt-text-muted">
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
          className="h-11 max-w-60 font-mono text-lg"
          onChange={(event) => page.setCode(event.target.value)}
        />
        <p id="access-code-hint" className="text-xs text-wt-text-muted">{COPY.codeHint(share.shared_by)}</p>
        {page.error ? <p role="alert" className="text-sm text-wt-danger">{page.error}</p> : null}
      </div>

      <label className="mt-4 flex cursor-pointer items-start gap-2.5 text-sm text-wt-text">
        <Checkbox className="mt-0.5" checked={page.accepted} onCheckedChange={(checked) => page.setAccepted(checked === true)} />
        <span>{COPY.accept} <RequiredMark /></span>
      </label>

      <Button type="submit" className="mt-5" disabled={!page.canOpen}>
        {page.opening ? COPY.opening : COPY.open}
      </Button>
      <p className="mt-2 text-xs text-wt-text-muted">{COPY.once}</p>
    </form>
  );
}
