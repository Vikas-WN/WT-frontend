"use client";

import { useRef, useState } from "react";
import { CheckCircle2, Undo2, Users } from "lucide-react";

import { DiscussionTab } from "@/components/dashboard/pulse/manager/team/DiscussionTab";
import { ManagerReadThrough } from "@/components/dashboard/pulse/manager/team/ManagerReadThrough";
import { employeeFirstName, KpiTab, managerValueEntries, NotesTab, ratedValueThemes, ValuesTab, type ReviewTab } from "@/components/dashboard/pulse/manager/team/ReviewTabs";
import { pulseRatingLabel } from "@/constants/pulseRatings";
import { compareRatings, type Comparison } from "@/utils/pulse/managerCompare";
import { themeAnswer } from "@/utils/valueThemes";
import { useManagerReviewDraft } from "@/components/dashboard/pulse/manager/useManagerReviewDraft";
import { explainedRowDomId } from "@/components/dashboard/pulse/ExplainedRatingRow";
import { ProgressBar } from "@/components/dashboard/pulse/shared/ProgressBar";
import { SubmissionChecklist } from "@/components/dashboard/pulse/SubmissionChecklist";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { PULSE_COPY } from "@/constants/pulseCopy";
import { useAuth } from "@/context/AuthContext";
import { useSubmitManagerReview } from "@/hooks/pulse/usePulse";
import { useReviewDiscussion } from "@/hooks/pulse/useReviewDiscussion";
import { notifyError } from "@/lib/notify";
import { cn } from "@/lib/utils";
import { formatMonthLabel } from "@/utils/pulseMonth";
import { kpiParameterNames } from "@/utils/kpiParameters";
import { buildChecklist, MANAGER_KPI_COMMENT_REQUIRED_ABOVE, summarizeChecklist, type ChecklistGroup, type ChecklistItem } from "@/utils/pulseChecklist";
import type { MonthlySubmissionItem } from "@/types/kpi";
import { REVIEW_WORKSPACE_ID } from "@/constants/pulse";

const MIN_SEND_BACK_COMMENT = 10;
const SAVE_LABEL = { idle: "", saving: "Saving…", saved: "Saved", error: "Couldn't save — will retry on your next change" } as const;

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] ?? "?") + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase();
}

/** In the confirm: a bar of same / higher / lower against the employee, and the items that differ. */
function ComparisonSummary({ comparison, employeeName }: { comparison: Comparison; employeeName: string }) {
  const total = comparison.same + comparison.higher + comparison.lower;
  if (total === 0) return null;
  const parts = [
    { key: "same", n: comparison.same, label: "the same", bar: "bg-wt-border-md" },
    { key: "higher", n: comparison.higher, label: "higher", bar: "bg-emerald-500" },
    { key: "lower", n: comparison.lower, label: "lower", bar: "bg-amber-500" },
  ];
  return (
    <div className="mt-4 rounded-xl border border-wt-border p-3.5 text-sm">
      <p className="font-semibold text-wt-text">How your ratings compare with {employeeName}&rsquo;s</p>
      <div className="mt-2.5 flex h-2.5 overflow-hidden rounded-full" role="img" aria-label={parts.map((p) => `${p.n} ${p.label}`).join(", ")}>
        {parts.filter((p) => p.n > 0).map((p) => (
          <span key={p.key} className={p.bar} style={{ flex: p.n }} />
        ))}
      </div>
      <div className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-wt-text-muted">
        {parts.map((p) => (
          <span key={p.key} className="inline-flex items-center gap-1.5">
            <span aria-hidden className={cn("size-2 rounded-full", p.bar)} />
            <b className="font-semibold text-wt-text">{p.n}</b> {p.label}
          </span>
        ))}
      </div>
      {comparison.differences.length > 0 ? (
        <ul className="mt-3 space-y-1.5 border-t border-wt-border pt-3 text-[13px]">
          {comparison.differences.map((d) => (
            <li key={d.title} className="flex flex-wrap justify-between gap-x-3">
              <span className="font-medium text-wt-text">{d.title}</span>
              <span className="text-wt-text-muted">
                {pulseRatingLabel(d.self)}{" "}
                <b className={cn("font-semibold", d.kind === "higher" ? "text-emerald-700 dark:text-emerald-400" : "text-amber-700 dark:text-amber-400")}>&rarr; {pulseRatingLabel(d.mine)}</b>
              </span>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

/** Review one team member's submission in place — tabs for KPIs / values /
 *  their notes, then a read-through that matches the employee's. The ratings are the draft every manager the review
 *  went to shares (the first to submit makes it final); the comment box and the Submit / Reject bar are on the
 *  read-through. */
export function ReviewWorkspace({ submission, canAct, onDone }: { submission: MonthlySubmissionItem; canAct: boolean; onDone: () => void }) {
  const { user } = useAuth();
  const draft = useManagerReviewDraft(submission, user?.email);
  const review = useSubmitManagerReview();
  // Shares the Discussion tab's query: the message count on the tab, without a second request.
  const discussion = useReviewDiscussion(submission.id);
  const [tab, setTab] = useState<ReviewTab>("kpis");
  // Transient UI flag: whether the "make it final?" confirm is open.
  const [confirming, setConfirming] = useState(false);
  // A request from "What's left" to open one KPI or value theme on its parameter's screen.
  const [target, setTarget] = useState<{ key: number; nonce: number } | null>(null);
  // Which decision is being sent, from the click until the request settles — covering the draft flush before
  // review.mutate, when review.isPending is still false. The ref blocks a second click before the re-render lands.
  const [sending, setSending] = useState<"SUBMIT" | "REJECT" | null>(null);
  const sendingRef = useRef(false);
  // What the manager is typing in the Discussion tab; kept here so switching tabs doesn't lose it.
  const [discussionDraft, setDiscussionDraft] = useState("");
  const { fields, decided } = draft;
  const readOnly = decided !== null || !canAct;
  const themes = ratedValueThemes(submission);

  // Mirrors the backend: every KPI and every value the employee rated needs a
  // level AND the reviewer's reason before the review can be submitted.
  const checklist = buildChecklist({
    kpis: submission.kpi_details.map((k) => ({ id: k.id, name: k.kpi_name })),
    kpiRatings: fields.kpi,
    kpiComments: fields.kpiComments,
    // Managers explain a KPI only when they rate it above Meets Expectations.
    kpiCommentRequiredAbove: MANAGER_KPI_COMMENT_REQUIRED_ABOVE,
    // Values are answered one theme at a time (one rating and reason saved onto every value in it), so a theme is
    // one item, done only once every value in it has the manager's level and reason.
    values: themes.map((t) => ({ id: t.id, name: t.title })),
    valueRatings: Object.fromEntries(themes.map((t) => [t.id, themeAnswer(t, managerValueEntries(draft, t)).rating ?? 0])),
    valueComments: Object.fromEntries(themes.map((t) => [t.id, themeAnswer(t, managerValueEntries(draft, t)).comment])),
    // The manager's own overall comment on every KPI parameter the employee has KPIs in.
    parameters: kpiParameterNames(submission.kpi_details).map((name) => ({ name, comment: fields.parameterComments[name] ?? "" })),
  });
  const summary = summarizeChecklist(checklist);
  // Shown in the "submit to HR?" confirm: where the manager's levels differ from the employee's.
  const selfKpi = new Map(submission.kpi_ratings.map((r) => [r.kpi_id, r.rating]));
  const selfValues = submission.value_ratings.map((r) => ({ value_id: r.value_id, rating: r.rating, comment: r.comment ?? "" }));
  const comparison = compareRatings([
    ...submission.kpi_details.map((k) => ({ title: k.kpi_name, self: selfKpi.get(k.id) ?? null, mine: fields.kpi[k.id] ?? null })),
    ...themes.map((t) => ({ title: t.title, self: themeAnswer(t, selfValues).rating, mine: themeAnswer(t, managerValueEntries(draft, t)).rating })),
  ]);
  const jumpTo = (kind: "kpi" | "value", id: number) => {
    setTab(kind === "kpi" ? "kpis" : "values");
    setTarget({ key: id, nonce: (target?.nonce ?? 0) + 1 });
    window.setTimeout(() => document.getElementById(explainedRowDomId(kind, id))?.scrollIntoView({ behavior: "smooth", block: "center" }), 120);
  };
  const goToItem = (_group: ChecklistGroup, item: ChecklistItem) => {
    const [kind, id] = item.key.split(":");
    if (kind === "kpi" || kind === "value") jumpTo(kind, Number(id));
    if (kind === "parameter") {
      // Open that parameter's screen (via its first KPI); its overall comment is at the end.
      const name = item.key.slice(item.key.indexOf(":") + 1);
      const first = submission.kpi_details.find((k) => (k.parameter ?? "").trim() === name);
      if (first) {
        setTab("kpis");
        setTarget({ key: first.id, nonce: (target?.nonce ?? 0) + 1 });
      }
    }
  };
  const openTab = (next: ReviewTab) => {
    setTarget(null);
    setTab(next);
  };
  const hrSendBack =
    submission.review_status === "NEEDS_MANAGER_REVIEW" && submission.admin_review?.action === "REJECT_MANAGER" ? submission.admin_review.comments : null;
  const others = submission.managers.filter((m) => m.email.toLowerCase() !== (user?.email ?? "").toLowerCase()).map((m) => m.name);

  const send = async (action: "SUBMIT" | "REJECT") => {
    setConfirming(false);
    if (action === "REJECT" && fields.comments.trim().length < MIN_SEND_BACK_COMMENT) return notifyError("Add at least 10 characters of feedback before sending this back.");
    if (action === "SUBMIT" && !summary.complete) return notifyError(`${summary.remaining} item(s) still need a rating and a reason — see What's left.`);
    if (sendingRef.current) return;
    sendingRef.current = true;
    setSending(action);
    const settle = () => {
      sendingRef.current = false;
      setSending(null);
    };
    try {
      await draft.flush(); // the shared draft is current before it becomes final
    } catch {
      settle();
      return notifyError("Couldn't save your latest changes. Please try again.");
    }
    review.mutate(
      {
        id: submission.id,
        payload: {
          action,
          kpi_ratings: action === "SUBMIT" ? Object.entries(fields.kpi).map(([id, rating]) => ({ kpi_id: Number(id), rating, comment: fields.kpiComments[Number(id)] ?? "" })) : [],
          value_ratings: action === "SUBMIT" ? Object.entries(fields.values).map(([id, rating]) => ({ value_id: Number(id), rating, comment: fields.valueComments[Number(id)] ?? "" })) : [],
          parameter_comments: action === "SUBMIT" ? Object.entries(fields.parameterComments).map(([parameter, comment]) => ({ parameter, comment })) : [],
          comments: fields.comments,
        },
      },
      { onSuccess: onDone, onSettled: settle }
    );
  };
  const busy = sending ?? (review.isPending ? review.variables?.payload.action : null);
  const tabs: { id: ReviewTab; label: string; badge?: string }[] = [
    { id: "kpis", label: "KPIs", badge: `${checklist.filter((g) => g.key === "kpis" || g.key === "parameters").flatMap((g) => g.items).filter((i) => i.done).length}/${checklist.filter((g) => g.key === "kpis" || g.key === "parameters").flatMap((g) => g.items).length}` },
    { id: "values", label: "Values", badge: `${checklist.find((g) => g.key === "values")?.items.filter((i) => i.done).length ?? 0}/${themes.length}` },
    // Only when there is something to read: certifications the employee claimed, or recognition they received.
    ...(submission.certifications.length > 0 || submission.recognitions_count > 0 ? [{ id: "notes" as const, label: "Certifications" }] : []),
    { id: "discussion", label: PULSE_COPY.discussionTab, badge: discussion.data?.messages.length ? String(discussion.data.messages.length) : undefined },
    { id: "submit", label: "Read through & submit" },
  ];

  return (
    <div id={REVIEW_WORKSPACE_ID} className="flex min-h-0 scroll-mt-20 flex-col gap-4">
      <header className="rounded-2xl border border-wt-border bg-wt-surface-1 p-4">
        <div className="flex flex-wrap items-center gap-3">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[var(--wt-brand-soft)] text-sm font-semibold text-[var(--wt-brand)]" aria-hidden>{initials(submission.employee.name)}</span>
          <div className="min-w-0 flex-1">
            <h2 className="truncate text-base font-semibold text-wt-text">{submission.employee.name}</h2>
            <p className="truncate text-xs text-wt-text-muted">{formatMonthLabel(submission.month)} · {submission.employee.emp_id ?? submission.employee.email}</p>
            {others.length > 0 ? <p className="mt-0.5 flex items-center gap-1.5 text-xs text-wt-text-muted"><Users className="size-3.5" /> Reviewing together with {others.join(", ")}</p> : null}
          </div>
          <div className="w-full shrink-0 sm:w-32 sm:text-right">
            <p className="text-xs font-semibold tabular-nums text-wt-text">{summary.done}/{summary.total} done</p>
            <ProgressBar done={summary.done} total={summary.total} className="mt-1.5" />
          </div>
        </div>
        {decided ? (
          <p role="status" className="mt-3 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm text-wt-text-muted">
            <span className="font-semibold text-wt-text">{decided.by ? `${decided.by.name} has already decided this review.` : "This review has already been decided."}</span> Nothing more is needed from you.
          </p>
        ) : (
          <p role="status" className="mt-3 flex flex-wrap justify-between gap-2 text-xs text-wt-text-muted">
            <span>{draft.coEditor ? `${draft.coEditor.name} is editing — ` : ""}{PULSE_COPY.sharedDraftHint}</span>
            <span aria-live="polite">{SAVE_LABEL[draft.saveState]}</span>
          </p>
        )}
        {hrSendBack ? (
          <p className="mt-3 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-sm text-wt-text-muted">
            <span className="font-semibold text-wt-text">HR sent this back to you: </span>{hrSendBack}
            <span className="mt-1 block">
              Your previous ratings are filled in — change what needs changing and submit to HR again, or use &ldquo;{PULSE_COPY.managerSendBackLabel(submission.employee.name)}&rdquo; if {submission.employee.name.split("|")[0].trim()} needs to redo their part.
            </span>
          </p>
        ) : null}
      </header>

      {readOnly ? null : (
        <details className="group rounded-xl border border-wt-border bg-wt-surface-1">
          <summary className="cursor-pointer list-none px-4 py-2.5 text-sm font-medium text-wt-text">
            {PULSE_COPY.checklistTitle} <span className="font-normal text-wt-text-muted">— {summary.complete ? PULSE_COPY.checklistDone : `${summary.remaining} to go (click to see)`}</span>
          </summary>
          <SubmissionChecklist groups={checklist} onSelect={goToItem} className="rounded-t-none border-0 border-t" />
        </details>
      )}

      {/* Scrolls sideways on phones; the tabs keep their width so "Read through & submit" is never crushed off-screen. */}
      <div className="-mx-1 flex gap-1.5 overflow-x-auto border-b border-wt-border px-1 [scrollbar-width:none]" role="tablist">
        {tabs.map((t) => (
          <button key={t.id} type="button" role="tab" aria-selected={tab === t.id} onClick={() => openTab(t.id)}
            className={cn("-mb-px flex shrink-0 items-center gap-2 whitespace-nowrap border-b-2 px-3.5 py-2 text-sm font-medium transition-colors", tab === t.id ? "border-[var(--wt-brand)] text-[var(--wt-brand)]" : "border-transparent text-wt-text-muted hover:text-wt-text")}>
            {t.label}
            {t.badge ? <span className="rounded-full bg-wt-surface-3 px-1.5 text-[11px] tabular-nums text-wt-text-muted">{t.badge}</span> : null}
          </button>
        ))}
      </div>

      {tab === "kpis" ? (
        <KpiTab
          submission={submission}
          draft={draft}
          readOnly={readOnly}
          target={target}
          afterLast={themes.length > 0 ? { label: "Values", onClick: () => openTab("values") } : { label: "Read through & submit", onClick: () => openTab("submit") }}
        />
      ) : null}
      {tab === "values" ? (
        <ValuesTab
          submission={submission}
          draft={draft}
          readOnly={readOnly}
          target={target}
          beforeFirst={{ label: "KPIs", onClick: () => openTab("kpis") }}
          afterLast={{ label: "Read through & submit", onClick: () => openTab("submit") }}
        />
      ) : null}
      {tab === "notes" ? <NotesTab submission={submission} /> : null}
      {tab === "discussion" ? <DiscussionTab submissionId={submission.id} myEmail={user?.email} text={discussionDraft} onTextChange={setDiscussionDraft} /> : null}
      {tab === "submit" ? <ManagerReadThrough submission={submission} draft={draft} onEdit={jumpTo} /> : null}

      {tab === "submit" ? (
        <div className="space-y-2.5 rounded-2xl border border-wt-border bg-wt-surface-1 p-3 sm:p-4">
          <textarea
            value={fields.comments}
            onChange={(e) => draft.setComments(e.target.value)}
            placeholder={`Comments — shared with the other managers and ${submission.employee.name.split("|")[0].trim()}. Required to send it back to them (min. 10 characters).`}
            rows={2}
            aria-label="Your comments"
            disabled={readOnly}
            className="w-full resize-none rounded-lg border border-wt-border bg-wt-surface-1 px-3 py-2 text-sm text-wt-text placeholder:text-wt-text-faint focus:outline-none focus:ring-2 focus:ring-[var(--wt-brand)]/40 disabled:opacity-60"
          />
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs text-wt-text-muted">{!canAct ? "The manager window is closed — read only." : summary.complete ? "Everything is filled in — ready to submit." : `${summary.remaining} left.`}</span>
            <div className="flex gap-2">
              <Button type="button" variant="outline" size="sm" className="!border-rose-300 !text-rose-600 hover:!bg-rose-50" disabled={readOnly || busy != null} onClick={() => void send("REJECT")}>
                <Undo2 className="size-4" /> {busy === "REJECT" ? "Sending…" : PULSE_COPY.managerSendBackLabel(submission.employee.name)}
              </Button>
              <Button type="button" variant="brand" size="sm" disabled={readOnly || busy != null || !summary.complete} onClick={() => setConfirming(true)}>
                <CheckCircle2 className="size-4" /> {busy === "SUBMIT" ? "Submitting…" : PULSE_COPY.managerSubmitLabel}
              </Button>
            </div>
          </div>
        </div>
      ) : null}

      <ConfirmDialog open={confirming} title={PULSE_COPY.managerFinalConfirmTitle} description={PULSE_COPY.managerFinalConfirmBody} confirmLabel={PULSE_COPY.managerFinalConfirmLabel} loading={busy === "SUBMIT"} onConfirm={() => void send("SUBMIT")} onCancel={() => setConfirming(false)}>
        {confirming ? <ComparisonSummary comparison={comparison} employeeName={employeeFirstName(submission)} /> : null}
      </ConfirmDialog>
    </div>
  );
}
