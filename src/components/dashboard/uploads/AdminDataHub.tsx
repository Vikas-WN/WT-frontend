"use client";

import Link from "next/link";
import { ChevronRight, Users, FolderKanban, CalendarDays, Laptop, GraduationCap, BookOpen, Megaphone, Settings2, ShieldCheck, FileText, DoorOpen } from "lucide-react";
import { DASHBOARD_ROUTES } from "@/constants/routes";
import { useAuth } from "@/context/AuthContext";
import { normalizeRoles } from "@/utils/roles";

const MODULES: { id: keyof typeof DASHBOARD_ROUTES; label: string; detail: string; icon: typeof Users; adminOnly?: boolean }[] = [
  {id:"employee-directory",label:"Employee records",detail:"Profiles, employment status, user types and portal roles",icon:Users},
  {id:"employee",label:"Onboarding",detail:"Invite employees and manage joining information",icon:Users},
  {id:"offboarding",label:"Offboarding",detail:"Exit dates, separation records and lifecycle checks",icon:DoorOpen},
  {id:"allocation",label:"Projects & allocations",detail:"Assignments, capacity and project dates",icon:FolderKanban},
  {id:"clients",label:"Clients",detail:"Client accounts and project relationships",icon:FolderKanban},
  {id:"leave-team",label:"Leave & balances",detail:"Review requests and correct employee balances",icon:CalendarDays},
  {id:"timelog-team",label:"Team time",detail:"Inspect and manage time records within your access",icon:CalendarDays},
  {id:"assets",label:"Assets",detail:"Inventory, assignments, returns and condition",icon:Laptop},
  {id:"holiday-calendars",label:"Holiday calendars",detail:"Calendars, dates and employee assignments",icon:CalendarDays},
  {id:"learning",label:"Learning",detail:"Training catalog, enrollment, attendance and scores",icon:GraduationCap},
  {id:"masters",label:"Reviews & master data",detail:"KPIs, values, certifications and review windows",icon:Settings2},
  {id:"policies",label:"Policies",detail:"Create, revise and publish policy documents",icon:BookOpen},
  {id:"announcements",label:"Announcements",detail:"News, polls and publication details",icon:Megaphone},
  {id:"events",label:"Events",detail:"Event details, invitations and responses",icon:CalendarDays},
  {id:"forms",label:"Forms",detail:"Questionnaires, due dates and responses",icon:FileText},
  {id:"compliance",label:"Compliance",detail:"Document gaps and compliance follow-up",icon:ShieldCheck},
  {id:"settings",label:"Organization settings",detail:"Seasonal themes and scoring configuration",icon:Settings2},
  {id:"apps",label:"Apps & integrations",detail:"Manage app access and revoke credentials",icon:Settings2,adminOnly:true},
];

/** Every area with its own editor that this person can open. `current` is the page it is shown on, which needs no link to itself. */
export function AdminDataHub({ current }: { current?: string }) {
  const { user } = useAuth();
  const isAdmin = normalizeRoles(user?.roles ?? []).includes("ROLE_ADMIN");
  const areas = MODULES.filter((area) => area.id !== current && (isAdmin || !area.adminOnly));
  return (
    <ul className="grid overflow-hidden rounded-xl border border-wt-border bg-wt-surface-1 md:grid-cols-2">
      {areas.map(({ id, label, detail, icon: Icon }) => (
        <li key={id} className="border-b border-wt-border last:border-b-0 md:odd:border-r">
          <Link href={DASHBOARD_ROUTES[id]} className="group flex h-full items-center gap-3 px-4 py-2.5 transition-colors hover:bg-wt-surface-2 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-wt-brand">
            <Icon className="size-4 shrink-0 text-wt-text-faint" aria-hidden />
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-medium text-wt-text group-hover:text-wt-brand">{label}</span>
              <span className="block text-xs text-wt-text-muted">{detail}</span>
            </span>
            <ChevronRight className="size-4 shrink-0 text-wt-text-faint" aria-hidden />
          </Link>
        </li>
      ))}
    </ul>
  );
}
