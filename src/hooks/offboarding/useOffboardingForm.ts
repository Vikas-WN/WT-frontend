"use client";

import { useEffect, useMemo, useState } from "react";

import { OFFBOARDING_COPY as COPY } from "@/constants/offboarding";
import { useEmployeeProfile } from "@/hooks/employee-directory/useEmployeeProfile";
import type { OffboardCandidate } from "@/hooks/offboarding/useOffboardingPanelQueries";
import { showErrorToast, showSuccessToast } from "@/lib/toast";
import { hrmsService } from "@/services/hrms.service";
import { compareApiDates, isValidApiDate } from "@/utils/apiDate";
import { extractSkillNames } from "@/utils/employeeDirectory";
import {
  CONSULTANT_EXIT_TYPE,
  createEmptyOffboardingForm,
  defaultLastWorkingDayFromResignation,
  isOffboardingFormValid,
  previousWeekdayOrSame,
  type ExitType,
} from "@/utils/offboardingFormState";
import { normalizeEmployeeStatusKey } from "@/utils/userStatus";
import { normalizeDirectoryUserType } from "@/utils/userTypeTransition";

function candidateOption({ emp_id, name, email }: OffboardCandidate) {
  const label = email && name !== email ? `${name} (${email})` : name || email || "Employee";
  return { value: emp_id, label: label.length > 50 ? `${label.slice(0, 50)}…` : label };
}

/** Offboarding one person: the draft, the rules per user type, and sending it. */
export function useOffboardingForm({ candidates, onDone }: { candidates: OffboardCandidate[]; onDone: () => Promise<void> }) {
  // The exit being written, and whether it is on its way.
  const [form, setForm] = useState(createEmptyOffboardingForm);
  const [submitting, setSubmitting] = useState(false);

  const empId = form.emp_id.trim();
  const candidate = candidates.find((row) => row.emp_id === form.emp_id) ?? null;

  // The live profile knows a change of user type before the list of candidates does.
  const profileQuery = useEmployeeProfile(empId, { enabled: Boolean(empId) });
  const profile = profileQuery.data;
  const profileId = String(profile?.emp_id ?? profile?.empId ?? "").trim();
  const liveType = empId && profileId.toLowerCase() === empId.toLowerCase() ? normalizeDirectoryUserType(profile?.user_type ?? profile?.userType) : "";
  const userType = liveType || normalizeDirectoryUserType(candidate?.user_type);
  const isIntern = userType === "INTERN";
  const isConsultant = userType === "CONSULTANT";

  // Once the user type is known, answers that do not belong to it are dropped.
  useEffect(() => {
    if (!empId || !userType) return;
    setForm((prev) => {
      if (prev.emp_id.trim() !== empId) return prev;
      const lastDayOnly = userType === "CONSULTANT" || userType === "INTERN";
      const resignation = lastDayOnly ? "" : prev.resignation_date;
      const exitType = userType === "CONSULTANT" ? CONSULTANT_EXIT_TYPE : userType !== "INTERN" && prev.exit_type === CONSULTANT_EXIT_TYPE ? "" : prev.exit_type;
      return resignation === prev.resignation_date && exitType === prev.exit_type ? prev : { ...prev, resignation_date: resignation, exit_type: exitType };
    });
  }, [empId, userType]);

  const resignation = form.resignation_date.trim();
  const lastDay = form.last_working_day.trim();
  const datesWrong = Boolean(resignation && lastDay) && (!isValidApiDate(resignation) || !isValidApiDate(lastDay) || compareApiDates(resignation, lastDay) > 0);
  const typeNote = isIntern ? COPY.intern : isConsultant ? COPY.consultant : datesWrong ? COPY.dateOrder : null;

  const chooseEmployee = (id: string) => {
    const next = candidates.find((row) => row.emp_id === id);
    const type = normalizeDirectoryUserType(next?.user_type);
    setForm((prev) => ({
      ...createEmptyOffboardingForm(),
      emp_id: id,
      exit_type: type === "CONSULTANT" ? CONSULTANT_EXIT_TYPE : "",
      critical_skill: extractSkillNames(next?.primary_skills).join(", "),
      last_working_day: type === "INTERN" ? prev.last_working_day : "",
    }));
  };

  // Waits for the live user type, so no full-time answers are saved for a consultant.
  const canSubmit = isOffboardingFormValid(form, userType) && !(empId && profileQuery.isLoading);

  const submit = async () => {
    if (!canSubmit || submitting) return;
    setSubmitting(true);
    try {
      await hrmsService.offboardEmployee(empId, {
        ...(isConsultant || isIntern ? {} : { resignation_date: resignation }),
        exit_type: isConsultant ? CONSULTANT_EXIT_TYPE : (form.exit_type as ExitType),
        last_working_day: lastDay || undefined,
        reason: form.reason.trim() || null,
        expected_behavior: form.expected_behavior.trim() || null,
        critical_skill: form.critical_skill.trim() || null,
        is_regretted: form.is_regretted,
      });
      setForm(createEmptyOffboardingForm());
      showSuccessToast(COPY.success);
      await onDone();
    } catch (error) {
      showErrorToast(error instanceof Error ? error.message : COPY.failed);
    } finally {
      setSubmitting(false);
    }
  };

  return {
    form,
    patch: (changes: Partial<typeof form>) => setForm((prev) => ({ ...prev, ...changes })),
    chooseEmployee,
    setResignation: (value: string) => setForm((prev) => ({ ...prev, resignation_date: value, last_working_day: value.trim() ? defaultLastWorkingDayFromResignation(value) : "" })),
    setLastDay: (value: string) => setForm((prev) => ({ ...prev, last_working_day: previousWeekdayOrSame(value) })),
    options: useMemo(() => candidates.map(candidateOption), [candidates]),
    chosen: Boolean(candidate),
    isIntern,
    isConsultant,
    notes: [typeNote, normalizeEmployeeStatusKey(candidate?.status) === "INVITED" ? COPY.invited : null].filter((note): note is NonNullable<typeof note> => note !== null),
    canSubmit,
    submitting,
    submit: () => void submit(),
  };
}

export type OffboardingForm = ReturnType<typeof useOffboardingForm>;
