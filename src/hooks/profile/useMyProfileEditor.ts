"use client";

import { useEffect, useMemo, useState } from "react";

import { resolveProfilePhotoSrc } from "@/components/dashboard/ui/profile";
import { MY_PROFILE_COPY } from "@/constants/myProfile";
import { useOnboardOptions } from "@/hooks/useOnboardOptions";
import { hrmsService } from "@/services/hrms.service";
import type { SkillRating } from "@/types/onboard";
import { pickProfileField } from "@/utils/employeeDirectory";
import { FALLBACK_ONBOARD_OPTIONS } from "@/utils/onboardFormOptions";
import { splitPhoneNumber } from "@/utils/phoneCountries";
import type { SelfProfileFormState } from "@/utils/profileFormState";
import { buildSelfProfileRequest, hasPriorExperience, type SelfProfileFiles } from "@/utils/selfProfileRequest";

type Profile = Record<string, unknown>;
const NO_FILES: SelfProfileFiles = { reliving_letter: null, salary_slips: null };

function toSkillRatings(raw: unknown): SkillRating[] {
  if (!Array.isArray(raw)) return [];
  return raw.flatMap((item: unknown): SkillRating[] => {
    if (!item || typeof item !== "object") {
      const skill = String(item ?? "").trim();
      return skill ? [{ skill, self_rating: 3, webknot_rating: null } as SkillRating] : [];
    }
    const row = item as Profile;
    const skill = String(row.skill ?? "").trim();
    if (!skill) return [];
    const self = Number(row.self_rating ?? row.selfRating ?? row.rating ?? 3);
    const webknot = row.webknot_rating ?? row.webknotRating;
    return [{ skill, self_rating: Number.isFinite(self) ? self : 3, webknot_rating: webknot == null || webknot === "" ? null : Number(webknot) } as SkillRating];
  });
}

function toForm(profile: Profile): SelfProfileFormState {
  const pick = (...keys: string[]) => String(pickProfileField(profile, keys) ?? "").trim();
  const phone = String(profile.phone_number ?? profile.phoneNumber ?? "").trim();
  const { countryIso, nationalNumber } = phone ? splitPhoneNumber(phone) : { countryIso: "", nationalNumber: "" };
  return {
    phone_country: countryIso,
    phone_number: nationalNumber,
    primary_skills: toSkillRatings(profile.primary_skills ?? profile.primarySkills),
    secondary_skills: toSkillRatings(profile.secondary_skills ?? profile.secondarySkills),
    yoe: String(profile.yoe ?? "").trim(),
    yoe_months: String(profile.yoe_months ?? profile.yoeMonths ?? "").trim(),
    experience_summary: pick("experience", "experience_summary", "experienceSummary"),
    date_of_birth: pick("date_of_birth", "dob", "dateOfBirth"),
    local_address: pick("local_address", "localAddress", "current_address", "currentAddress"),
    permanent_address: pick("permanent_address", "permanentAddress"),
    gender: pick("gender").toUpperCase(),
    marital_status: pick("marital_status", "maritalStatus").toUpperCase(),
    blood_group: pick("blood_group", "bloodGroup").toUpperCase(),
    emergency_contact_name: pick("emergency_contact_name", "emergencyContactName"),
    emergency_contact_number: pick("emergency_contact_number", "emergencyContactNumber"),
  };
}

const fileName = (value: unknown) => String(value ?? "").trim().split("/").pop() ?? "";

function storedSlips(profile: Profile): string {
  const urls = profile.salary_slip_urls ?? profile.salarySlipUrls;
  const list: unknown[] = Array.isArray(urls) ? urls : [];
  if (!list.length) return "";
  return list.length > 1 ? `${fileName(list[0])} (+${list.length - 1} more)` : fileName(list[0]);
}

/** A person's edits to their own profile: the draft, the files and saving. */
export function useMyProfileEditor({ profile, runAction, reload }: {
  profile: Profile | null | undefined;
  runAction: (label: string, action: () => Promise<void>) => Promise<void>;
  reload: () => Promise<unknown>;
}) {
  // The unsaved draft (null while reading) and the files picked but not sent yet.
  const [form, setForm] = useState<SelfProfileFormState | null>(null);
  const [files, setFiles] = useState<SelfProfileFiles>(NO_FILES);
  const [photo, setPhoto] = useState<File | null>(null);
  const { data: options } = useOnboardOptions();

  const pickedPreview = useMemo(() => (photo ? URL.createObjectURL(photo) : ""), [photo]);
  // Gives the browser back the memory of a picture that is no longer shown.
  useEffect(() => {
    if (!pickedPreview) return;
    return () => URL.revokeObjectURL(pickedPreview);
  }, [pickedPreview]);

  const stored = {
    photo: photo?.name ?? fileName(profile?.profile_photo ?? profile?.profilePhoto),
    relievingLetter: files.reliving_letter?.name ?? fileName(profile?.relieving_letter_url ?? profile?.relievingLetterUrl),
    salarySlips: files.salary_slips?.name ?? storedSlips(profile ?? {}),
  };

  const close = () => {
    setForm(null);
    setFiles(NO_FILES);
    setPhoto(null);
  };

  const choices = <K extends keyof typeof FALLBACK_ONBOARD_OPTIONS>(key: K) => (options?.[key]?.length ? options[key] : FALLBACK_ONBOARD_OPTIONS[key]);

  return {
    form,
    patch: (changes: Partial<SelfProfileFormState>) => setForm((prev) => (prev ? { ...prev, ...changes } : prev)),
    open: () => {
      setFiles(NO_FILES);
      setPhoto(null);
      setForm(toForm(profile ?? {}));
    },
    close,
    save: () => {
      if (!form) return;
      void runAction(MY_PROFILE_COPY.action, async () => {
        await hrmsService.updateMyProfile(buildSelfProfileRequest({ form, files, photo, stored, profile }));
        close();
        await reload();
      });
    },
    savePhoto: (file: File) => {
      void runAction(MY_PROFILE_COPY.action, async () => {
        const body = new FormData();
        body.append("body", "{}");
        body.append("profilePic", file);
        await hrmsService.updateMyProfile(body);
        await reload();
      });
    },
    setPhoto,
    setFile: (key: keyof SelfProfileFiles, file: File | null) => setFiles((prev) => ({ ...prev, [key]: file })),
    stored,
    photoPreview: pickedPreview || resolveProfilePhotoSrc(profile) || "",
    needsPriorDocs: form ? hasPriorExperience(form) : false,
    primarySkills: choices("primary_skills"),
    secondarySkills: choices("secondary_skills"),
    genders: choices("genders"),
    maritalStatuses: choices("marital_statuses"),
    bloodGroups: choices("blood_groups"),
  };
}

export type MyProfileEditor = ReturnType<typeof useMyProfileEditor>;
