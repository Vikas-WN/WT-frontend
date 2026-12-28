"use client";

import { useRef, useState } from "react";
import { ChevronRight, Undo2 } from "lucide-react";

import { ComparisonSummary } from "@/components/dashboard/pulse/manager/team/ComparisonSummary";
import { DiscussionTab } from "@/components/dashboard/pulse/manager/team/DiscussionTab";
import { ManagerReadThrough } from "@/components/dashboard/pulse/manager/team/ManagerReadThrough";
import { ReviewHeader } from "@/components/dashboard/pulse/manager/team/ReviewHeader";
import { employeeFirstName, KpiTab, managerValueEntries, NotesTab, ratedValueThemes, ValuesTab, type ReviewTab } from "@/components/dashboard/pulse/manager/team/ReviewTabs";
import { compareRatings } from "@/utils/pulse/managerCompare";
import { themeAnswer } from "@/utils/valueThemes";
import { useManagerReviewDraft } from "@/components/dashboard/pulse/manager/useManagerReviewDraft";
import { explainedRowDomId } from "@/components/dashboard/pulse/ExplainedRatingRow";
import { ANSWER_FIELD_CLASS } from "@/components/dashboard/pulse/shared/choiceStyle";
import { SubmissionChecklist } from "@/components/dashboard/pulse/SubmissionChecklist";
import { PageTabs } from "@/components/dashboard/ui/PageTabs";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { PULSE_COPY } from "@/constants/pulseCopy";
import { useAuth } from "@/context/AuthContext";
import { useSubmitManagerReview } from "@/hooks/pulse/usePulse";
import { useReviewDiscussion } from "@/hooks/pulse/useReviewDiscussion";
import { notifyError } from "@/lib/notify";
import { kpiParameterNames } from "@/utils/kpiParameters";
import { buildChecklist, MANAGER_KPI_COMMENT_REQUIRED_ABOVE, summarizeChecklist, type ChecklistGroup, type ChecklistItem } from "@/utils/pulseChecklist";
import type { MonthlySubmissionItem } from "@/types/kpi";
import { REVIEW_WORKSPACE_ID } from "@/constants/pulse";

const MIN_SEND_BACK_COMMENT = 10;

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
    if (action === "SUBMIT" && !summary.complete) return notifyError(`${summary.remaining} item(s) still need a rating and a reason. See What's left.`);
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
  const firstName = submission.employee.name.split("|")[0].trim();
  const progress = (keys: readonly string[]) => {
    const items = checklist.filter((g) => keys.includes(g.key)).flatMap((g) => g.items);
    return `${items.filter((i) => i.done).length}/${items.length}`;
  };
  const messages = discussion.data?.messages.length;
  const tabs: { value: ReviewTab; label: string }[] = [
    { value: "kpis", label: `KPIs ${progress(["kpis", "parameters"])}` },
    { value: "values", label: `Values ${progress(["values"])}` },
    // Only when there is something to read: certifications the employee claimed, or recognition they received.
    ...(submission.certifications.length > 0 || submission.recognitions_count > 0 ? [{ value: "notes" as const, label: "Certifications" }] : []),
    { value: "discussion", label: messages ? `${PULSE_COPY.discussionTab} (${messages})` : PULSE_COPY.discussionTab },
    { value: "submit", label: "Read through & submit" },
  ];

  return (
    <div id={REVIEW_WORKSPACE_ID} className="flex min-h-0 scroll-mt-20 flex-col gap-4">
      <ReviewHeader submission={submission} draft={draft} done={summary.done} total={summary.total} others={others} hrNote={hrSendBack} />

      {readOnly ? null : (
        <details className="group">
          <summary className="flex min-h-6 cursor-pointer list-none items-center gap-1.5 text-sm font-medium text-wt-text [&::-webkit-details-marker]:hidden">
            <ChevronRight className="size-4 text-wt-text-muted transition-transform group-open:rotate-90" aria-hidden />
            {PULSE_COPY.checklistTitle}<span className="font-normal text-wt-text-muted">{summary.complete ? PULSE_COPY.checklistDone : `${summary.remaining} to go`}</span>
          </summary>
          <SubmissionChecklist groups={checklist} onSelect={goToItem} className="mt-2" />
        </details>
      )}

      <PageTabs aria-label={`${submission.employee.name}'s review`} items={tabs} value={tab} onValueChange={(next) => openTab(next as ReviewTab)} />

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
        <div className="space-y-2">
          <label htmlFor="pulse-manager-comments" className="block text-sm font-medium text-wt-text">Your comments</label>
          <textarea
            id="pulse-manager-comments"
            value={fields.comments}
            onChange={(event) => draft.setComments(event.target.value)}
            placeholder={`Shared with the other managers and ${firstName}. Needed to send it back to them (at least ${MIN_SEND_BACK_COMMENT} characters).`}
            rows={2}
            disabled={readOnly}
            className={ANSWER_FIELD_CLASS}
          />
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm text-wt-text-muted">{!canAct ? "The manager window is closed, so this is read only." : summary.complete ? "Everything is filled in and ready to submit." : `${summary.remaining} left.`}</span>
            <div className="flex flex-wrap gap-2">
              <Button type="button" variant="outline" disabled={readOnly || busy != null} onClick={() => void send("REJECT")}><Undo2 aria-hidden />{busy === "REJECT" ? "Sending…" : PULSE_COPY.managerSendBackLabel(submission.employee.name)}</Button>
              <Button type="button" disabled={readOnly || busy != null || !summary.complete} onClick={() => setConfirming(true)}>{busy === "SUBMIT" ? "Submitting…" : PULSE_COPY.managerSubmitLabel}</Button>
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
