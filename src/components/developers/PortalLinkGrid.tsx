import { PortalLinkCard } from "@/components/developers/PortalLinkCard";
import type { PortalLink } from "@/types/developerPortal";

export function PortalLinkGrid({ links }: { links: readonly PortalLink[] }) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
      {links.map((link) => <li key={link.href}><PortalLinkCard link={link} /></li>)}
    </ul>
  );
}
