import { PortalLinkRow } from "@/components/developers/PortalLinkRow";
import type { PortalLink } from "@/types/developerPortal";

export function PortalLinkGrid({ links }: { links: readonly PortalLink[] }) {
  return (
    <ul className="divide-y divide-wt-border overflow-hidden rounded-xl border border-wt-border bg-wt-surface-1">
      {links.map((link) => <li key={link.href}><PortalLinkRow link={link} /></li>)}
    </ul>
  );
}
