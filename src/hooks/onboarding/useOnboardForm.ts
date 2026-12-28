"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";

import { ONBOARDING_COPY as COPY } from "@/constants/onboarding";
import { useAuth } from "@/context/AuthContext";
import { useHrAction } from "@/hooks/onboarding/useHrAction";
import { useDesignationSelectOptions } from "@/hooks/useDesignationSelectOptions";
import { useOnboardOptions } from "@/hooks/useOnboardOptions";
import { showErrorToast, showSuccessToast } from "@/lib/toast";
import { hrmsService } from "@/services/hrms.service";
import type { Designation } from "@/types/masters";
import { formatActionErrorMessage, formatActionSuccessMessage } from "@/utils/actionToast";
import { bandSelectOptionsForUserType, designationLengthError, internBandDisplayLabel, resolveInternBandId } from "@/utils/dashboard/validation";
import { nameFromOnboardOptionLabel } from "@/utils/exitInterviewManagers";
import { parseBandsList } from "@/utils/masters";
import { FALLBACK_ONBOARD_OPTIONS } from "@/utils/onboardFormOptions";
import { createEmptyOnboardForm, type OnboardFormState } from "@/utils/onboardFormState";
import { validateOnboardForm } from "@/utils/onboardFormValidation";
import { portalRoleOptionsForActor } from "@/utils/roles";
import { toUserFriendlyApiErrorMessage } from "@/utils/userFriendlyApiError";

const NO_BANDS: Array<Record<string, unknown>> = [];

function managerOption({ value, label }: { value: string; label: string }) {
  const name = nameFromOnboardOptionLabel(label);
  const email = /\(([^)]*@[^)]*)\)\s*$/.exec(label.trim())?.[1]?.trim();
  return { value, label: name.length > 72 ? `${name.slice(0, 72)}…` : name, ...(email ? { title: email } : {}) };
}

/** HR's new-hire form: the draft, the choices that depend on each other, and creating the person. */
export function useOnboardForm({ enabled, onCreated }: { enabled: boolean; onCreated: () => void }) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const runHrAction = useHrAction();
  // The new hire being typed in.
  const [form, setForm] = useState(createEmptyOnboardForm);
  // True while the person is being created, so they can't be created twice.
  const [submitting, setSubmitting] = useState(false);
  // Designations added from this form, valid before the list is fetched again.
  const [createdDesignations, setCreatedDesignations] = useState<string[]>([]);

  const isConsultant = form.user_type === "CONSULTANT";
  const isIntern = form.user_type === "INTERN";
  const optionsQuery = useOnboardOptions(enabled);
  const bandsQuery = useQuery({
    queryKey: ["masters", "bands", form.user_type],
    enabled,
    staleTime: 30 * 60_000,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    // Consultants have no band, but their designations are found through the full-time ones.
    queryFn: async () => parseBandsList(await hrmsService.getBands({ userType: isConsultant ? "FULLTIME" : form.user_type || undefined })),
  });
  const options = optionsQuery.data ?? FALLBACK_ONBOARD_OPTIONS;
  const bands = bandsQuery.data ?? NO_BANDS;

  const internBandId = useMemo(() => resolveInternBandId(bands), [bands]);
  const bandOptions = useMemo(() => bandSelectOptionsForUserType(bands, form.department, form.user_type, internBandId), [bands, form.department, form.user_type, internBandId]);
  const designationBandId = isConsultant ? 0 : isIntern ? internBandId : Number(form.band_id);
  const consultantBandIds = useMemo(
    () => (isConsultant ? bandOptions.map((option) => Number(option.value)).filter((id) => Number.isFinite(id) && id > 0) : undefined),
    [bandOptions, isConsultant]
  );
  const designations = useDesignationSelectOptions(form.department.trim(), designationBandId, consultantBandIds);

  // Says what is wrong when the bands or designations can't be used.
  useEffect(() => {
    if (!enabled || bandsQuery.isLoading) return;
    if (bandsQuery.isError) showErrorToast(toUserFriendlyApiErrorMessage(bandsQuery.error, COPY.bandsFailed));
    else if (bandsQuery.isSuccess && !bandsQuery.data.length) showErrorToast(COPY.bandsEmpty);
  }, [enabled, bandsQuery.isLoading, bandsQuery.isError, bandsQuery.isSuccess, bandsQuery.data, bandsQuery.error]);
  useEffect(() => {
    if (designations.isError) showErrorToast(designations.error instanceof Error ? designations.error.message : COPY.designationsFailed);
  }, [designations.isError, designations.error]);

  // Interns have one band, and it is known only once the bands are loaded.
  useEffect(() => {
    if (isIntern && internBandId > 0) setForm((prev) => (prev.band_id === internBandId ? prev : { ...prev, band_id: internBandId }));
  }, [isIntern, internBandId]);

  // The only possible designation is filled in; one that no longer fits is cleared. It follows the choices, not
  // the typed value, so a person can empty the field.
  useEffect(() => {
    if (designations.loading) return;
    const only = designations.options.length === 1 ? designations.options[0].value : "";
    setForm((prev) => {
      if (only) return prev.role === only ? prev : { ...prev, role: only };
      const fits = !prev.role || !designations.options.length || createdDesignations.includes(prev.role) || designations.options.some((option) => option.value === prev.role);
      return fits ? prev : { ...prev, role: "" };
    });
  }, [designations.options, designations.loading, createdDesignations]);

  // A band the chosen department does not have is cleared.
  useEffect(() => {
    if (!form.department.trim() || isIntern || isConsultant || !Number(form.band_id)) return;
    if (!bandOptions.some((option) => Number(option.value) === Number(form.band_id))) setForm((prev) => ({ ...prev, band_id: 0, role: "" }));
  }, [bandOptions, form.band_id, form.department, isIntern, isConsultant]);

  const submit = async () => {
    const lengthError = designationLengthError(form.role);
    if (lengthError) {
      showErrorToast(lengthError);
      return;
    }
    setSubmitting(true);
    try {
      await runHrAction(async () => {
        const { empId, reportingManagerId, portalRole, bandId, ...person } = validateOnboardForm(form, internBandId, {
          designationLoading: designations.loading,
          designationOptionsCount: designations.options.length,
          knownDesignations: [...designations.options.map((option) => option.value), ...createdDesignations],
        });
        await hrmsService.createOnboard({
          ...person,
          emp_id: empId,
          user_type: form.user_type,
          portal_role: portalRole,
          work_mode: form.work_mode,
          work_location_type: form.work_location_type,
          category: form.category,
          reporting_manager_id: reportingManagerId,
          ...(bandId == null ? {} : { band_id: bandId }),
          doj: isIntern ? null : form.doj.trim(),
          doi: isIntern ? form.doi.trim() : null,
          internship_duration: isIntern ? Number(form.internship_duration.trim()) : null,
        });
      });
      setForm(createEmptyOnboardForm());
      onCreated();
      showSuccessToast(formatActionSuccessMessage(COPY.action));
    } catch (error) {
      showErrorToast(toUserFriendlyApiErrorMessage(error, formatActionErrorMessage(COPY.action)));
    } finally {
      setSubmitting(false);
    }
  };

  return {
    form,
    patch: (changes: Partial<OnboardFormState>) => setForm((prev) => ({ ...prev, ...changes })),
    options,
    loading: !optionsQuery.data || !bandsQuery.data,
    submitting,
    submit: () => void submit(),
    isConsultant,
    isIntern,
    internBandId,
    internBandLabel: internBandDisplayLabel(bands, internBandId),
    bandOptions,
    designationBandId,
    designations,
    portalRoles: useMemo(() => portalRoleOptionsForActor(user?.roles ?? []), [user?.roles]),
    managers: useMemo(() => options.reporting_managers.map(managerOption), [options.reporting_managers]),
    onDesignationCreated: (designation: Designation) => {
      const name = designation.name.trim();
      if (name) setCreatedDesignations((prev) => (prev.includes(name) ? prev : [...prev, name]));
      void queryClient.invalidateQueries({ queryKey: ["masters", "designations"] });
    },
  };
}

export type OnboardForm = ReturnType<typeof useOnboardForm>;
