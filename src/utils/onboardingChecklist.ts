import type { SkillRating } from "@/types/onboard";

type ChecklistFormShape = {
  personal_email: string;
  full_name: string;
  phone_country: string;
  phone_number: string;
  date_of_birth: string;
  yoe: string;
  experience: string;
  primary_skills: SkillRating[];
  secondary_skills: SkillRating[];
  resume_share_link: string;
};

type ChecklistFilesShape = {
  profile_photo: File | null;
  aadhaar: File | null;
  pan_card: File | null;
};

export type ChecklistItem = {
  label: string;
  done: boolean;
};

/** Purely derived from current form/file state — no persistence needed, this
 *  just reflects what's filled in right now so the employee has a sense of
 *  progress on what would otherwise look like one long, undifferentiated form. */
export function computeOnboardingChecklist(
  form: ChecklistFormShape,
  files: ChecklistFilesShape,
  priorEmploymentDocsRequired: boolean
): ChecklistItem[] {
  const items: ChecklistItem[] = [
    { label: "Personal details", done: Boolean(form.personal_email.trim() && form.full_name.trim()) },
    {
      label: "Phone number",
      done: Boolean(form.phone_country.trim() && form.phone_number.trim()),
    },
    { label: "Date of birth", done: Boolean(form.date_of_birth.trim()) },
    { label: "Years of experience", done: Boolean(form.yoe.trim()) },
  ];
  if (priorEmploymentDocsRequired) {
    items.push({ label: "Experience summary", done: Boolean(form.experience.trim()) });
  }
  items.push(
    { label: "Primary skills", done: form.primary_skills.length > 0 },
    { label: "Secondary skills", done: form.secondary_skills.length > 0 },
    { label: "Resume link", done: Boolean(form.resume_share_link.trim()) },
    { label: "Profile photo", done: Boolean(files.profile_photo) },
    { label: "Aadhaar", done: Boolean(files.aadhaar) },
    { label: "PAN card", done: Boolean(files.pan_card) }
  );
  return items;
}
