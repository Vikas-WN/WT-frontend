import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { DOCS_ROOT } from "@/constants/developerPortal/documentation";
import type { PortalLink } from "@/types/developerPortal";

const CARD_CLASS =
  "group flex h-full items-start justify-between gap-3 rounded-xl border border-wt-border bg-wt-surface-1 p-4 transition-colors duration-200 hover:border-wt-border-md hover:bg-wt-surface-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-wt-brand";

/** A card that opens a page. The documentation is a set of finished pages outside the app, so it gets an ordinary link. */
export function PortalLinkCard({ link }: { link: PortalLink }) {
  const outside = link.href.startsWith(DOCS_ROOT);
  const Icon = outside ? ArrowUpRight : ArrowRight;
  const content = (
    <>
      <span className="min-w-0">
        <span className="block text-sm font-semibold text-wt-text">{link.label}</span>
        <span className="mt-1 block text-[13px] leading-relaxed text-wt-text-muted">{link.description}</span>
      </span>
      <Icon className="mt-0.5 size-4 shrink-0 text-wt-text-faint transition-[color,transform] duration-200 group-hover:translate-x-0.5 group-hover:text-wt-brand motion-reduce:transition-none" aria-hidden />
    </>
  );
  return outside ? <a href={link.href} className={CARD_CLASS}>{content}</a> : <Link href={link.href} className={CARD_CLASS}>{content}</Link>;
}
