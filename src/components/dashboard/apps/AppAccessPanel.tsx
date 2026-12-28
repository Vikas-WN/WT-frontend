"use client";

import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { APP_ACCESS_COPY as COPY, APP_RATE_LIMIT_MAX, APP_RATE_LIMIT_MIN } from "@/constants/appKeyAccess";
import { useAppAccessForm } from "@/hooks/apps/useAppAccessForm";
import type { AppKeyResponse } from "@/types/apiKey";
import { formatApiDateDisplay } from "@/utils/apiDate";

/** What an app key may reach, from where and how often. */
export function AppAccessPanel({ app }: { app: AppKeyResponse }) {
  const form = useAppAccessForm(app);

  return (
    <div className="max-w-2xl space-y-5">
      {form.showFullAccess ? (
        <div className="space-y-2 rounded-lg border border-wt-warning-line bg-wt-warning-soft p-3 text-sm text-wt-text">
          <p className="flex gap-2">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-wt-warning" aria-hidden />
            {app.full_api_access ? COPY.fullAccessWarning : COPY.fullAccessOff}
          </p>
          <label className="flex cursor-pointer items-center gap-2 font-medium">
            <Checkbox checked={form.values.fullAccess} onCheckedChange={(checked) => form.change({ fullAccess: checked === true })} />
            {COPY.fullAccessLabel}
          </label>
          <p className="text-xs text-wt-text-muted">
            {app.last_full_access_use_at
              ? COPY.fullAccessLastUsed(formatApiDateDisplay(app.last_full_access_use_at))
              : COPY.fullAccessNeverUsed}{" "}
            {app.full_api_access ? COPY.fullAccessHint : null}
          </p>
        </div>
      ) : (
        <p className="text-sm text-wt-text-muted">{COPY.integrationOnly}</p>
      )}

      <div className="space-y-1.5">
        <Label htmlFor="app-allowed-ips">{COPY.ipsLabel}</Label>
        <Textarea
          id="app-allowed-ips"
          rows={4}
          className="font-mono text-sm"
          value={form.values.ips}
          onChange={(event) => form.change({ ips: event.target.value })}
        />
        <p className="text-xs text-wt-text-muted">
          {COPY.ipsHint} {app.last_used_ip ? COPY.lastUsedIp(app.last_used_ip) : null}
        </p>
        {app.last_denied_ip && app.last_denied_at ? (
          <p className="text-xs text-wt-danger">{COPY.lastDenied(app.last_denied_ip, formatApiDateDisplay(app.last_denied_at))}</p>
        ) : null}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="app-rate-limit">{COPY.rateLabel}</Label>
        <Input
          id="app-rate-limit"
          type="number"
          className="max-w-40"
          min={APP_RATE_LIMIT_MIN}
          max={APP_RATE_LIMIT_MAX}
          value={form.values.rateLimit}
          onChange={(event) => form.change({ rateLimit: event.target.value })}
        />
        <p className="text-xs text-wt-text-muted">{COPY.rateHint}</p>
      </div>

      <div className="flex gap-2">
        <Button onClick={form.save} disabled={!form.canSave}>{form.saving ? COPY.saving : COPY.save}</Button>
        <Button variant="outline" onClick={form.reset} disabled={!form.canReset}>{COPY.reset}</Button>
      </div>
    </div>
  );
}
