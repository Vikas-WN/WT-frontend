import { designationLengthError, isValidPersonName } from "@/utils/dashboard/validation";
import type { EmployeeProfileEditForm } from "@/utils/employeeDirectory";
import { validateWorkEmail } from "@/utils/personalEmail";
import { validatePhoneNumber } from "@/utils/phoneCountries";

export interface ProfileEditContext {
  isConsultant: boolean;
  skillsRequired: boolean;
  designationsLoading: boolean;
  /** Added in this session, so known before the list is fetched again. */
  designationJustCreated: boolean;
  designationKnown: boolean;
  skillsLoading: boolean;
}

const named = (skill: { skill?: unknown }) => Boolean(String(skill.skill ?? "").trim());

/** The first thing that stops HR from saving a profile, in the order the form shows it; null when it can be saved. */
export function profileEditError(form: EmployeeProfileEditForm, context: ProfileEditContext): string | null {
  if (!isValidPersonName(form.name.trim())) return "Name should be 2–120 characters and contain letters (and spaces) only.";
  const emailError = validateWorkEmail(form.email);
  if (emailError) return emailError;
  // Personal email is view only for HR and Admin, so it is not checked here.
  const country = form.phone_country?.trim();
  if (!country) return "Please select a country code.";
  const phoneError = validatePhoneNumber(country, form.phone_number);
  if (phoneError) return phoneError;

  const missing = [
    !context.isConsultant && !form.band_id.trim() ? "Band is required." : "",
    form.role.trim() ? "" : "Designation is required.",
  ].filter(Boolean);
  if (missing.length) return missing.join(" ");
  if (context.designationsLoading && !context.designationJustCreated) return "Designations are still loading. Please wait a moment.";
  const lengthError = designationLengthError(form.role);
  if (lengthError) return lengthError;
  if (!context.designationKnown) {
    return context.isConsultant
      ? "Selected designation is not valid for the chosen department."
      : "Selected designation is not valid for the chosen department and band.";
  }

  if (context.skillsLoading) return "Primary skills are still loading. Please wait a moment.";
  const unrated = [...form.primary_skills, ...form.secondary_skills].some((item) => {
    const rating = Number(item.self_rating);
    return named(item) && (!Number.isFinite(rating) || rating < 1 || rating > 5);
  });
  if (unrated) return "Each skill must have a self rating between 1 and 5.";
  if (context.skillsRequired && !form.primary_skills.some(named)) return "At least one Primary Skill is required for technical employees.";
  if (context.skillsRequired && !form.secondary_skills.some(named)) return "At least one Secondary Skill is required for technical employees.";
  return null;
}
