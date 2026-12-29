import { CalendarDays, Check, Clock, SquareKanban } from "lucide-react";
import type { ReactNode } from "react";

import { LOGIN_PREVIEW as PREVIEW } from "@/constants/login";
import { cn } from "@/lib/utils";

function Card({ icon, title, side, className, children }: { icon: ReactNode; title: string; side?: ReactNode; className?: string; children: ReactNode }) {
  return (
    <div className={cn("wt-login-card rounded-2xl border border-white/10 bg-wt-login-card p-4 shadow-2xl shadow-black/30", className)}>
      <div className="flex items-center gap-3">
        <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-white/10 text-wt-mark-light [&_svg]:size-4.5">{icon}</span>
        <p className="min-w-0 flex-1 truncate text-sm font-semibold">{title}</p>
        {side}
      </div>
      {children}
    </div>
  );
}

/** Three small pictures of what is behind the sign-in. Only to look at. */
export function LoginPreview({ className }: { className?: string }) {
  const { leave, sprint, time } = PREVIEW;
  return (
    <div aria-hidden className={cn("w-full max-w-md select-none space-y-3", className)}>
      <Card icon={<CalendarDays />} title={leave.title} className="mr-16" side={<span className="inline-flex items-center gap-1 rounded-full bg-emerald-400/15 px-2 py-0.5 text-xs font-medium text-emerald-300"><Check className="size-3" />{leave.state}</span>}>
        <p className="mt-1 pl-12 text-sm text-white/70">{leave.detail}</p>
      </Card>
      <Card icon={<SquareKanban />} title={sprint.title} className="ml-16" side={<span className="text-xs tabular-nums text-white/70">{sprint.detail}</span>}>
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-wt-mark-light" style={{ width: `${sprint.percent}%` }} /></div>
      </Card>
      <Card icon={<Clock />} title={time.title} className="mr-16" side={<span className="text-sm font-semibold tabular-nums">{time.total}</span>}>
        <div className="mt-3 flex h-16 items-end gap-2">
          {time.days.map(({ day, percent }, index) => (
            <span key={index} className="flex h-full flex-1 flex-col items-center justify-end gap-1 text-2xs text-white/60">
              <span className={cn("w-full rounded-md", percent > 50 ? "bg-wt-mark-mid" : "bg-white/15")} style={{ height: `${percent * 0.7}%` }} />
              {day}
            </span>
          ))}
        </div>
      </Card>
    </div>
  );
}
