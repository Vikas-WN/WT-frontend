"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo, useState } from "react";

import { ApiError } from "@/api/error";
import { EXTENSION_COPY as COPY, EXTENSION_QUERY_KEYS } from "@/constants/allocationExtension";
import { showErrorToast, showSuccessToast } from "@/lib/toast";
import { hrmsService } from "@/services/hrms.service";
import { buildAllocationExtensionContextQuery, buildCreateAllocationExtensionBody, parseManagerProjectsForExtension, resolveExtensionProjectCodeForSubmit } from "@/utils/allocationExtension";
import { createEmptyAllocationExtensionForm } from "@/utils/allocationFormState";
import { compareApiDates, formatApiDateDisplay } from "@/utils/apiDate";
import { findExtensionProject, loadExtensionContext } from "@/utils/dashboard/loadExtensionContext";

/** Asking for more time: one request per person, all with the same project, end date and reason. */
export function useExtensionForm(onDone: () => void) {
  const client = useQueryClient();
  // The request as typed; it is sent once, on Send.
  const [form, setForm] = useState(createEmptyAllocationExtensionForm);
  const projectsQuery = useQuery({
    queryKey: EXTENSION_QUERY_KEYS.projects,
    queryFn: async () => parseManagerProjectsForExtension((await hrmsService.getManagerProjectsWithRoles()).data),
  });
  const projects = useMemo(() => projectsQuery.data ?? [], [projectsQuery.data]);
  const people = findExtensionProject(projects, form.projectCode)?.employees ?? [];

  // The end date is shown for the first person; several people share one new date.
  const first = form.userEmails[0] ?? "";
  const contextParams = buildAllocationExtensionContextQuery({ userEmail: first, projectValue: form.projectCode });
  const contextQuery = useQuery({
    queryKey: [...EXTENSION_QUERY_KEYS.context, first, form.projectCode],
    enabled: Boolean(contextParams) && projectsQuery.isSuccess,
    queryFn: () => (contextParams ? loadExtensionContext(contextParams, form.projectCode, projects) : null),
  });
  const context = contextParams ? (contextQuery.data ?? null) : null;
  const blocked = context !== null && !context.extension_allowed;

  const submit = useMutation({
    mutationFn: async ({ emails, projectCode }: { emails: string[]; projectCode: string }) => {
      const failures: string[] = [];
      for (const userEmail of emails) {
        try {
          await hrmsService.createAllocationExtensionRequest(buildCreateAllocationExtensionBody({ userEmail, projectCode, requestedEndDate: form.requestedEndDate.trim(), reason: form.reason.trim() }));
        } catch (error) {
          failures.push(`${userEmail}: ${error instanceof ApiError ? error.message : COPY.requestFailed}`);
        }
      }
      return { created: emails.length - failures.length, failures, total: emails.length };
    },
    onSuccess: ({ created, failures, total }) => {
      if (failures.length) showErrorToast(COPY.someFailed(failures.length, total, failures[0]));
      if (!created) return;
      showSuccessToast(COPY.created(created));
      void client.invalidateQueries({ queryKey: EXTENSION_QUERY_KEYS.requests });
      onDone();
    },
  });

  /** What is wrong with the form, or null. */
  function problem(emails: string[], projectCode: string): string | null {
    const requested = form.requestedEndDate.trim();
    if (!emails.length || !projectCode || !requested) return COPY.missingFields;
    if (!form.reason.trim()) return COPY.missingReason;
    const { requestedEndDate } = buildCreateAllocationExtensionBody({ userEmail: emails[0], projectCode, requestedEndDate: requested });
    if (!requestedEndDate) return COPY.invalidDate;
    const minimum = context?.minimum_requested_end_date?.trim();
    return minimum && compareApiDates(requestedEndDate, minimum) < 0 ? COPY.tooEarly(formatApiDateDisplay(minimum)) : null;
  }

  function send() {
    const emails = form.userEmails.map((email) => email.trim().toLowerCase()).filter(Boolean);
    const projectCode = resolveExtensionProjectCodeForSubmit(form.projectCode, context);
    const error = problem(emails, projectCode);
    if (error) showErrorToast(error);
    else submit.mutate({ emails, projectCode });
  }

  /** People who are not on the new project are dropped. */
  function setProject(projectCode: string) {
    const allowed = new Set((findExtensionProject(projects, projectCode)?.employees ?? []).map(({ email }) => email.trim().toLowerCase()));
    setForm((current) => ({ ...current, projectCode, userEmails: current.userEmails.filter((email) => allowed.has(email.trim().toLowerCase())) }));
  }

  return {
    form,
    setProject,
    set: (part: Partial<typeof form>) => setForm((current) => ({ ...current, ...part })),
    projects,
    people,
    loadingProjects: projectsQuery.isPending,
    context,
    loadingContext: Boolean(contextParams) && contextQuery.isFetching,
    blocked,
    sending: submit.isPending,
    send,
  };
}
