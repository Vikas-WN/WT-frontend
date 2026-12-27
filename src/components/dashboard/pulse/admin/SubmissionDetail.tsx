"use client";

import { useState, type ReactNode } from "react";
import { Award, CheckCircle2, ChevronDown, ExternalLink, History, MessageSquareQuote, Pencil, Sparkles, Trash2, Undo2 } from "lucide-react";

import { AdminEditSubmissionForm } from "@/components/dashboard/pulse/AdminEditSubmissionForm";
import { RatingsComparison } from "@/components/dashboard/pulse/admin/RatingsComparison";
import { useLoad } from "@/components/dashboard/pulse/admin/useLoad";
import { LoadFailed } from "@/components/dashboard/pulse/shared/LoadFailed";
import { StagePipeline } from "@/components/dashboard/pulse/shared/StagePipeline";
import { StatusPill } from "@/components/dashboard/pulse/shared/StatusPill";
import { SectionLoading } from "@/components/dashboard/ui/SectionLoading";
import { UserAvatar } from "@/components/dashboard/ui/profile";
import { FORM_CONTROL_CLASS } from "@/components/dashboard/ui/uiLayout";
import { Button } from "@/components/ui/button";
import { ApiError } from "@/api/error";
import { notifyError, notifySuccess } from "@/lib/notify";
import { cn } from "@/lib/utils";
import { hrmsService } from "@/services/hrms.service";
import { recognitionLabel } from "@/constants/pulseRecognitions";
import { actorName } from "@/utils/pulse/actorName";
import { formatMonthLabel } from "@/utils/pulseMonth";
import { safeHttpUrl } from "@/utils/ratingsComparison";
import { approvalBlock } from "@/utils/pulseApprovalQueue";
import { formatBusinessDateTime, parseBusinessDateTime } from "@/utils/pulse/reminders";
import { LevelPill } from "@/components/dashboard/pulse/insights/InsightsParts";
import { useAuth } from "@/context/AuthContext";
import { toUserFriendlyApiErrorMessage } from "@/utils/userFriendlyApiError";
import type { MonthlySubmissionItem, ScoreBreakdown } from "@/types/kpi";

const MIN_SEND_BACK = 10;

/** HR approves a manager-submitted review or sends it back to the manager (an approved one too, which reopens it).
 *  Sending it to the employee is the manager's call, so HR has no such action. Mirrors the backend. */
const SEND_TO_MANAGER_STATUSES = new Set(["MANAGER_SUBMITTED", "APPROVED"]);

const EDIT_FIELD_LABELS: Record<string, string> = {
  self_review: "self review",
  employee_kpi_ratings: "employee KPI ratings",
  employee_value_ratings: "employee value ratings",
  manager_kpi_ratings: "manager KPI ratings",
  manager_value_ratings: "manager value ratings",
  manager_comments: "manager comments",
  final_score: "final score",
};

type DetailTab = "ratings" | "work" | "activity";

function plainName(name: string): string {
  return name.split("|")[0].trim() || name;
}

function ScoreTile({ label, value, hint, emphasize = false }: { label: string; value: string; hint?: string; emphasize?: boolean }) {
  return (
    <div className={cn("rounded-xl border px-3.5 py-2.5", emphasize ? "border-[var(--wt-brand)]/40 bg-[var(--wt-brand-soft)]" : "border-wt-border bg-wt-surface-2/40")}>
      <p className="text-[10px] font-semibold uppercase tracking-wide text-wt-text-faint">{label}</p>
      <p className={cn("mt-0.5 text-xl font-bold tabular-nums", emphasize ? "text-[var(--wt-brand)]" : "text-wt-text")}>{value}</p>
      {hint ? <p className="text-[11px] text-wt-text-muted">{hint}</p> : null}
    </div>
  );
}

function ScorePanel({ submission, canScore }: { submission: MonthlySubmissionItem; canScore: boolean }) {
  const [tick, setTick] = useState(0);
  const breakdown = useLoad<ScoreBreakdown>(
    () => (canScore ? hrmsService.getMonthlySubmissionScoreBreakdown(submission.id) : Promise.reject(new Error("not scoreable"))),
    [submission.id, submission.updated_at, canScore, tick]
  );
  if (!canScore) {
    if (submission.final_score == null) return null;
    return (
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3">
        <CheckCircle2 className="size-5 text-emerald-600 dark:text-emerald-400" aria-hidden />
        <p className="text-sm text-wt-text">
          Approved · final score <LevelPill score={Number(submission.final_score)} exact className="ml-1 align-middle" />
          {submission.promotion_eligible ? <span className="ml-2 text-xs font-semibold text-emerald-700 dark:text-emerald-300">Promotion eligible</span> : null}
        </p>
      </div>
    );
  }
  if (breakdown.status === "loading" && !breakdown.data) return <SectionLoading label="" />;
  // Don't hide the score the approver is about to sign off: say it failed and offer a retry.
  if (!breakdown.data) return <LoadFailed variant="inline" what="the score preview" onRetry={() => setTick((t) => t + 1)} />;
  const b = breakdown.data;
  return (
    <div>
      <div className="grid grid-cols-1 gap-2 min-[400px]:grid-cols-2 2xl:grid-cols-4">
        <ScoreTile label={`KPIs · ${Math.round(b.kpi_weight * 100)}%`} value={b.weighted_kpi_component.toFixed(2)} hint={`${b.normalized_kpi_score}/5 average`} />
        <ScoreTile label={`Values · ${Math.round(b.values_weight * 100)}%`} value={b.weighted_values_component.toFixed(2)} hint={`${b.normalized_values_score}/5 average`} />
        <ScoreTile
          label="Brownie points"
          value={b.brownie_points.toFixed(2)}
          hint={`${b.certification_points} certifications · ${b.recognition_points} recognition`}
        />
        <div className="rounded-xl border border-[var(--wt-brand)]/40 bg-[var(--wt-brand-soft)] px-3.5 py-2.5">
          <p className="text-[10px] font-semibold uppercase tracking-wide text-wt-text-faint">Score if approved</p>
          <div className="mt-1">
            <LevelPill score={b.total_score} exact size="md" />
          </div>
          <p className="mt-1 text-[11px] text-wt-text-muted">{b.promotion_eligible ? "Promotion eligible" : "Below the promotion score"}</p>
        </div>
      </div>
    </div>
  );
}

function Block({ icon: Icon, title, children }: { icon: typeof Award; title: string; children: ReactNode }) {
  return (
    <section className="rounded-2xl border border-wt-border bg-wt-surface-1 p-4">
      <h4 className="mb-3 flex items-center gap-2 text-sm font-semibold text-wt-text">
        <Icon className="size-4 text-wt-text-muted" aria-hidden /> {title}
      </h4>
      {children}
    </section>
  );
}

function WorkTab({ submission }: { submission: MonthlySubmissionItem }) {
  return (
    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
      <Block icon={Sparkles} title="Projects">
        {submission.project_codes.length ? (
          <ul className="flex flex-wrap gap-1.5">
            {submission.project_codes.map((code) => (
              <li key={code} className="rounded-full border border-wt-border bg-wt-surface-2 px-2.5 py-1 text-xs font-medium text-wt-text">
                {code}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-wt-text-muted">No projects picked.</p>
        )}
        <p className="mb-1.5 mt-4 text-xs font-semibold text-wt-text">Recognitions</p>
        {submission.recognitions?.length ? (
          <ul className="space-y-1.5">
            {submission.recognitions.map((r) => (
              <li key={r.type} className="text-sm text-wt-text">
                <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-xs font-semibold text-amber-700 dark:text-amber-300">{recognitionLabel(r.type)}</span>
                {r.note ? <span className="ml-2 text-xs text-wt-text-muted">{r.note}</span> : null}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-wt-text-muted">{submission.recognitions_count ? `${submission.recognitions_count} claimed (type not recorded)` : "None claimed."}</p>
        )}
      </Block>
      <Block icon={Award} title="Certifications">
        {submission.certifications.length ? (
          <ul className="space-y-2">
            {submission.certifications.map((c) => {
              const name = submission.certification_details.find((d) => d.id === c.certification_id)?.name ?? `Certification #${c.certification_id}`;
              const href = c.proof ? safeHttpUrl(c.proof) : null;
              return (
                <li key={c.certification_id} className="rounded-xl border border-wt-border bg-wt-surface-2/40 px-3 py-2">
                  <p className="text-sm font-medium text-wt-text">{name}</p>
                  {href ? (
                    <a href={href} target="_blank" rel="noopener noreferrer nofollow" className="mt-0.5 inline-flex items-center gap-1 text-xs font-medium text-[var(--wt-brand)] hover:underline [overflow-wrap:anywhere]">
                      {href} <ExternalLink className="size-3 shrink-0" aria-hidden />
                    </a>
                  ) : (
                    <p className={cn("mt-0.5 text-xs [overflow-wrap:anywhere]", c.proof?.trim() ? "text-wt-text-muted" : "text-amber-700 dark:text-amber-300")}>
                      {c.proof?.trim() || "No proof given"}
                    </p>
                  )}
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="text-sm text-wt-text-muted">None claimed.</p>
        )}
      </Block>
    </div>
  );
}

function ActivityTab({ submission }: { submission: MonthlySubmissionItem }) {
  const events: { key: string; when: string | null; who: string; what: string; note?: string }[] = [];
  if (submission.submitted_at) events.push({ key: "submitted", when: submission.submitted_at, who: plainName(submission.employee.name), what: "submitted the self review" });
  if (submission.manager_review?.reviewed_at)
    events.push({
      key: "manager",
      when: submission.manager_review.reviewed_at,
      who: actorName(submission.manager_review.reviewed_by_name, submission.manager_review.reviewed_by, "Manager"),
      what: submission.manager_review.action === "SUBMIT" ? "submitted the review to HR" : "sent it back to the employee",
      note: submission.manager_review.comments || undefined,
    });
  if (submission.admin_review?.reviewed_at)
    events.push({
      key: "hr",
      when: submission.admin_review.reviewed_at,
      who: actorName(submission.admin_review.reviewed_by_name, submission.admin_review.reviewed_by, "HR"),
      what: submission.admin_review.action === "APPROVE" ? "approved it" : submission.admin_review.action === "REJECT_MANAGER" ? "sent it back to the manager" : "sent it back",
      note: submission.admin_review.comments || undefined,
    });
  submission.admin_edits.forEach((e, i) =>
    events.push({ key: `edit-${i}`, when: e.edited_at, who: actorName(e.edited_by_name, e.edited_by), what: `corrected ${e.fields.map((f) => EDIT_FIELD_LABELS[f] ?? f).join(", ")}`, note: e.reason })
  );
  // API datetimes are dd/mm/yyyy (business time): compare them as instants, not as text.
  events.sort((a, b) => (parseBusinessDateTime(a.when) ?? 0) - (parseBusinessDateTime(b.when) ?? 0));
  if (events.length === 0) return <p className="text-sm text-wt-text-muted">Nothing has happened on this review yet.</p>;
  return (
    <ol className="relative space-y-4 border-l border-wt-border pl-5">
      {events.map((e) => (
        <li key={e.key} className="relative">
          <span aria-hidden className="absolute -left-[1.6rem] top-1 size-2.5 rounded-full border-2 border-wt-surface-1 bg-[var(--wt-brand)]" />
          <p className="text-sm text-wt-text">
            <span className="font-semibold">{e.who}</span> {e.what}
          </p>
          {e.when ? <p className="text-xs text-wt-text-faint">{formatBusinessDateTime(e.when)}</p> : null}
          {e.note ? <p className="mt-1 rounded-lg bg-wt-surface-2/60 px-3 py-2 text-xs text-wt-text-muted">“{e.note}”</p> : null}
        </li>
      ))}
    </ol>
  );
}

/**
 * One submission, reviewed in place: who and where it stands, what it would score, the employee's and manager's
 * ratings side by side, their work and certifications, and its history. HR decides from the bar pinned at the bottom:
 * approve (score + lock) or send it back to the manager with comments.
 */
export function SubmissionDetail({
  submission: initial,
  onDone,
  onDelete,
}: {
  submission: MonthlySubmissionItem;
  /** After a decision or an edit: reload the list. */
  onDone: () => void;
  onDelete?: (row: MonthlySubmissionItem) => void;
}) {
  const [submission, setSubmission] = useState(initial);
  const [tab, setTab] = useState<DetailTab>("ratings");
  const [editing, setEditing] = useState(false);
  const [comments, setComments] = useState("");
  const [techShowcase, setTechShowcase] = useState("");
  const [scoreOverride, setScoreOverride] = useState("");
  const [showOptions, setShowOptions] = useState(false);
  // An approved review keeps its decision bar folded away until HR chooses to reopen it.
  const [reopening, setReopening] = useState(false);
  const [busy, setBusy] = useState<"APPROVE" | "REJECT_MANAGER" | null>(null);
  const { user } = useAuth();
  const block = approvalBlock(submission, user?.email);

  const status = submission.review_status ?? "";
  const canScore = status === "MANAGER_SUBMITTED";
  const canSendToManager = SEND_TO_MANAGER_STATUSES.has(status);
  const canEdit = Boolean(status) && status !== "DRAFT";
  const reviewerEmail = submission.manager_review?.reviewed_by?.toLowerCase();
  const manager =
    submission.managers.find((m) => m.email.toLowerCase() === reviewerEmail) ?? (submission.managers.length === 1 ? submission.managers[0] : null);
  const managerName = manager ? plainName(manager.name) : null;
  const managerSummary = submission.manager_evaluation?.comments?.trim();
  const hrNote = submission.admin_review?.action === "REJECT_MANAGER" && status !== "MANAGER_SUBMITTED" ? submission.admin_review.comments : null;

  const decide = async (action: "APPROVE" | "REJECT_MANAGER") => {
    if (action === "REJECT_MANAGER" && comments.trim().length < MIN_SEND_BACK) {
      notifyError(`Add at least ${MIN_SEND_BACK} characters of comments for ${managerName ?? "the manager"} before sending it back.`);
      return;
    }
    const override = scoreOverride.trim() ? Number(scoreOverride) : null;
    if (action === "APPROVE" && override !== null && !(override >= 1 && override <= 10)) {
      notifyError("The final score override must be a number between 1 and 10.");
      return;
    }
    setBusy(action);
    try {
      await hrmsService.submitAdminReview(submission.id, {
        action,
        comments,
        tech_showcase: techShowcase.trim() || null,
        ...(action === "APPROVE" && override !== null ? { final_score: override } : {}),
      });
      notifySuccess(
        action === "APPROVE"
          ? `Approved ${plainName(submission.employee.name)}'s review.`
          : `Sent back to ${managerName ?? "the manager"} with your comments.`
      );
      onDone();
    } catch (error) {
      notifyError(toUserFriendlyApiErrorMessage(error, error instanceof ApiError ? error.message : "Couldn't save your decision."));
    } finally {
      setBusy(null);
    }
  };

  const tabs: { id: DetailTab; label: string }[] = [
    { id: "ratings", label: "Ratings" },
    { id: "work", label: `Work & certifications${submission.certifications.length ? ` · ${submission.certifications.length}` : ""}` },
    { id: "activity", label: "Activity" },
  ];

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <header className="rounded-2xl border border-wt-border bg-wt-surface-1 p-4">
        <div className="flex flex-wrap items-start gap-3">
          <UserAvatar profile={{ name: submission.employee.name, emp_id: submission.employee.emp_id, email: submission.employee.email }} fallbackName={submission.employee.name} size="md" />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="truncate text-base font-semibold text-wt-text">{submission.employee.name}</h2>
              <StatusPill status={submission.review_status} />
            </div>
            <p className="mt-0.5 text-xs text-wt-text-muted">
              {formatMonthLabel(submission.month)} · {submission.employee.emp_id ?? submission.employee.email}
              {submission.reviewer ? ` · Reviewer: ${plainName(submission.reviewer.name)}` : managerName ? ` · Manager: ${managerName}` : ""}
            </p>
          </div>
          <StagePipeline row={submission} showLabels className="hidden sm:flex" />
          <div className="flex items-center gap-1">
            {canEdit && !editing ? (
              <Button type="button" variant="outline" size="sm" onClick={() => setEditing(true)}>
                <Pencil className="size-3.5" /> Correct
              </Button>
            ) : null}
            {onDelete ? (
              <Button type="button" variant="ghost" size="icon-sm" onClick={() => onDelete(submission)} aria-label={`Delete ${submission.employee.name}'s submission`}>
                <Trash2 className="size-3.5 text-rose-600" />
              </Button>
            ) : null}
          </div>
        </div>
        {managerSummary || hrNote ? (
          <div className="mt-3 grid grid-cols-1 gap-2 md:grid-cols-2">
            {managerSummary ? (
              <p className="rounded-xl bg-wt-surface-2/60 px-3.5 py-2.5 text-sm text-wt-text-muted">
                <MessageSquareQuote className="mr-1.5 inline size-4 text-wt-text-faint" aria-hidden />
                <span className="font-semibold text-wt-text">{managerName ?? "Manager"}:</span> {managerSummary}
              </p>
            ) : null}
            {hrNote ? (
              <p className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-2.5 text-sm text-wt-text-muted">
                <span className="font-semibold text-wt-text">Your last note to the manager:</span> {hrNote}
              </p>
            ) : null}
          </div>
        ) : null}
      </header>

      {editing ? (
        <div className="rounded-2xl border border-wt-border bg-wt-surface-1 p-4">
          <AdminEditSubmissionForm
            submission={submission}
            onCancel={() => setEditing(false)}
            onSaved={(updated) => {
              setSubmission(updated);
              setEditing(false);
              onDone();
            }}
          />
        </div>
      ) : (
        <>
          <ScorePanel submission={submission} canScore={canScore} />

          <div className="flex gap-1.5 border-b border-wt-border" role="tablist" aria-label="Review sections">
            {tabs.map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={tab === t.id}
                onClick={() => setTab(t.id)}
                className={cn(
                  "-mb-px border-b-2 px-3.5 py-2 text-sm font-medium transition-colors",
                  tab === t.id ? "border-[var(--wt-brand)] text-[var(--wt-brand)]" : "border-transparent text-wt-text-muted hover:text-wt-text"
                )}
              >
                {t.id === "activity" ? <History className="mr-1 inline size-3.5" aria-hidden /> : null}
                {t.label}
              </button>
            ))}
          </div>

          {tab === "ratings" ? <RatingsComparison submission={submission} /> : tab === "work" ? <WorkTab submission={submission} /> : <ActivityTab submission={submission} />}

          {status === "APPROVED" && !reopening ? (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-wt-surface-2/60 px-4 py-2.5">
              <p className="text-xs text-wt-text-muted">Approved and locked. Need a change? Send it back to {managerName ?? "the manager"} to reopen it.</p>
              <Button type="button" variant="outline" size="sm" onClick={() => setReopening(true)}>
                <Undo2 className="size-4" /> Reopen…
              </Button>
            </div>
          ) : canScore || canSendToManager ? (
            <div className="space-y-2.5 rounded-2xl border border-wt-border bg-wt-surface-1 p-3 sm:p-4">
              <textarea
                value={comments}
                onChange={(e) => setComments(e.target.value)}
                rows={2}
                aria-label={`Comments for ${managerName ?? "the manager"}`}
                placeholder={`Comments for ${managerName ?? "the manager"} — what should they look at again? Required to send it back (min. ${MIN_SEND_BACK} characters).`}
                className={cn(FORM_CONTROL_CLASS, "min-h-16 resize-y py-2")}
              />
              {canScore ? (
                <div>
                  <button type="button" onClick={() => setShowOptions((v) => !v)} aria-expanded={showOptions} className="inline-flex items-center gap-1 text-xs font-medium text-wt-text-muted hover:text-wt-text">
                    <ChevronDown className={cn("size-3.5 transition-transform", !showOptions && "-rotate-90")} aria-hidden /> Approval options (tech showcase, score override)
                  </button>
                  {showOptions ? (
                    <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                      <input
                        type="text"
                        value={techShowcase}
                        onChange={(e) => setTechShowcase(e.target.value)}
                        maxLength={500}
                        placeholder="Tech showcase — a notable technical contribution (optional)"
                        aria-label="Tech showcase"
                        className={FORM_CONTROL_CLASS}
                      />
                      <input
                        type="number"
                        min={1}
                        max={10}
                        step={0.01}
                        value={scoreOverride}
                        onChange={(e) => setScoreOverride(e.target.value)}
                        placeholder="Final score override (blank = computed)"
                        aria-label="Final score override"
                        className={FORM_CONTROL_CLASS}
                      />
                    </div>
                  ) : null}
                </div>
              ) : null}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs text-wt-text-muted">
                  {canScore && block === "reviewed-as-manager"
                    ? "You reviewed this as its manager, so another HR or Admin gives the final approval."
                    : canScore && block === "own"
                      ? "This is your own review; another HR or Admin approves it."
                      : canScore
                    ? "Approving sets the final score and locks the review."
                    : "This review is approved. Sending it back reopens it for the manager."}
                </p>
                <div className="flex flex-wrap gap-2">
                  {canSendToManager ? (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="!border-amber-300 !text-amber-700 hover:!bg-amber-50 dark:!text-amber-300 dark:hover:!bg-amber-500/10"
                      disabled={busy !== null}
                      onClick={() => void decide("REJECT_MANAGER")}
                    >
                      <Undo2 className="size-4" /> {busy === "REJECT_MANAGER" ? "Sending…" : `Send back to ${managerName ?? "manager"}`}
                    </Button>
                  ) : null}
                  {canScore ? (
                    <Button
                      type="button"
                      variant="brand"
                      size="sm"
                      disabled={busy !== null || block !== null}
                      title={block === "own" ? "Your own review: someone else approves it" : block === "reviewed-as-manager" ? "You reviewed this as its manager: someone else approves it" : undefined}
                      onClick={() => void decide("APPROVE")}
                    >
                      <CheckCircle2 className="size-4" /> {busy === "APPROVE" ? "Approving…" : "Approve"}
                    </Button>
                  ) : null}
                </div>
              </div>
            </div>
          ) : (
            <p className="rounded-xl bg-wt-surface-2/60 px-4 py-2.5 text-xs text-wt-text-muted">
              {status === "DRAFT" || status === "NEEDS_REVIEW"
                ? "With the employee — nothing for HR to decide yet."
                : status === "SUBMITTED" || status === "NEEDS_MANAGER_REVIEW"
                  ? `With ${managerName ?? "the manager"} — it comes to you once they submit it.`
                  : "Nothing to decide on this review."}
            </p>
          )}
        </>
      )}
    </div>
  );
}
