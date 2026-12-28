import Link from "next/link";

import { colleagueProfilePath } from "@/constants/routes";
import { cn } from "@/lib/utils";

/** A colleague's name; it opens their short profile when we know their employee ID. */
export function ColleagueProfileLink({ empId, label }: { empId: string | null | undefined; label: string }) {
  const id = empId?.trim();
  const className = "block truncate font-medium text-wt-text";
  if (!id) return <span className={className}>{label}</span>;
  return <Link href={colleagueProfilePath(id)} className={cn(className, "hover:text-wt-brand hover:underline")}>{label}</Link>;
}
