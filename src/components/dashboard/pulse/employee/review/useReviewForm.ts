"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import {
  MAX_PROJECTS,
  chosenManagerIds,
  chosenManagerIdsFromOptions,
  computeProgress,
  draftFromSubmission,
  toApiPayload,
  type ReviewContext,
} from "@/components/dashboard/pulse/employee/review/reviewModel";
import { useSubmitSelfReview } from "@/hooks/pulse/usePulse";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { ApiError } from "@/api/error";
import { notifyError } from "@/lib/notify";
import { hrmsService } from "@/services/hrms.service";
import type { MonthlySubmissionDraftPayload, MonthlySubmissionItem } from "@/types/kpi";

const AUTOSAVE_DELAY_MS = 900;

export type SaveState = "saved" | "saving" | "error";

/** Local form state for the monthly self review, with debounced autosave and
 *  live validation. Components stay presentational; this owns the editing. */
export function useReviewForm(initial: MonthlySubmissionItem, ctx: ReviewContext, onSubmitted: () => void) {
  // The form owns its edits while mounted (a draft is fetched once per mount).
  const [form, setForm] = useState<MonthlySubmissionDraftPayload>(() => draftFromSubmission(initial));
  const [saveState, setSaveState] = useState<SaveState>("saved");
  const submit = useSubmitSelfReview();

  // Autosave: debounce edits, PUT only when the payload really changed.
  const debounced = useDebouncedValue(form, AUTOSAVE_DELAY_MS);
  // `lastSaved` is what was last sent (so the same payload isn't sent twice); `confirmed` is what the server is known
  // to hold. A failed save rewinds `lastSaved` to `confirmed`, so the content that failed is sent again, not forgotten.
  // Compared as what the API would receive.
  const initialSerialized = JSON.stringify(toApiPayload(draftFromSubmission(initial)));
  const lastSaved = useRef<string>(initialSerialized);
  const confirmed = useRef<string>(initialSerialized);
  // Set once the review is submitted: nothing is saved as a draft after that.
  const closed = useRef(false);
  const formRef = useRef(form);
  useEffect(() => {
    formRef.current = form;
  }, [form]);
  // Which version of the draft this tab last saw or saved. Every save says which one it started from, so a save from
  // a tab that has fallen behind another one (another tab or device saved in between) is refused rather than
  // overwriting that work. Saves go out one at a time, so this tab can't conflict with its own previous save.
  const revision = useRef<string | null>(initial.revision ?? null);
  const queue = useRef<Promise<void>>(Promise.resolve());
  const [conflict, setConflict] = useState(false);
  const conflicted = useRef(false);
  // True from the Submit click until the submit settles — including the wait for an in-flight draft save, when
  // submit.isPending is still false. The ref stops a second click before the re-render lands.
  const [sending, setSending] = useState(false);
  const sendingRef = useRef(false);

  const sendDraft = useCallback((payload: MonthlySubmissionDraftPayload, serialized: string, leaving = false) => {
    const run = async () => {
      if (conflicted.current || closed.current) return;
      try {
        const saved = await hrmsService.saveMonthlySubmissionDraft({ ...payload, expected_revision: revision.current }, { leaving });
        if (saved?.revision) revision.current = saved.revision;
        if (lastSaved.current === serialized) confirmed.current = serialized;
        setSaveState("saved");
      } catch (error) {
        if (error instanceof ApiError && error.status === 412) {
          // Newer work exists elsewhere. Keep saving off, so it is never overwritten, until the person reloads.
          conflicted.current = true;
          setConflict(true);
        } else if (lastSaved.current === serialized) {
          lastSaved.current = confirmed.current;
        }
        setSaveState("error");
      }
    };
    queue.current = queue.current.then(run, run);
  }, []);

  useEffect(() => {
    if (closed.current || conflicted.current) return;
    const serialized = JSON.stringify(toApiPayload(debounced));
    if (serialized === lastSaved.current) return;
    lastSaved.current = serialized;
    // Mirrors the in-flight save into the header indicator.
    setSaveState("saving");
    sendDraft(toApiPayload(debounced), serialized);
  }, [debounced, sendDraft]);

  // Typing is only saved 0.9 s after the last keystroke, so leaving the screen (another tab, another month, hiding the
  // page) inside that window would lose it. Send anything unsaved at those moments, asking the browser to finish the
  // request even if the tab is going away.
  const flush = useCallback(() => {
    if (closed.current || conflicted.current) return;
    const serialized = JSON.stringify(toApiPayload(formRef.current));
    if (serialized === confirmed.current || serialized === lastSaved.current) return;
    lastSaved.current = serialized;
    sendDraft(toApiPayload(formRef.current), serialized, true);
  }, [sendDraft]);
  useEffect(() => {
    const onVisibility = () => {
      if (document.visibilityState === "hidden") flush();
    };
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", flush);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", flush);
      flush();
    };
  }, [flush]);

  const progress = computeProgress(form, ctx);

  const toggleProject = useCallback(
    (code: string) =>
      setForm((f) => {
        // Prune projects the employee is no longer on, so they don't eat into
        // the cap invisibly.
        const current = f.project_codes.filter((c) => ctx.projectRows.some((p) => p.code === c));
        if (current.includes(code)) {
          // Managers who only ran the dropped project are dropped with it (chosenManagerIds keeps the rest).
          const next = { ...f, project_codes: current.filter((c) => c !== code) };
          return { ...next, selected_manager_ids: chosenManagerIds({ ...next, selected_manager_ids: f.selected_manager_ids }, ctx) };
        }
        if (current.length >= MAX_PROJECTS) return f;
        // A new project's managers start ticked; the employee unticks anyone they don't want.
        const before = chosenManagerIds(f, ctx);
        const added = ctx.projectRows.find((p) => p.code === code)?.managers.map((m) => m.id) ?? [];
        return { ...f, project_codes: [...current, code], selected_manager_ids: [...new Set([...before, ...added])] };
      }),
    [ctx]
  );

  // The projects picked from the full list (up to MAX_PROJECTS). Managers are chosen separately.
  const setProjects = useCallback(
    (codes: string[]) =>
      setForm((f) => ({
        ...f,
        project_codes: [...new Set(codes)].filter((c) => ctx.projectRows.some((p) => p.code === c)).slice(0, MAX_PROJECTS),
      })),
    [ctx.projectRows]
  );

  // The overall comment on one KPI parameter; an empty one is kept (the API ignores it and the checklist asks for it).
  const setParameterComment = useCallback(
    (parameter: string, comment: string) =>
      setForm((f) => ({
        ...f,
        parameter_comments: [...(f.parameter_comments ?? []).filter((p) => p.parameter !== parameter), { parameter, comment }],
      })),
    []
  );

  // The managers chosen to review this self-review.
  const setManagers = useCallback(
    (ids: number[]) => setForm((f) => ({ ...f, selected_manager_ids: [...new Set(ids)] })),
    []
  );

  const toggleManager = useCallback(
    (managerId: number) =>
      setForm((f) => {
        const current = chosenManagerIds(f, ctx);
        const next = current.includes(managerId) ? current.filter((id) => id !== managerId) : [...current, managerId];
        return { ...f, selected_manager_ids: next };
      }),
    [ctx]
  );

  // A KPI's rating and its reason are one entry: changing one keeps the other, so
  // lowering a level and raising it again brings the reason back.
  const setKpi = useCallback(
    (kpiId: number, patch: { rating?: number; comment?: string }) =>
      setForm((f) => {
        const existing = f.kpi_ratings.find((r) => r.kpi_id === kpiId);
        const next = {
          kpi_id: kpiId,
          rating: patch.rating ?? existing?.rating ?? 0,
          comment: patch.comment ?? existing?.comment ?? "",
        };
        return { ...f, kpi_ratings: [...f.kpi_ratings.filter((r) => r.kpi_id !== kpiId), next] };
      }),
    []
  );

  const setValue = useCallback(
    (valueId: number, patch: { rating?: number; comment?: string }) =>
      setForm((f) => {
        const existing = f.value_ratings.find((r) => r.value_id === valueId);
        const next = {
          value_id: valueId,
          rating: patch.rating ?? existing?.rating ?? 0,
          comment: patch.comment ?? existing?.comment ?? "",
        };
        return { ...f, value_ratings: [...f.value_ratings.filter((r) => r.value_id !== valueId), next] };
      }),
    []
  );

  // A Webknot value theme has one rating and one reason: save it onto every value in the theme. Whatever is not in
  // the patch is kept per value.
  const setValueTheme = useCallback(
    (valueIds: readonly number[], patch: { rating?: number; comment?: string }) =>
      setForm((f) => {
        const ids = new Set(valueIds);
        const next = valueIds.map((valueId) => {
          const existing = f.value_ratings.find((r) => r.value_id === valueId);
          return {
            value_id: valueId,
            rating: patch.rating ?? existing?.rating ?? 0,
            comment: patch.comment ?? existing?.comment ?? "",
          };
        });
        return { ...f, value_ratings: [...f.value_ratings.filter((r) => !ids.has(r.value_id)), ...next] };
      }),
    []
  );

  // The multi-select hands back the whole selection: keep the proof already typed for certifications still chosen.
  const setCertifications = useCallback(
    (certificationIds: readonly number[]) =>
      setForm((f) => ({
        ...f,
        certifications: [...new Set(certificationIds)].map(
          (id) => f.certifications.find((c) => c.certification_id === id) ?? { certification_id: id, proof: "" }
        ),
      })),
    []
  );

  const setCertificationProof = useCallback(
    (certificationId: number, proof: string) =>
      setForm((f) => ({
        ...f,
        certifications: f.certifications.map((c) => (c.certification_id === certificationId ? { ...c, proof } : c)),
      })),
    []
  );

  const patch = useCallback(
    (changes: Partial<MonthlySubmissionDraftPayload>) => setForm((f) => ({ ...f, ...changes })),
    []
  );

  // After a failed submit the form is editable again: save whatever the paused autosave skipped.
  const resumeAutosave = useCallback(() => {
    const serialized = JSON.stringify(toApiPayload(formRef.current));
    if (closed.current || conflicted.current || serialized === lastSaved.current) return;
    lastSaved.current = serialized;
    setSaveState("saving");
    sendDraft(toApiPayload(formRef.current), serialized);
  }, [sendDraft]);

  const send = async () => {
    if (!progress.canSubmit || sendingRef.current) return;
    if (conflicted.current) {
      notifyError("This review was changed somewhere else. Reload the latest version first, so nothing is overwritten.");
      return;
    }
    sendingRef.current = true;
    setSending(true);
    // Stop autosave (pending debounced saves see `closed` and skip) and let a save already on the wire finish first,
    // so no draft save can land after the submit and flip the indicator to "error".
    closed.current = true;
    await queue.current;
    // Queued saves that were skipped left the indicator on "saving"; the submit carries the whole form anyway.
    setSaveState((state) => (state === "saving" ? "saved" : state));
    const selected = form.project_codes.filter((c) => ctx.projectRows.some((p) => p.code === c));
    // Only managers still on a chosen project; none at all (bench, or nobody on record) lets the API fall back to the
    // reporting manager / HR, and a manager's own review goes to the HR/Admin they chose instead.
    const managers = ctx.reviewerOptions === null ? chosenManagerIdsFromOptions(form, ctx) : [];
    submit.mutate(
      { ...toApiPayload(form), project_codes: selected, selected_manager_ids: managers.length ? managers : null },
      {
        onSuccess: () => {
          closed.current = true;
          onSubmitted();
        },
        onError: () => {
          closed.current = false;
          resumeAutosave();
        },
        onSettled: () => {
          sendingRef.current = false;
          setSending(false);
        },
      }
    );
  };

  return {
    form,
    progress,
    saveState,
    conflict,
    submitting: submit.isPending || sending,
    actions: { toggleProject, toggleManager, setProjects, setManagers, setParameterComment, setKpi, setValue, setValueTheme, setCertifications, setCertificationProof, patch, send },
  };
}

export type ReviewFormApi = ReturnType<typeof useReviewForm>;
