import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { DOCS_ROOT } from "@/constants/developerPortal/documentation";
import type { PortalLink } from "@/types/developerPortal";

const ROW_CLASS =
  "group grid grid-cols-[minmax(0,1fr)_1rem] items-center gap-4 px-4 py-2.5 transition-colors hover:bg-wt-surface-2 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-wt-brand";

/** A row that opens a page. The documentation is a set of finished pages outside the app, so it gets an ordinary link. */
export function PortalLinkRow({ link }: { link: PortalLink }) {
  const outside = link.href.startsWith(DOCS_ROOT);
  const Icon = outside ? ArrowUpRight : ArrowRight;
  const content = (
    <>
      <span className="grid min-w-0 gap-x-6 md:grid-cols-[12rem_minmax(0,1fr)]">
        <span className="text-sm font-semibold text-wt-text group-hover:text-wt-brand">{link.label}</span>
        <span className="text-sm text-wt-text-muted">{link.description}</span>
      </span>
      <Icon className="size-4 text-wt-text-faint" aria-hidden />
    </>
  );
  return outside ? <a href={link.href} className={ROW_CLASS}>{content}</a> : <Link href={link.href} className={ROW_CLASS}>{content}</Link>;
}
