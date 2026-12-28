import { isDobReadyToSave } from "@/components/dashboard/ui/DateOfBirthConfirmField";
import { MAX_ONBOARD_FILE_BYTES, MAX_ONBOARD_TOTAL_BYTES } from "@/constants/dashboard";
import type { SkillRating } from "@/types/onboard";
import type { OnboardOptionsResponse } from "@/types/onboard-options";
import { toApiDateParam } from "@/utils/apiDate";
import { isValidPersonName } from "@/utils/dashboard/validation";
import { validateResumeShareLink } from "@/utils/employeeResume";
import { validatePersonalEmail } from "@/utils/personalEmail";
import { digitsOnly, formatPhoneNumberForApi, validatePhoneNumber } from "@/utils/phoneCountries";
import type { createEmptySelfOnboardForm } from "@/utils/selfOnboardFormState";

export type SelfOnboardForm = ReturnType<typeof createEmptySelfOnboardForm>;

export type OnboardFiles = {
  profile_photo: File | null;
  aadhaar: File | null;
  pan_card: File | null;
  reliving_letter: File | null;
  salary_slips: File | null;
};

export const EMPTY_ONBOARD_FILES: OnboardFiles = { profile_photo: null, aadhaar: null, pan_card: null, reliving_letter: null, salary_slips: null };

/** Any experience asks for a summary, and offers a place for papers of the last job. */
export function hasEarlierJob(form: Pick<SelfOnboardForm, "yoe" | "yoe_months">): boolean {
  const years = Number(String(form.yoe ?? "").trim().replace(",", ".") || 0);
  const months = Number(String(form.yoe_months ?? "").trim() || 0);
  return (Number.isFinite(years) && years > 0) || (Number.isFinite(months) && months > 0);
}

/** Checks a new hire's answers and turns them into the request. Throws the first problem, in words for the person. */
export function buildSelfOnboardRequest({ email, form, files, options, skillsRequired }: {
  email: string;
  form: SelfOnboardForm;
  files: OnboardFiles;
  options: Pick<OnboardOptionsResponse, "primary_skills">;
  skillsRequired: boolean;
}): FormData {
  if (!email) throw new Error("Unable to resolve logged-in email.");
  const priorEmploymentDocsRequired = hasEarlierJob(form);
  const personalEmail = form.personal_email.trim();
  const personalEmailError = validatePersonalEmail(email, personalEmail, { required: true });
  if (personalEmailError) throw new Error(personalEmailError);

  const legalName = form.full_name.trim();
  if (!legalName || !isValidPersonName(legalName)) {
    throw new Error("Enter your full name as per ID (letters and spaces, 2–120 characters).");
  }

  const phoneCountry = form.phone_country.trim();
  if (!phoneCountry) throw new Error("Please select a country code.");
  const phoneError = validatePhoneNumber(phoneCountry, form.phone_number);
  if (phoneError) throw new Error(phoneError);
  const apiPhoneNumber = formatPhoneNumberForApi(phoneCountry, form.phone_number);
  if (!apiPhoneNumber) throw new Error("Enter a valid phone number.");

  const dateOfBirth = toApiDateParam(form.date_of_birth);
  if (!dateOfBirth) {
    throw new Error(
      form.date_of_birth.trim()
        ? "Please enter a valid date of birth in DD/MM/YYYY format."
        : "Date of birth is required. Use DD/MM/YYYY."
    );
  }
  if (!isDobReadyToSave(form.date_of_birth)) {
    throw new Error("Employees must be at least 18 years old. Please check the date.");
  }

  const yoeRaw = form.yoe.trim();
  if (!yoeRaw) {
    throw new Error("Years of experience is required.");
  }
  const yoeValue = Number(yoeRaw);
  if (!Number.isFinite(yoeValue) || yoeValue < 0 || yoeValue > 50) {
    throw new Error("Years of experience must be between 0 and 50");
  }
  if (!Number.isInteger(Number(yoeRaw))) {
    throw new Error("Years of experience must be a whole number.");
  }
  const yoeMonthsRaw = form.yoe_months.trim();
  const yoeMonthsValue = yoeMonthsRaw ? Number(yoeMonthsRaw) : 0;
  if (
    !Number.isInteger(yoeMonthsValue) ||
    yoeMonthsValue < 0 ||
    yoeMonthsValue > 11
  ) {
    throw new Error("Experience months must be a whole number between 0 and 11.");
  }

  const experience = form.experience.trim();
  if (priorEmploymentDocsRequired && !experience) {
    throw new Error("Experience summary is required when years of experience is greater than zero.");
  }

  const primarySkillLookup = new Map(
    options.primary_skills.map((item) => [item.value.toLowerCase(), item.value]),
  );
  const primarySkills: SkillRating[] = [];
  const seenPrimarySkills = new Set<string>();
  for (const rawSkill of form.primary_skills) {
    const skillName = String(rawSkill.skill ?? "").trim();
    if (!skillName) continue;
    const canonical = primarySkillLookup.get(skillName.toLowerCase()) ?? skillName;
    const dedupeKey = canonical.toLowerCase();
    if (!seenPrimarySkills.has(dedupeKey)) {
      seenPrimarySkills.add(dedupeKey);
      primarySkills.push({ ...rawSkill, skill: canonical });
    }
  }
  if (skillsRequired && !primarySkills.length) {
    throw new Error("At least one primary skill is required.");
  }
  if (skillsRequired && !form.secondary_skills.some((item) => String(item.skill ?? "").trim())) {
    throw new Error("At least one secondary skill is required.");
  }
  const missingSelfRating = [...form.primary_skills, ...form.secondary_skills].filter(
    (item) => {
      if (!String(item.skill ?? "").trim()) return false;
      const rating = Number(item.self_rating);
      return !Number.isFinite(rating) || rating < 1 || rating > 5;
    }
  );
  if (missingSelfRating.length) {
    throw new Error("Each skill must have a self rating between 1 and 5.");
  }

  const withNumericRatings = (skills: SkillRating[]) =>
    skills
      .filter((item) => String(item.skill ?? "").trim())
      .map((item) => ({
        ...item,
        skill: String(item.skill).trim(),
        self_rating: Number(item.self_rating),
      }));

  const resumeShareLink = form.resume_share_link.trim();
  const resumeLinkError = validateResumeShareLink(resumeShareLink);
  if (resumeLinkError) throw new Error(resumeLinkError);

  const emergencyNumber = form.emergency_contact_number.trim();
  if (emergencyNumber) {
    const digits = digitsOnly(emergencyNumber);
    if (digits.length < 7 || digits.length > 15) {
      throw new Error("Enter a valid emergency contact number (7-15 digits).");
    }
  }

  if (!files.profile_photo) throw new Error("Please upload profile photo.");
  if (!files.aadhaar) throw new Error("Please upload Aadhaar.");
  if (!files.pan_card) throw new Error("Please upload PAN card.");

  if (files.profile_photo.type && !files.profile_photo.type.startsWith("image/")) {
    throw new Error("Profile photo must be an image file (jpg/png/webp).");
  }

  const selectedFiles: Array<[string, File]> = [];
  for (const [key, val] of Object.entries(files)) {
    if (val) selectedFiles.push([key, val as File]);
  }
  for (const [key, file] of selectedFiles) {
    if (file.size > MAX_ONBOARD_FILE_BYTES) {
      throw new Error(`${key.replaceAll("_", " ")} exceeds 10 MB. Please upload a smaller file.`);
    }
  }
  const totalBytes = selectedFiles.reduce((sum, [, file]) => sum + file.size, 0);
  if (totalBytes > MAX_ONBOARD_TOTAL_BYTES) {
    throw new Error("Total upload size exceeds 40 MB. Compress files and retry.");
  }

  const userData: Record<string, unknown> = {
    email,
    personal_email: personalEmail,
    name: legalName,
    phone_number: apiPhoneNumber,
    resume_share_link: resumeShareLink,
    date_of_birth: dateOfBirth,
  };

  if (yoeValue !== null)       userData.yoe = yoeValue;
  userData.yoe_months = yoeMonthsValue;
  if (experience) userData.experience = experience;

  userData.primary_skills = withNumericRatings(primarySkills);
  userData.secondary_skills = withNumericRatings(form.secondary_skills);
  if (form.local_address.trim()) userData.local_address = form.local_address.trim();
  if (form.permanent_address.trim()) userData.permanent_address = form.permanent_address.trim();
  if (form.gender) userData.gender = form.gender;
  if (form.marital_status) userData.marital_status = form.marital_status;
  if (form.blood_group) userData.blood_group = form.blood_group;
  if (form.emergency_contact_name.trim()) {
    userData.emergency_contact_name = form.emergency_contact_name.trim();
  }
  if (emergencyNumber) userData.emergency_contact_number = emergencyNumber;

  const fd = new FormData();
  fd.append("user_data", JSON.stringify(userData));

  for (const [key, file] of Object.entries(files)) {
    if (key === "salary_slips") {
      if (file) fd.append("salary_slips", file as File);
      continue;
    }
    if (!file) continue;
    fd.append(key, file as File);
  }

  return fd;
}
