"use client";

import { useMemo } from "react";

import { DropdownSelect } from "@/components/dashboard/ui/DropdownSelect";
import { Button } from "@/components/ui/button";
import { SETTINGS_COPY } from "@/constants/settings";
import { useZoneClock } from "@/hooks/settings/useZoneClock";
import { COMMON_TIMEZONES } from "@/types/user-preferences";
import { detectBrowserTimezone, formatTimezoneLabel } from "@/utils/userPreferences";
import { SettingRow } from "./SettingRow";

const COPY = SETTINGS_COPY.timezone;

export function TimezoneSetting({ value, onChange }: { value: string; onChange: (next: string) => void }) {
  const clock = useZoneClock(value);
  const detected = detectBrowserTimezone();
  const options = useMemo(() => {
    const labels = new Map(COMMON_TIMEZONES.map((zone) => [zone.value, zone.label]));
    if (!labels.has(detected)) labels.set(detected, `${detected} (detected)`);
    if (!labels.has(value)) labels.set(value, formatTimezoneLabel(value));
    return Array.from(labels, ([zone, label]) => ({ value: zone, label })).sort((a, b) => a.label.localeCompare(b.label));
  }, [detected, value]);

  return (
    <SettingRow title={COPY.title} hint={<>{COPY.hint} {COPY.now}: <span className="tabular-nums">{clock}</span></>}>
      <div className="flex flex-col items-start gap-1 sm:w-72 sm:items-end">
        <DropdownSelect value={value} onChange={onChange} options={options} placeholder={COPY.placeholder} aria-label={COPY.title} className="w-full" />
        {value === detected ? null : <Button type="button" variant="link" size="xs" className="px-0" onClick={() => onChange(detected)}>{SETTINGS_COPY.useDetected} ({detected})</Button>}
      </div>
    </SettingRow>
  );
}
