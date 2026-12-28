"use client";

import Link from "next/link";
import { WebTrakMark } from "@/components/shared/WebTrakMark";
import { DASHBOARD_DEFAULT_PATH } from "@/constants/routes";
import { SHELL_COPY } from "@/constants/shell";
import { cn } from "@/lib/utils";

type Variant = "login" | "header" | "sidebar";

type WebTrakBrandProps = {
  variant?: Variant;
  /** Icon-only mark for the collapsed sidebar rail. */
  compact?: boolean;
  className?: string;
  asLink?: boolean;
  onNavigate?: () => void;
};

const MARK_HEIGHT: Record<Variant, string> = { login: "h-9", header: "h-6", sidebar: "h-7" };
const WORDMARK_SIZE: Record<Variant, string> = { login: "text-2xl", header: "text-xl", sidebar: "text-[1.25rem]" };

export function WebTrakBrand({
  variant = "header",
  compact = false,
  className = "",
  asLink = true,
  onNavigate,
}: WebTrakBrandProps) {
  const content = (
    <>
      <WebTrakMark className={cn("w-auto shrink-0", MARK_HEIGHT[variant])} />
      {!compact && (
        <span className={cn("wt-brand-wordmark truncate font-bold leading-none tracking-[-0.04em]", WORDMARK_SIZE[variant])}>
          {SHELL_COPY.product}
        </span>
      )}
    </>
  );

  const wrapClass = cn(
    "flex min-w-0 items-center gap-2 rounded-md",
    compact && "justify-center",
    variant === "login" && "gap-3",
    className
  );

  if (asLink && variant !== "login") {
    return (
      <Link href={DASHBOARD_DEFAULT_PATH} prefetch={false} onClick={onNavigate} className={wrapClass} aria-label={SHELL_COPY.home}>
        {content}
      </Link>
    );
  }

  return <div className={wrapClass}>{content}</div>;
}
