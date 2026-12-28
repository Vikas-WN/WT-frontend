import { SEASONAL_SETTINGS_COPY as COPY } from "@/constants/settings";

interface UpcomingSeason { theme: string; label: string; start: string; end: string; enabled: boolean }

const formatDay = (iso: string) => new Date(`${iso}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short" });

export function UpcomingSeasons({ upcoming }: { upcoming: readonly UpcomingSeason[] }) {
  return (
    <div className="px-4 py-3 text-sm">
      <p className="font-medium text-wt-text">{COPY.upcoming}</p>
      <ul className="mt-1 max-w-md">
        {upcoming.map((season) => (
          <li key={`${season.theme}-${season.start}`} className="flex items-center justify-between gap-3 py-0.5 text-wt-text-muted">
            <span>{season.label}{season.enabled ? "" : ` (${COPY.off})`}</span>
            <span className="tabular-nums">{formatDay(season.start)} – {formatDay(season.end)}</span>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-xs text-wt-text-muted">{COPY.preview}</p>
    </div>
  );
}
