import { isDobReadyToSave } from "@/components/dashboard/ui/DateOfBirthConfirmField";
import { readProfileField } from "@/components/dashboard/ui/profile";
import { MAX_ONBOARD_FILE_BYTES, MAX_ONBOARD_TOTAL_BYTES } from "@/constants/dashboard";
import { validateRequiredApiDate } from "@/utils/apiDate";
import { pickDesignationForDisplay } from "@/utils/employeeDirectory";
import { formatPhoneNumberForApi, validatePhoneNumber } from "@/utils/phoneCountries";
import type { createEmptySelfProfileForm } from "@/utils/profileFormState";
import { isNonTechProfile } from "@/utils/roles";

export type SelfProfileForm = ReturnType<typeof createEmptySelfProfileForm>;
export type SelfProfileFiles = { reliving_letter: File | null; salary_slips: File | null };
/** Names of what is already on file; empty when nothing is. */
export type SelfProfileStored = { photo: string; relievingLetter: string; salarySlips: string };

/** Papers of an earlier job are needed as soon as there is any experience. */
export function hasPriorExperience(form: Pick<SelfProfileForm, "yoe" | "yoe_months">): boolean {
  const years = Number.parseFloat(String(form.yoe ?? "").trim().replace(",", ".") || "0");
  const months = Number(String(form.yoe_months ?? "").trim() || 0);
  return (Number.isFinite(years) && years > 0) || (Number.isFinite(months) && months > 0);
}

/** Checks what a person changed on their own profile and turns it into the request. Throws the first problem, in words for the person. */
export function buildSelfProfileRequest({ form, files, photo, stored, profile }: {
  form: SelfProfileForm;
  files: SelfProfileFiles;
  photo: File | null;
  stored: SelfProfileStored;
  profile: Record<string, unknown> | null | undefined;
}): FormData {
  const needsPriorDocs = hasPriorExperience(form);
  const primarySkills = form.primary_skills.filter((item) => String(item.skill ?? "").trim());
  const secondarySkills = form.secondary_skills.filter((item) => String(item.skill ?? "").trim());
  // Skills are only mandatory for technical roles; HR / Finance / other
  // non-tech employees can save their profile without them.
  const skillsRequired = !isNonTechProfile(
    readProfileField(profile, "department"),
    pickDesignationForDisplay(profile ?? {}),
    readProfileField(profile, "role", "designation"),
    readProfileField(profile, "user_type", "userType"),
  );
  if (skillsRequired && !primarySkills.length) {
    throw new Error("At least one primary skill is required.");
  }
  if (skillsRequired && !secondarySkills.length) {
    throw new Error("At least one secondary skill is required.");
  }
  if (!isDobReadyToSave(form.date_of_birth)) {
    throw new Error("Employees must be at least 18 years old. Please check the date.");
  }
  const selectedPhoneCountry = form.phone_country?.trim();
  if (!selectedPhoneCountry) {
    throw new Error("Please select a country code.");
  }
  const phoneValidationError = validatePhoneNumber(
    selectedPhoneCountry,
    form.phone_number,
  );
  if (phoneValidationError) {
    throw new Error(phoneValidationError);
  }
  const formattedPhoneNumber = formatPhoneNumberForApi(
    selectedPhoneCountry,
    form.phone_number,
  );
  if (!photo && !stored.photo) {
    throw new Error(
      "Profile picture is mandatory. Please upload your profile picture.",
    );
  }
  if (needsPriorDocs) {
    // Only demand an upload when nothing is on file yet. These
    // documents are submitted once at onboarding; re-requiring them
    // on every profile edit forced employees to re-upload files the
    // system already had.
    if (
      !files.reliving_letter &&
      !stored.relievingLetter
    ) {
      throw new Error(
        "Please upload your relieving letter from the previous company.",
      );
    }
    if (
      !files.salary_slips &&
      !stored.salarySlips
    ) {
      throw new Error(
        "Please upload a payslip file in the payslip field.",
      );
    }
  }
  const picked = [
    files.reliving_letter,
    files.salary_slips,
    photo,
  ].filter((f): f is File => Boolean(f));
  for (const file of picked) {
    if (file.size > MAX_ONBOARD_FILE_BYTES) {
      throw new Error(
        "A selected file exceeds 2 MB. Please upload a smaller file.",
      );
    }
  }
  const totalBytes = picked.reduce((sum, f) => sum + f.size, 0);
  if (totalBytes > MAX_ONBOARD_TOTAL_BYTES) {
    throw new Error(
      "Total upload size exceeds 6 MB. Compress files and retry.",
    );
  }
  const fd = new FormData();
  if (!String(form.yoe ?? "").trim()) {
    throw new Error("Years of experience is required.");
  }
  const yoeValue = Number(form.yoe);
  if (!Number.isFinite(yoeValue) || yoeValue < 0) {
    throw new Error("Years of experience must be a valid number.");
  }
  if (!Number.isInteger(Number(form.yoe))) {
    throw new Error("Years of experience must be a whole number.");
  }
  if (yoeValue > 60) {
    throw new Error("Years of experience must be 60 or less.");
  }
  const yoeMonthsRaw = String(form.yoe_months ?? "").trim();
  const yoeMonthsValue = yoeMonthsRaw ? Number(yoeMonthsRaw) : 0;
  if (
    !Number.isInteger(yoeMonthsValue) ||
    yoeMonthsValue < 0 ||
    yoeMonthsValue > 11
  ) {
    throw new Error(
      "Experience months must be a whole number between 0 and 11.",
    );
  }
  const profilePayload: Record<string, unknown> = {
    phone_number: formattedPhoneNumber,
    // Always send both skill lists, including empty ones. The backend's
    // "at least one skill" check only runs for Technical employees (and
    // that case is already blocked above before we get here), so a
    // Non-Tech employee's cleared skills are safe to send as-is. Omitting
    // the arrays when empty used to silently leave old skills in the
    // database — clearing them here and saving never actually removed them.
    primary_skills: primarySkills,
    secondary_skills: secondarySkills,
    // Prefer the employee's own free-text summary (with months); fall
    // back to a years+months string derived from YoE.
    experience:
      form.experience_summary.trim() ||
      (yoeValue > 0 || yoeMonthsValue > 0
        ? `${yoeValue} years${yoeMonthsValue > 0 ? ` ${yoeMonthsValue} months` : ""}`
        : null),
    yoe: yoeValue,
    yoe_months: yoeMonthsValue,
  };
  const dobResult = validateRequiredApiDate(
    form.date_of_birth,
    "Date of birth"
  );
  if (!dobResult.ok) {
    throw new Error(dobResult.error);
  }
  profilePayload.date_of_birth = dobResult.date;
  // Personal details — always send (empty string clears the field).
  profilePayload.local_address = form.local_address.trim();
  profilePayload.permanent_address =
    form.permanent_address.trim();
  profilePayload.gender = form.gender || null;
  profilePayload.marital_status = form.marital_status || null;
  profilePayload.blood_group = form.blood_group || null;
  profilePayload.emergency_contact_name =
    form.emergency_contact_name.trim();
  profilePayload.emergency_contact_number =
    form.emergency_contact_number.trim();
  fd.append("body", JSON.stringify(profilePayload));
  if (photo) fd.append("profilePic", photo);
  if (files.reliving_letter) {
    fd.append(
      "reliving_letter",
      files.reliving_letter,
    );
  }
  if (files.salary_slips) {
    fd.append(
      "salary_slips[]",
      files.salary_slips,
    );
  }
  return fd;
}
