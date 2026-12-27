"use client";

import { RequiredMark } from "@/components/ui/required-mark";
import { AlertTriangle, RotateCw } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { LINK_HOUR_OPTIONS, SHARE_COPY as COPY, SHARE_MESSAGE_MAX, SHARE_NAME_MAX } from "@/constants/keyShare";
import type { ShareKeyForm } from "@/hooks/apps/useShareKeyForm";
import { cn } from "@/lib/utils";
import type { AppKeyResponse } from "@/types/apiKey";
import { formatApiDateDisplay } from "@/utils/apiDate";

export function ShareKeyFields({ app, form }: { app: AppKeyResponse; form: ShareKeyForm }) {
  const { values, change } = form;
  return (
    <div className="space-y-5">
      {app.full_api_access ? (
        <p role="alert" className="flex gap-2 rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 text-sm text-wt-text">
          <AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber-600" aria-hidden />
          {COPY.fullAccess}
        </p>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="share-name">{COPY.name}<RequiredMark /></Label>
          <Input id="share-name" aria-required value={values.name} maxLength={SHARE_NAME_MAX} autoComplete="off" onChange={(e) => change({ name: e.target.value })} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="share-email">{COPY.email}<RequiredMark /></Label>
          <Input
            id="share-email"
            aria-required
            type="email"
            value={values.email}
            autoComplete="off"
            aria-describedby={form.isOutside ? "share-outside" : undefined}
            onChange={(e) => change({ email: e.target.value })}
          />
          {form.isOutside ? (
            <p id="share-outside" className="text-xs text-amber-700 dark:text-amber-300">{COPY.outside}</p>
          ) : null}
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="share-message">{COPY.message}</Label>
        <Textarea id="share-message" rows={3} value={values.message} maxLength={SHARE_MESSAGE_MAX} onChange={(e) => change({ message: e.target.value })} />
        <p className="text-xs text-wt-text-muted">{COPY.messageHint}</p>
      </div>

      <fieldset className="space-y-1.5">
        <legend className="text-sm font-medium text-wt-text">{COPY.linkHours}</legend>
        <div className="grid grid-cols-3 gap-2">
          {LINK_HOUR_OPTIONS.map((option) => (
            <label
              key={option.value}
              className={cn(
                "cursor-pointer rounded-xl border px-3 py-2 text-center text-sm font-medium transition-colors has-focus-visible:ring-2 has-focus-visible:ring-[var(--wt-brand)]",
                values.linkHours === option.value
                  ? "border-[var(--wt-brand)] bg-[var(--wt-brand-soft)] text-[var(--wt-brand)]"
                  : "border-wt-border bg-wt-surface-1 text-wt-text-muted hover:text-wt-text",
              )}
            >
              <input
                type="radio"
                name="share-link-hours"
                className="sr-only"
                checked={values.linkHours === option.value}
                onChange={() => change({ linkHours: option.value })}
              />
              {option.label}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="space-y-1.5 rounded-xl border border-wt-border bg-wt-surface-2 p-3 text-sm text-wt-text-muted">
        <p className="flex gap-2 text-wt-text">
          <RotateCw className="mt-0.5 size-4 shrink-0 text-[var(--wt-brand)]" aria-hidden />
          {COPY.replaces}
        </p>
        {app.last_used_at ? <p className="pl-6 font-medium text-wt-text">{COPY.replacesInUse(formatApiDateDisplay(app.last_used_at))}</p> : null}
        {app.allowed_ips.length === 0 ? <p className="pl-6">{COPY.noIps}</p> : null}
      </div>

      <label className="flex cursor-pointer items-start gap-2.5 text-sm text-wt-text">
        <Checkbox className="mt-0.5" checked={values.acknowledged} onCheckedChange={(checked) => change({ acknowledged: checked === true })} />
        <span>{COPY.acknowledge} <RequiredMark /></span>
      </label>
    </div>
  );
}
