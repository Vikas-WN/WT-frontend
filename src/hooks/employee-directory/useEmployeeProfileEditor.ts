"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";

import { useDashboardAction } from "@/components/dashboard/shared/useDashboardAction";
import { useProfileEditMasters } from "@/hooks/employee-directory/useProfileEditMasters";
import { useUpdateEmployeeProfile } from "@/hooks/employee-directory/useEmployeeProfile";
import { useDesignationSelectOptions } from "@/hooks/useDesignationSelectOptions";
import { useOnboardOptions } from "@/hooks/useOnboardOptions";
import { showErrorToast } from "@/lib/toast";
import { hrmsService } from "@/services/hrms.service";
import type { Designation } from "@/types/masters";
import { bandDisplayLabel, bandSelectOptions, bandsForDepartment, designationLengthError, isInternOnlyBand } from "@/utils/dashboard/validation";
import { editFormToUpdatePayload, pickDesignationForDisplay, pickProfileField, profileToEditForm, type EmployeeProfileEditForm } from "@/utils/employeeDirectory";
import { profileEditError } from "@/utils/employeeProfileEdit";
import { exitDateError } from "@/utils/exitDates";
import { CONSULTANT_EXIT_TYPE } from "@/utils/offboardingFormState";
import { FALLBACK_ONBOARD_OPTIONS } from "@/utils/onboardFormOptions";
import { isNonTechProfile } from "@/utils/roles";
import { isExitUserStatus, isPreActiveEmployeeStatus, isServingNoticeUserStatus } from "@/utils/userStatus";
import { normalizeDirectoryUserType } from "@/utils/userTypeTransition";

const WORK_MODES = ["WFO", "WFH", "HYBRID"];
// "Pending" and "Onboarding" are old names for Invited, so they are not offered.
const USER_STATUSES = ["ACTIVE", "INACTIVE", "INVITED", "SERVING_NOTICE"];

interface EditorInput {
  empId: string;
  profile: Record<string, unknown>;
  /** The viewer may change the status and nothing else. */
  statusOnly: boolean;
  canEditProfile: boolean;
  enabled: boolean;
  refetch: () => Promise<unknown>;
}

/** Everything behind HR's edit form for one record: the draft, the choices that depend on each other, the checks and saving. */
export function useEmployeeProfileEditor({ empId, profile, statusOnly, canEditProfile, enabled, refetch }: EditorInput) {
  const queryClient = useQueryClient();
  const { actionLoading, runAction } = useDashboardAction();
  const updateMutation = useUpdateEmployeeProfile(empId);

  // The unsaved draft; null while the record is only being read.
  const [form, setForm] = useState<EmployeeProfileEditForm | null>(null);
  // True once Save was pressed: from then on the form shows what is missing.
  const [saveAttempted, setSaveAttempted] = useState(false);
  // Designations added in this session, valid before the list is fetched again.
  const [createdDesignations, setCreatedDesignations] = useState<string[]>([]);

  const isEditing = form !== null;
  const { bands, departments } = useProfileEditMasters(isEditing && canEditProfile);
  const { data: onboardOptions, isLoading: skillsLoading } = useOnboardOptions(enabled && isEditing && canEditProfile);

  const userType = normalizeDirectoryUserType(pickProfileField(profile, ["user_type", "userType"]));
  const isConsultant = userType === "CONSULTANT";
  const isIntern = userType === "INTERN";
  const currentStatus = String(pickProfileField(profile, ["user_status", "status", "userStatus"]) ?? "").trim();
  const isPreActive = isPreActiveEmployeeStatus(currentStatus);
  const isExiting = isEditing && isExitUserStatus(form.user_status) && !isExitUserStatus(currentStatus) && !isPreActive;

  const department = form?.department.trim() ?? "";
  const bandId = form?.band_id.trim() ?? "";

  const bandOptions = useMemo(() => {
    const matching = bandsForDepartment(bands, department).filter((row) => userType !== "FULLTIME" || !isInternOnlyBand(bandDisplayLabel(row)));
    const options: Array<{ value: string; label: string }> = bandSelectOptions(matching);
    if (bandId && !options.some((band) => band.value === bandId)) {
      const name = String(pickProfileField(profile, ["band", "band_name", "bandName"]) ?? "").trim();
      options.unshift({ value: bandId, label: name || bandId });
    }
    return options;
  }, [bands, department, bandId, profile, userType]);

  // Consultants have no band: they choose from the designations of every non-intern band of the department.
  const consultantBandIds = useMemo(() => {
    if (!isConsultant) return undefined;
    if (!department) return [];
    return bandsForDepartment(bands, department)
      .filter((row) => !isInternOnlyBand(bandDisplayLabel(row)))
      .map((row) => Number(row.id))
      .filter((id) => Number.isFinite(id) && id > 0);
  }, [isConsultant, department, bands]);

  const { options: designationOptions, loading: designationsLoading } = useDesignationSelectOptions(department, isConsultant ? 0 : Number(bandId) || 0, consultantBandIds);

  // A band that the chosen department does not have is cleared, with its designation.
  useEffect(() => {
    if (!isEditing || isConsultant || !department || !bandId) return;
    if (!bandOptions.some((option) => option.value === bandId)) setForm((prev) => (prev ? { ...prev, band_id: "", role: "" } : prev));
  }, [isEditing, isConsultant, department, bandId, bandOptions]);

  // The only possible designation is filled in; one that no longer fits is cleared.
  useEffect(() => {
    if (!isEditing || designationsLoading) return;
    const only = designationOptions.length === 1 ? designationOptions[0].value : "";
    setForm((prev) => {
      if (!prev) return prev;
      if (only) return prev.role === only ? prev : { ...prev, role: only };
      const fits = !prev.role || !designationOptions.length || createdDesignations.includes(prev.role) || designationOptions.some((option) => option.value === prev.role);
      return fits ? prev : { ...prev, role: "" };
    });
  }, [designationOptions, designationsLoading, isEditing, createdDesignations]);

  const skillOptions = useMemo(() => {
    const options = onboardOptions?.primary_skills?.length ? onboardOptions.primary_skills : FALLBACK_ONBOARD_OPTIONS.primary_skills;
    return options.map(({ value, label }) => ({ value, label }));
  }, [onboardOptions?.primary_skills]);

  const normalizePrimarySkills = (skills: EmployeeProfileEditForm["primary_skills"]) => {
    const known = new Map(skillOptions.map((option) => [option.value.toLowerCase(), option.value]));
    const seen = new Set<string>();
    return skills.flatMap((item) => {
      const name = String(item.skill ?? "").trim();
      if (!name) return [];
      const skill = known.get(name.toLowerCase()) ?? name;
      if (seen.has(skill.toLowerCase())) return [];
      seen.add(skill.toLowerCase());
      return [{ ...item, skill }];
    });
  };

  const close = () => {
    setForm(null);
    setCreatedDesignations([]);
    setSaveAttempted(false);
  };

  const offboard = async (draft: EmployeeProfileEditForm) => {
    const target = isServingNoticeUserStatus(draft.user_status) ? "Serving Notice Period" : "Inactive";
    const dateError = exitDateError(draft.resignation_date, draft.last_working_day, userType, target);
    if (dateError) throw new Error(dateError);
    await hrmsService.offboardEmployee(empId, {
      ...(isConsultant || isIntern ? {} : { resignation_date: draft.resignation_date.trim() }),
      last_working_day: draft.last_working_day.trim(),
      exit_type: isConsultant ? CONSULTANT_EXIT_TYPE : ("VOLUNTARY" as const),
    });
    // This call does not go through the update mutation, so the lists that show the status are refreshed here.
    await queryClient.invalidateQueries({ queryKey: ["employee-profile", empId] });
    await queryClient.invalidateQueries({ queryKey: ["employee-directory", "onboard"] });
    await queryClient.invalidateQueries({ queryKey: ["offboarding"] });
  };

  const save = () => {
    if (!form || !empId) return;
    setSaveAttempted(true);
    const lengthError = designationLengthError(form.role);
    if (!statusOnly && lengthError) {
      showErrorToast(lengthError);
      return;
    }
    void runAction(statusOnly ? "Update employee status" : "Update employee profile", async () => {
      if (isExiting) await offboard(form);
      if (!statusOnly) {
        const role = form.role.trim();
        const justCreated = createdDesignations.includes(role);
        const error = profileEditError(form, {
          isConsultant,
          // Judged by what is being saved, as the backend does.
          skillsRequired: !isNonTechProfile(form.department, form.role, pickProfileField(profile, ["user_type", "userType"])),
          designationsLoading,
          designationJustCreated: justCreated,
          designationKnown: justCreated || designationOptions.some((option) => option.value === role),
          skillsLoading,
        });
        if (error) throw new Error(error);
        await updateMutation.mutateAsync(
          editFormToUpdatePayload({ ...form, primary_skills: normalizePrimarySkills(form.primary_skills) }, { statusOnly: false, omitBand: isConsultant })
        );
      } else if (!isExiting) {
        await updateMutation.mutateAsync(editFormToUpdatePayload(form, { statusOnly: true, omitBand: isConsultant }));
      }
      await refetch();
      close();
    });
  };

  return {
    form,
    patch: (changes: Partial<EmployeeProfileEditForm>) => setForm((prev) => (prev ? { ...prev, ...changes } : prev)),
    open: () => {
      const draft = profileToEditForm(profile);
      setCreatedDesignations([]);
      setSaveAttempted(false);
      setForm(isConsultant ? { ...draft, band_id: "" } : draft);
    },
    close,
    save,
    saving: actionLoading || updateMutation.isPending,
    saveAttempted,
    isConsultant,
    isIntern,
    isExiting,
    currentDesignation: pickDesignationForDisplay(profile),
    // Nobody serves notice who leaves on a last day only, or who has not started yet.
    statusOptions: isConsultant || isIntern || isPreActive ? USER_STATUSES.filter((status) => status !== "SERVING_NOTICE") : USER_STATUSES,
    departmentOptions: department && !departments.includes(department) ? [department, ...departments] : departments,
    workModeOptions: form?.work_mode.trim() && !WORK_MODES.includes(form.work_mode.trim()) ? [form.work_mode.trim(), ...WORK_MODES] : WORK_MODES,
    bandOptions,
    consultantHasBands: Boolean(consultantBandIds?.length),
    designationOptions,
    designationsLoading,
    skillOptions,
    onDesignationCreated: (designation: Designation) => {
      const name = designation.name.trim();
      if (name) setCreatedDesignations((prev) => (prev.includes(name) ? prev : [...prev, name]));
      void queryClient.invalidateQueries({ queryKey: ["masters", "designations"] });
    },
  };
}

export type EmployeeProfileEditor = ReturnType<typeof useEmployeeProfileEditor>;
