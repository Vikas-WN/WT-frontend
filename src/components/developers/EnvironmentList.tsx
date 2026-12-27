import { ENVIRONMENTS } from "@/constants/developerPortal/guides";

export function EnvironmentList() {
  return (
    <dl className="divide-y divide-wt-border rounded-xl border border-wt-border bg-wt-surface-1">
      {ENVIRONMENTS.map(({ name, url, note }) => (
        <div key={name} className="grid gap-1 px-4 py-3 text-sm md:grid-cols-[9rem_minmax(0,1fr)] md:gap-6">
          <dt className="font-semibold text-wt-text">{name}</dt>
          <dd className="min-w-0">
            <code className="font-mono text-[13px] text-wt-text [overflow-wrap:anywhere]">{url}</code>
            <span className="mt-0.5 block text-[13px] text-wt-text-muted">{note}</span>
          </dd>
        </div>
      ))}
    </dl>
  );
}
