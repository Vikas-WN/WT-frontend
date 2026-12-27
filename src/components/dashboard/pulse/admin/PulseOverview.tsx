"use client";

import { useCallback, useState } from "react";
import { AlertTriangle, ArrowRight, BellRing, CheckCircle2, Clock, Scale, Send, Trophy, UserX } from "lucide-react";

import { ExportButtons } from "@/components/dashboard/pulse/admin/ExportButtons";
import { useLoad } from "@/components/dashboard/pulse/admin/useLoad";
import { LevelPill } from "@/components/dashboard/pulse/insights/InsightsParts";
import { LoadFailed } from "@/components/dashboard/pulse/shared/LoadFailed";
import { Pager, usePaged } from "@/components/dashboard/pulse/shared/Pager";
import { MonthSwitcher } from "@/components/dashboard/pulse/shared/MonthSwitcher";
import { ContentCard } from "@/components/dashboard/ui/ContentCard";
import { EmptyState } from "@/components/dashboard/ui/EmptyState";
import { SectionLoading } from "@/components/dashboard/ui/SectionLoading";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { usePulseInsights } from "@/hooks/pulse/usePulse";
import { notifyError, notifySuccess } from "@/lib/notify";
import { cn } from "@/lib/utils";
import { hrmsService } from "@/services/hrms.service";
import { currentMonthKey, formatMonthLabel } from "@/utils/pulseMonth";
import type { PulseReport } from "@/utils/pulse/pulseExport";
import { gapVerdict, monthFinal, plural, share } from "@/utils/pulse/insightsReading";
import { autoNudgeNote, dueCount, reminderState, waitingTone } from "@/utils/pulse/reminders";
import type { FollowUpStage, InsightsCycleReport, InsightsEmployee, PulseFollowUp } from "@/types/kpi";

/** A six-month result below this needs attention (below "Meets Expectations"). */
const ATTENTION_BELOW = 3;
const LIST_LIMIT = 5;

const STAGES: { key: FollowUpStage; label: string; bar: string }[] = [
  { key: "NOT_STARTED", label: "Not started", bar: "bg-rose-400/80" },
  { key: "DRAFT", label: "In draft", bar: "bg-slate-400" },
  { key: "SENT_BACK", label: "Sent back", bar: "bg-amber-500" },
  { key: "WITH_MANAGER", label: "With managers", bar: "bg-sky-500" },
  { key: "WITH_HR", label: "Awaiting HR", bar: "bg-indigo-500" },
  { key: "DONE", label: "Approved", bar: "bg-emerald-500" },
];
const EMPLOYEE_STAGE_LABEL = { NOT_STARTED: "Not started", DRAFT: "In draft", SENT_BACK: "Sent back" } as const;

const WAIT_TONE = {
  calm: "bg-wt-surface-2 text-wt-text-muted",
  warning: "bg-amber-500/15 text-amber-700 dark:text-amber-300",
  danger: "bg-rose-500/12 text-rose-700 dark:text-rose-300",
} as const;

/** Name without the "| Webknot" suffix, for compact lists. */
function short(name: string): string {
  return name.split("|")[0].trim();
}

type ReminderTarget = { audience: "EMPLOYEES" | "MANAGERS"; ids?: number[]; name?: string };

/** What needs HR today, most urgent first; each one says what to do. Shown above everything else. */
function NeedsYou({ data, onOpenApprovals }: { data: PulseFollowUp; onOpenApprovals: () => void }) {
  const awaitingHr = data.counts.WITH_HR ?? 0;
  const stuckManagers = data.managers.filter((m) => m.oldest_days >= 7);
  const notStarted = data.employees.filter((e) => e.stage === "NOT_STARTED").length;
  const sentBack = data.employees.filter((e) => e.stage === "SENT_BACK").length;
  const items = [
    awaitingHr
      ? {
          key: "hr",
          icon: CheckCircle2,
          tone: "brand" as const,
          title: `${plural(awaitingHr, "review")} waiting for your approval`,
          detail: "Managers have submitted them; approving sets the final score.",
          action: (
            <Button type="button" variant="brand" size="sm" onClick={onOpenApprovals}>
              Open approvals <ArrowRight className="size-3.5" />
            </Button>
          ),
        }
      : null,
    stuckManagers.length
      ? {
          key: "managers",
          icon: Clock,
          tone: "danger" as const,
          title: `${plural(stuckManagers.length, "manager")} with reviews waiting 7+ days`,
          detail: stuckManagers
            .slice(0, 3)
            .map((m) => `${short(m.name)} (${m.oldest_days} days)`)
            .join(", "),
          action: null,
        }
      : null,
    notStarted || sentBack
      ? {
          key: "employees",
          icon: UserX,
          tone: "warning" as const,
          title: [notStarted ? (notStarted === 1 ? "1 person hasn't started" : `${notStarted} people haven't started`) : null, sentBack ? `${sentBack} sent back` : null]
            .filter(Boolean)
            .join(" · "),
          detail: `${share(data.submitted, data.expected)} of ${formatMonthLabel(data.month)} is in so far.`,
          action: null,
        }
      : null,
  ].filter((i): i is NonNullable<typeof i> => i != null);

  if (items.length === 0) {
    return (
      <p className="flex items-center gap-2.5 rounded-2xl border border-emerald-500/25 bg-emerald-500/8 px-4 py-3 text-sm text-wt-text">
        <CheckCircle2 className="size-4 text-emerald-600 dark:text-emerald-400" aria-hidden />
        Nothing needs you for {formatMonthLabel(data.month)} right now.
      </p>
    );
  }
  const TONE = {
    brand: "bg-[var(--wt-brand-soft)] text-[var(--wt-brand)]",
    danger: "bg-rose-500/12 text-rose-600 dark:text-rose-300",
    warning: "bg-amber-500/15 text-amber-700 dark:text-amber-300",
  };
  return (
    <section aria-label="Needs you" className="grid grid-cols-1 gap-3 lg:grid-cols-3">
      {items.map((i) => (
        <div key={i.key} className="flex items-start gap-3 rounded-2xl border border-wt-border bg-wt-surface-1 p-4">
          <span className={cn("flex size-9 shrink-0 items-center justify-center rounded-xl", TONE[i.tone])}>
            <i.icon className="size-4.5" aria-hidden />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-wt-text">{i.title}</p>
            <p className="mt-0.5 text-xs text-wt-text-muted">{i.detail}</p>
            {i.action ? <div className="mt-3">{i.action}</div> : null}
          </div>
        </div>
      ))}
    </section>
  );
}

function MonthProgress({ data }: { data: PulseFollowUp }) {
  const total = Math.max(1, data.expected);
  return (
    <ContentCard
      title={`${formatMonthLabel(data.month)} progress`}
      meta={plural(data.expected, "person", "people") + " expected"}
      description={`${data.submitted} of ${data.expected} submitted (${share(data.submitted, data.expected)}) · ${data.approved} of ${data.expected} approved (${share(data.approved, data.expected)})`}
    >
      <div className="flex h-3 overflow-hidden rounded-full bg-wt-surface-3" role="img" aria-label="Reviews by stage">
        {STAGES.map((s) =>
          data.counts[s.key] ? <div key={s.key} className={cn("h-full", s.bar)} style={{ width: `${(data.counts[s.key] / total) * 100}%` }} title={`${s.label}: ${data.counts[s.key]}`} /> : null
        )}
      </div>
      <dl className="mt-3 grid grid-cols-3 gap-3 sm:grid-cols-6">
        {STAGES.map((s) => (
          <div key={s.key} className="min-w-0">
            <dt className="flex items-center gap-1.5 truncate text-[11px] text-wt-text-muted">
              <span aria-hidden className={cn("size-2 shrink-0 rounded-full", s.bar)} /> {s.label}
            </dt>
            <dd className="text-lg font-bold tabular-nums text-wt-text">{data.counts[s.key] ?? 0}</dd>
          </div>
        ))}
      </dl>
    </ContentCard>
  );
}

/** "Nudge" for one person, off (with the reason) while they are inside the 12-hour cooldown. */
function Nudge({ lastRemindedAt, now, onClick }: { lastRemindedAt: string | null; now: number; onClick: () => void }) {
  const state = reminderState(lastRemindedAt, now);
  return (
    <span className="flex shrink-0 items-center gap-2">
      {state.last ? <span className="hidden text-[11px] text-wt-text-faint xl:inline">{state.last}</span> : null}
      <Button
        type="button"
        variant="ghost"
        size="sm"
        disabled={!state.canNudge}
        onClick={onClick}
        title={state.waitHint ?? "Send an in-app notification and an email"}
        className="h-7 px-2 text-xs"
      >
        <Send className="size-3" aria-hidden /> Nudge
      </Button>
    </span>
  );
}

function RemindAll({ due, total, onClick }: { due: number; total: number; onClick: () => void }) {
  if (total === 0) return null;
  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      onClick={onClick}
      disabled={due === 0}
      title={due === 0 ? "Everyone here was reminded in the last 12 hours" : undefined}
    >
      <BellRing className="size-3.5" /> {due === total ? "Remind all" : `Remind ${due} of ${total}`}
    </Button>
  );
}

/** A person's two figures, each named: the chosen month's final score (the one Approvals shows) and the cycle average
 *  it feeds into. They differ as soon as someone has more than one approved month. */
function MonthAndCycle({ person, month }: { person: InsightsEmployee; month: string }) {
  const final = monthFinal(person.month_finals, month);
  const months = person.month_finals?.length ?? person.months_finalised;
  return (
    <span className="flex min-w-0 flex-col items-end gap-0.5 text-right">
      {final != null ? <LevelPill score={final} short exact /> : <span className="text-xs text-wt-text-faint">{formatMonthLabel(month)} not approved</span>}
      <span className="text-[11px] tabular-nums text-wt-text-muted">
        Cycle average {person.six_month_result?.toFixed(2) ?? "—"} · {plural(months, "month")}
      </span>
    </span>
  );
}

function CycleHighlights({ report, month, onOpenInsights }: { report: InsightsCycleReport; month: string; onOpenInsights: () => void }) {
  const withResult = report.employees.filter((e) => e.six_month_result != null);
  const top = withResult.slice(0, LIST_LIMIT);
  const attention = withResult.filter((e) => (e.six_month_result ?? 5) < ATTENTION_BELOW).slice(-LIST_LIMIT).reverse();
  const calibration = (report.calibration ?? [])
    .filter((c) => c.gap != null)
    .sort((a, b) => Math.abs(b.gap ?? 0) - Math.abs(a.gap ?? 0))
    .slice(0, 4);
  return (
    <section className="space-y-4" aria-label="This cycle">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-wt-text">This cycle · {report.cycle_label}</h3>
          <p className="mt-0.5 text-xs text-wt-text-muted">
            {report.employees_with_result} of {report.employees_total} have a result · {report.promotion_eligible_count} promotion-ready
          </p>
        </div>
        <Button type="button" variant="ghost" size="sm" onClick={onOpenInsights}>
          All insights <ArrowRight className="size-3.5" />
        </Button>
      </div>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 2xl:grid-cols-3">
        <ContentCard
          title="Top performers"
          description={`${formatMonthLabel(month)} final score, ranked by cycle average.`}
          icon={Trophy}
          iconClassName="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
        >
          {top.length ? (
            <ol className="space-y-2.5">
              {top.map((e, i) => (
                <li key={e.user_id} className="flex items-center gap-3">
                  <span className="w-4 text-right text-xs font-semibold tabular-nums text-wt-text-faint">{i + 1}</span>
                  <span className="min-w-0 flex-1 truncate text-sm text-wt-text">{short(e.name)}</span>
                  {e.promotion_eligible ? (
                    <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-emerald-700 dark:text-emerald-300">
                      Promotion
                    </span>
                  ) : null}
                  <MonthAndCycle person={e} month={month} />
                </li>
              ))}
            </ol>
          ) : (
            <EmptyState variant="inline" title="No results yet." description="They appear as this cycle's reviews are approved." />
          )}
        </ContentCard>
        <ContentCard title="Needs attention" description="Cycle average below Meets Expectations." icon={AlertTriangle} iconClassName="bg-rose-500/10 text-rose-600 dark:text-rose-300">
          {attention.length ? (
            <ul className="space-y-2.5">
              {attention.map((e) => (
                <li key={e.user_id} className="flex items-center gap-3">
                  <span className="min-w-0 flex-1 truncate text-sm text-wt-text">
                    {short(e.name)} {e.department ? <span className="text-xs text-wt-text-faint">· {e.department}</span> : null}
                  </span>
                  <MonthAndCycle person={e} month={month} />
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState variant="inline" icon={<CheckCircle2 aria-hidden />} title="Nobody below Meets Expectations." />
          )}
        </ContentCard>
        <ContentCard
          title="Manager calibration"
          description="How managers rate against their people's own ratings."
          icon={Scale}
          className="lg:col-span-2 2xl:col-span-1"
        >
          {calibration.length ? (
            <ul className="space-y-3">
              {calibration.map((c) => {
                const verdict = gapVerdict(c.gap);
                return (
                  <li key={`${c.manager_id}-${c.name}`} className="flex items-center justify-between gap-3 text-sm">
                    <span className="min-w-0 truncate text-wt-text">
                      {short(c.name)} <span className="text-xs text-wt-text-faint">· {plural(c.reviews, "review")}</span>
                    </span>
                    <span
                      className={cn(
                        "shrink-0 rounded-full border px-2 py-0.5 text-[11px] font-semibold",
                        verdict.tone === "in-line"
                          ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                          : verdict.tone === "kinder"
                            ? "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300"
                            : verdict.tone === "stricter"
                              ? "border-sky-500/30 bg-sky-500/10 text-sky-700 dark:text-sky-300"
                              : "border-wt-border bg-wt-surface-2 text-wt-text-faint"
                      )}
                    >
                      {verdict.label}
                    </span>
                  </li>
                );
              })}
            </ul>
          ) : (
            <EmptyState variant="inline" title="Nothing to compare yet." description="This fills in once managers have reviewed this cycle." />
          )}
        </ContentCard>
      </div>
    </section>
  );
}

/**
 * The CEO / HR landing page for Pulse: how far the month's reviews have got, who is holding them up (with one-click
 * reminders), and how the current cycle is going — top performers, who needs attention, and which managers rate out
 * of line with their teams.
 */
export function PulseOverview({ onOpenTab }: { onOpenTab: (tab: "submissions" | "insights") => void }) {
  const [month, setMonth] = useState(currentMonthKey);
  const [tick, setTick] = useState(0);
  const followUp = useLoad<PulseFollowUp>(() => hrmsService.getPulseFollowUp(month), [month, tick]);
  // The cycle holding the chosen month (the API accepts a month as the cycle key).
  const insights = usePulseInsights({ cycleKey: month });
  const [confirm, setConfirm] = useState<ReminderTarget | null>(null);
  const [sending, setSending] = useState(false);
  // "Now" for the reminder cooldowns; refreshed whenever the list reloads.
  const [now, setNow] = useState(() => Date.now());

  const remind = useCallback(async () => {
    if (!confirm) return;
    setSending(true);
    try {
      const res = await hrmsService.sendPulseReminders(month, confirm.audience, confirm.ids);
      notifySuccess(
        res.sent
          ? `Reminder sent to ${plural(res.sent, "person", "people")}${res.skipped_recent ? ` · ${res.skipped_recent} reminded recently, skipped` : ""}.`
          : "Nobody needed a reminder: they were all reminded in the last 12 hours."
      );
      setConfirm(null);
      setTick((t) => t + 1);
      setNow(Date.now());
    } catch {
      notifyError("Couldn't send the reminders. Please try again.");
    } finally {
      setSending(false);
    }
  }, [confirm, month]);

  const data = followUp.data;
  const report = insights.data?.cycle;
  const employeePages = usePaged(data?.employees ?? [], 8, [month]);
  const managerPages = usePaged(data?.managers ?? [], 8, [month]);

  const buildReport = (): PulseReport => ({
    title: "Pulse overview",
    subtitle: `${formatMonthLabel(month)}${report ? ` · cycle ${report.cycle_label}` : ""}`,
    fileName: `pulse-overview-${month}`,
    sections: [
      {
        title: "Month progress",
        summary: data
          ? [
              ["Expected", String(data.expected)],
              ["Submitted", `${data.expected ? Math.round((data.submitted / data.expected) * 100) : 0}%`],
              ["Approved", `${data.expected ? Math.round((data.approved / data.expected) * 100) : 0}%`],
            ]
          : [],
        columns: [{ label: "Stage", width: 2 }, { label: "People", align: "right" }],
        rows: data ? STAGES.map((s) => [s.label, String(data.counts[s.key] ?? 0)]) : [],
      },
      {
        title: "Waiting on employees",
        columns: [{ label: "Employee", width: 2 }, { label: "Employee ID" }, { label: "Stage" }],
        rows: (data?.employees ?? []).map((e) => [e.name, e.emp_id ?? "", EMPLOYEE_STAGE_LABEL[e.stage]]),
        empty: "Everyone has submitted.",
      },
      {
        title: "Waiting on managers",
        columns: [{ label: "Manager", width: 2 }, { label: "Reviews waiting", align: "right" }, { label: "Oldest (days)", align: "right" }],
        rows: (data?.managers ?? []).map((m) => [m.name, String(m.pending), String(m.oldest_days)]),
        empty: "No reviews are waiting on managers.",
      },
      {
        title: "Six-month results",
        summary: report
          ? [
              ["Average", report.stats.mean?.toFixed(2) ?? "—"],
              ["With a result", `${report.employees_with_result} of ${report.employees_total}`],
              ["Promotion-eligible", String(report.promotion_eligible_count)],
            ]
          : [],
        columns: [
          { label: "#", width: 0.4, align: "right" },
          { label: "Employee", width: 2 },
          { label: "Department", width: 1.4 },
          { label: "Self", align: "right" },
          { label: "Manager", align: "right" },
          { label: `${formatMonthLabel(month)} final`, align: "right" },
          { label: "Cycle average", align: "right" },
          { label: "Percentile", align: "right" },
        ],
        rows: (report?.employees ?? []).map((e, i) => [
          e.six_month_result == null ? "" : String(i + 1),
          e.name,
          e.department ?? "",
          e.employee_average?.toFixed(2) ?? "",
          e.manager_average?.toFixed(2) ?? "",
          monthFinal(e.month_finals, month)?.toFixed(2) ?? "",
          e.six_month_result?.toFixed(2) ?? "",
          e.percentile == null ? "" : String(e.percentile),
        ]),
      },
      {
        title: "Manager calibration",
        columns: [
          { label: "Manager", width: 2 },
          { label: "Reviews", align: "right" },
          { label: "Self average", align: "right" },
          { label: "Manager average", align: "right" },
          { label: "Gap", align: "right" },
        ],
        rows: (report?.calibration ?? []).map((c) => [
          c.name,
          String(c.reviews),
          c.employee_average?.toFixed(2) ?? "",
          c.manager_average?.toFixed(2) ?? "",
          c.gap?.toFixed(2) ?? "",
        ]),
        empty: "No manager reviews this cycle yet.",
      },
    ],
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <MonthSwitcher value={month} onChange={setMonth} />
        <ExportButtons build={buildReport} disabled={!data} />
      </div>

      {followUp.status === "loading" && !data ? (
        <SectionLoading label="" />
      ) : !data ? (
        <LoadFailed what="the overview" onRetry={() => setTick((t) => t + 1)} />
      ) : (
        <>
          <NeedsYou data={data} onOpenApprovals={() => onOpenTab("submissions")} />
          <MonthProgress data={data} />
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <ContentCard
              title="Waiting on employees"
              meta={String(data.employees.length)}
              description={`Haven't submitted, or have to redo it. Reminders go in-app and by email. ${autoNudgeNote(data.month)}`}
              icon={BellRing}
              actions={<RemindAll due={dueCount(data.employees, now)} total={data.employees.length} onClick={() => setConfirm({ audience: "EMPLOYEES" })} />}
            >
              {data.employees.length ? (
                <>
                  <ul className="divide-y divide-wt-border">
                    {employeePages.pageItems.map((e) => (
                      <li key={e.id} className="flex items-center gap-3 py-2 text-sm">
                        <span className="min-w-0 flex-1 truncate text-wt-text">
                          {short(e.name)} {e.emp_id ? <span className="text-xs text-wt-text-faint">· {e.emp_id}</span> : null}
                        </span>
                        <span
                          className={cn(
                            "shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold",
                            e.stage === "SENT_BACK"
                              ? "bg-amber-500/15 text-amber-700 dark:text-amber-300"
                              : e.stage === "NOT_STARTED"
                                ? "bg-rose-500/10 text-rose-700 dark:text-rose-300"
                                : "bg-wt-surface-2 text-wt-text-muted"
                          )}
                        >
                          {EMPLOYEE_STAGE_LABEL[e.stage]}
                        </span>
                        <Nudge lastRemindedAt={e.last_reminded_at} now={now} onClick={() => setConfirm({ audience: "EMPLOYEES", ids: [e.id], name: short(e.name) })} />
                      </li>
                    ))}
                  </ul>
                  <Pager {...employeePages} className="mt-2 border-t border-wt-border pt-2.5" />
                </>
              ) : (
                <EmptyState variant="inline" icon={<CheckCircle2 aria-hidden />} title="Everyone has submitted." description={`Nobody owes a ${formatMonthLabel(data.month)} review.`} />
              )}
            </ContentCard>
            <ContentCard
              title="Waiting on managers"
              meta={String(data.managers.length)}
              description={`Reviews submitted to them and not yet passed to HR. Amber from 3 days, red from 7. ${autoNudgeNote(data.month)}`}
              icon={Clock}
              actions={<RemindAll due={dueCount(data.managers, now)} total={data.managers.length} onClick={() => setConfirm({ audience: "MANAGERS" })} />}
            >
              {data.managers.length ? (
                <>
                  <ul className="divide-y divide-wt-border">
                    {managerPages.pageItems.map((m) => (
                      <li key={m.id} className="flex items-center gap-3 py-2 text-sm">
                        <span className="min-w-0 flex-1 truncate text-wt-text">
                          {short(m.name)} <span className="text-xs text-wt-text-faint">· {plural(m.pending, "review")}</span>
                        </span>
                        <span className={cn("shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums", WAIT_TONE[waitingTone(m.oldest_days)])}>
                          {m.oldest_days === 0 ? "today" : plural(m.oldest_days, "day")}
                        </span>
                        <Nudge lastRemindedAt={m.last_reminded_at} now={now} onClick={() => setConfirm({ audience: "MANAGERS", ids: [m.id], name: short(m.name) })} />
                      </li>
                    ))}
                  </ul>
                  <Pager {...managerPages} className="mt-2 border-t border-wt-border pt-2.5" />
                </>
              ) : (
                <EmptyState variant="inline" icon={<CheckCircle2 aria-hidden />} title="No reviews waiting on managers." />
              )}
            </ContentCard>
          </div>
        </>
      )}

      {report ? <CycleHighlights report={report} month={month} onOpenInsights={() => onOpenTab("insights")} /> : insights.isLoading ? <SectionLoading label="" /> : null}

      <ConfirmDialog
        open={confirm !== null}
        title={
          confirm?.name
            ? `Nudge ${confirm.name}?`
            : confirm?.audience === "EMPLOYEES"
              ? "Remind employees?"
              : "Remind managers?"
        }
        description={
          confirm?.name
            ? `${confirm.name} gets an in-app notification and an email about their ${formatMonthLabel(month)} ${confirm.audience === "EMPLOYEES" ? "review" : "team reviews"}.`
            : confirm?.audience === "EMPLOYEES"
              ? `Everyone who hasn't submitted their ${formatMonthLabel(month)} review, or has to redo it, gets an in-app notification and an email. Anyone reminded in the last 12 hours is skipped.`
              : `Every manager with ${formatMonthLabel(month)} reviews waiting gets an in-app notification and an email. Anyone reminded in the last 12 hours is skipped.`
        }
        confirmLabel={confirm?.name ? "Send nudge" : "Send reminders"}
        loading={sending}
        onCancel={() => setConfirm(null)}
        onConfirm={() => void remind()}
      />
    </div>
  );
}
