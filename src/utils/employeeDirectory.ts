import { formatSecondarySkillsForProfile } from "@/components/dashboard/ui/profile";
import type { OnboardListItem } from "@/types/onboard";
import { pickResumeShareLink } from "@/utils/employeeResume";
import { formatApiDateDisplay } from "@/utils/apiDate";
import { formatUserTypeLabel } from "@/utils/offboardingFormState";
import { formatPrimaryPortalRoleLabel, formatRoleDisplayValue, isSessionRoleValue, formatRoleLabel } from "@/utils/roles";
import {
  formatPhoneNumberForApi,
  splitPhoneNumber,
} from "@/utils/phoneCountries";
import { normalizeEmployeeStatusKey } from "@/utils/userStatus";

const GENDER_LABELS: Record<string, string> = {
  MALE: "Male",
  FEMALE: "Female",
  OTHER: "Other",
  PREFER_NOT_TO_SAY: "Prefer not to say",
};

function formatWorkModeLabel(value: unknown): string {
  const normalized = String(value ?? "").trim().toUpperCase();
  if (!normalized) return "—";
  if (normalized === "HYBRID") return "Hybrid";
  if (normalized === "OFFICE") return "Office";
  if (normalized === "REMOTE") return "Remote";
  if (normalized === "ONSITE" || normalized === "ON_SITE") return "Onsite";
  // Acronyms stay fully upper-cased regardless of how they are stored.
  if (normalized === "WFO" || normalized === "WFH") return normalized;
  return String(value ?? "").trim() || "—";
}

function formatWorkLocationLabel(value: unknown): string {
  const normalized = String(value ?? "").trim().toUpperCase();
  if (!normalized) return "—";
  if (normalized === "REMOTE") return "Remote";
  if (normalized === "ONSITE" || normalized === "ON_SITE") return "Onsite";
  return String(value ?? "").trim() || "—";
}

function formatCategoryLabel(value: unknown): string {
  const normalized = String(value ?? "").trim().toUpperCase();
  if (!normalized) return "—";
  if (normalized === "DELIVERY") return "Delivery";
  if (normalized === "NON_DELIVERY" || normalized === "NONDELIVERY") return "Non-Delivery";
  return String(value ?? "").trim() || "—";
}

function formatBandForProfile(profile: Record<string, unknown>): string {
  const label = pickProfileField(profile, ["band_name", "bandName", "band"]);
  if (label != null) {
    const text = String(label).trim();
    if (text && !/^\d+$/.test(text)) return text;
  }
  const bandId = pickProfileField(profile, ["band_id", "bandId"]);
  return bandId != null ? `Band ${String(bandId).trim()}` : "—";
}

function formatReportingManagerForProfile(profile: Record<string, unknown>): string {
  const manager = pickProfileField(profile, [
    "reporting_manager",
    "reportingManager",
    "manager_name",
    "managerName",
    "manager",
  ]);
  return manager != null ? String(manager).trim() || "—" : "—";
}

function isInternProfile(profile: Record<string, unknown>): boolean {
  return String(pickProfileField(profile, ["user_type", "userType"]) ?? "")
    .trim()
    .toUpperCase() === "INTERN";
}

function isConsultantProfile(profile: Record<string, unknown>): boolean {
  return String(pickProfileField(profile, ["user_type", "userType"]) ?? "")
    .trim()
    .toUpperCase()
    .replace(/[\s\-_]/g, "") === "CONSULTANT";
}

function formatDirectoryDate(value: unknown): string {
  const s = String(value ?? "").trim();
  if (!s) return "—";
  return formatApiDateDisplay(s);
}

type OnboardRowInput = OnboardListItem | Record<string, unknown>;

function asOnboardRecord(row: OnboardRowInput): Record<string, unknown> {
  return row as Record<string, unknown>;
}

export function rowEmpId(row: Record<string, unknown>): string {
  return String(
    row.emp_id ?? row.empId ?? row.employee_id ?? row.employeeId ?? ""
  ).trim();
}

/** Stable list/react key — prefer emp id, fall back to email so invited rows still show. */
export function rowDirectoryKey(row: Record<string, unknown>): string {
  return rowEmpId(row) || rowEmail(row);
}

export function rowEmail(row: Record<string, unknown>): string {
  const direct = String(
    row.email ?? row.user_email ?? row.userEmail ?? row.employee_email ?? ""
  ).trim();
  if (direct) {
    return direct.toLowerCase().startsWith("email:") ? direct.slice(6).trim() : direct;
  }
  const name = String(row.name ?? "").trim();
  const fromName = name.match(/\(([^()@\s]+@[^()@\s]+\.[^()@\s]+)\)\s*$/)?.[1];
  return fromName?.trim() ?? "";
}

export function cleanEmployeeName(row: Record<string, unknown>): string {
  const raw = String(row.name ?? "Employee").trim();
  return raw.replace(/\s*\([^()@\s]+@[^()@\s]+\.[^()@\s]+\)\s*$/, "").trim() || raw || "Employee";
}

/** Employee role from profile API (`role` field, e.g., UI Developer). */
export function pickEmployeeRole(profile: Record<string, unknown>): string {
  const raw = String(pickProfileField(profile, ["role"]) ?? "").trim();
  if (!raw) return "";
  if (isSessionRoleValue(raw)) return formatRoleLabel(raw);
  return raw;
}

/** True when the profile has an assigned band (name or id). */
export function hasAssignedBand(profile: Record<string, unknown>): boolean {
  return formatBandForProfile(profile) !== "—";
}

/**
 * Designation for profile display. For band-dependent user types (non-consultant),
 * hide designation when no band is assigned, so orphan role values are not shown.
 */
export function pickDesignationForDisplay(profile: Record<string, unknown>): string {
  if (!isConsultantProfile(profile) && !hasAssignedBand(profile)) {
    return "";
  }
  return pickEmployeeRole(profile);
}

/** @deprecated Use pickEmployeeRole — kept for existing imports. */
export function pickDesignation(profile: Record<string, unknown>): string {
  return pickEmployeeRole(profile);
}

export function pickProfileField(profile: Record<string, unknown>, keys: string[]): unknown {
  for (const key of keys) {
    const value = profile[key];
    if (value === null || value === undefined) continue;
    if (typeof value === "string" && !value.trim()) continue;
    return value;
  }
  return undefined;
}

function normalizeStatusLabel(value: unknown): string {
  const normalized = String(value ?? "").trim().toUpperCase();
  if (!normalized) return "—";
  return normalized;
}

export function formatYoeDisplay(value: unknown): string {
  if (value === null || value === undefined) return "—";
  const text = String(value).trim();
  if (!text) return "—";

  // API "years + months" form, e.g. "3Y 6M" / "3Y 0M" / "0Y 8M".
  const yearMonth = /^(\d+)\s*y\s*(\d+)\s*m$/i.exec(text.replace(/\s+/g, " "));
  if (yearMonth) {
    const years = Number(yearMonth[1]);
    const months = Number(yearMonth[2]);
    const parts: string[] = [];
    if (years > 0 || months === 0) {
      parts.push(`${years} year${years === 1 ? "" : "s"}`);
    }
    if (months > 0) {
      parts.push(`${months} month${months === 1 ? "" : "s"}`);
    }
    return parts.join(" ");
  }

  if (/year/i.test(text)) return text;
  const num = Number(text);
  if (!Number.isNaN(num) && Number.isFinite(num)) {
    return `${num} year${num === 1 ? "" : "s"}`;
  }
  return text;
}

export function extractSkillNames(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const names: string[] = [];
  for (const item of raw) {
    if (item && typeof item === "object") {
      const skill = String(
        (item as Record<string, unknown>).skill ??
          (item as Record<string, unknown>).name ??
          ""
      ).trim();
      if (skill) names.push(skill);
      continue;
    }
    const text = String(item ?? "").trim();
    if (text) names.push(text);
  }
  return names;
}

export function rowHasSkill(raw: unknown, skillFilter: string): boolean {
  const needle = skillFilter.trim().toLowerCase();
  if (!needle) return true;
  return extractSkillNames(raw).some((skill) => skill.toLowerCase() === needle);
}

export function formatProfileDisplayValue(value: unknown): string {
  if (value === null || value === undefined) return "—";
  if (Array.isArray(value)) {
    const parts = value
      .map((item) => {
        if (item && typeof item === "object") {
          const rec = item as Record<string, unknown>;
          const skill = String(rec.skill ?? rec.name ?? "").trim();
          const selfRating = rec.self_rating ?? rec.selfRating ?? rec.rating ?? rec.level;
          const webknotRating = rec.webknot_rating ?? rec.webknotRating;
          if (!skill) return "";
          let ratingStr = "";
          if (webknotRating !== undefined && webknotRating !== null && String(webknotRating).trim() !== "") {
            ratingStr = ` (Self: ${selfRating}/5, WK: ${webknotRating}/5)`;
          } else if (selfRating !== undefined && String(selfRating).trim() !== "") {
            ratingStr = ` (Self: ${selfRating}/5)`;
          }
          return `${skill}${ratingStr}`;
        }
        const text = String(item ?? "").trim();
        return text ? formatRoleDisplayValue(text) : "";
      })
      .filter(Boolean);
    return parts.length ? parts.join(", ") : "—";
  }
  const text = String(value).trim();
  if (!text) return "—";
  return formatRoleDisplayValue(text);
}

export function formatPrimarySkills(profile: Record<string, unknown>): string {
  const raw = pickProfileField(profile, ["primary_skills", "primarySkills"]);
  if (Array.isArray(raw)) return formatProfileDisplayValue(raw);
  return formatProfileDisplayValue(raw);
}

export function formatSecondarySkills(profile: Record<string, unknown>): string {
  return formatSecondarySkillsForProfile(profile);
}

export function onboardRowToListRow(row: OnboardRowInput): Record<string, string> {
  const record = asOnboardRecord(row);
  const isOnline = rowIsOnline(record);
  return {
    emp_id: rowEmpId(record) || "—",
    name: cleanEmployeeName(record),
    email: rowEmail(record) || "—",
    personal_email:
      String(record.personal_email ?? record.personalEmail ?? "").trim() || "—",
    department: String(record.department ?? "").trim() || "—",
    role: String(record.role ?? "").trim() || "—",
    portal_role: formatPrimaryPortalRoleLabel(record.portal_roles ?? record.portalRoles),
    band: isConsultantProfile(record)
      ? "—"
      : String(record.band ?? record.band_name ?? record.bandName ?? "").trim() || "—",
    date_of_joining: formatDirectoryDate(
      record.date_of_joining
      ?? record.doj
      ?? record.joining_date
      ?? record.joiningDate
      ?? record.dateOfJoining
    ),
    date_of_birth: formatDirectoryDate(record.date_of_birth ?? record.dob),
    status: normalizeStatusLabel(record.user_status ?? record.userStatus ?? record.status),
    user_type: formatUserTypeLabel(String(record.user_type ?? record.userType ?? "")),
    work_mode: formatWorkModeLabel(record.work_mode ?? record.workMode),
    work_location: String(
      record.work_location ?? record.work_location_type ?? record.workLocationType ?? ""
    ).trim() || "—",
    phone_number: String(record.phone_number ?? record.phoneNumber ?? "").trim() || "—",
    yoe: formatYoeDisplay(record.yoe ?? record.years_of_experience ?? record.experience),
    primary_skills: formatPrimarySkills(record),
    secondary_skills: formatSecondarySkills(record),
    is_online: isOnline ? "online" : "offline",
  };
}

export function rowIsOnline(record: Record<string, unknown>): boolean {
  const explicitOnline = Boolean(record.is_online ?? record.isOnline);
  if (explicitOnline) return true;

  const lastSeenRaw = String(
    record.last_seen_at ?? record.lastSeenAt ?? ""
  ).trim();
  if (!lastSeenRaw) return false;

  const lastSeen = new Date(lastSeenRaw).getTime();
  if (isNaN(lastSeen)) return false;

  const now = Date.now();
  const fiveMinutes = 5 * 60 * 1000;
  return now - lastSeen <= fiveMinutes;
}

/** True when DOB month/day matches today (year ignored). */
export function rowIsBirthdayToday(record: Record<string, unknown>, today = new Date()): boolean {
  const raw = String(record.date_of_birth ?? record.dateOfBirth ?? record.dob ?? "").trim();
  if (!raw || raw === "—") return false;
  const match = raw.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!match) return false;
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (!month || !day) return false;
  return today.getMonth() + 1 === month && today.getDate() === day;
}

import { SkillRating } from "@/types/onboard";

export type EmployeeProfileEditForm = {
  name: string;
  email: string;
  /** Employee ID / GWID — HR/Admin editable. */
  emp_id: string;
  personal_email: string;
  phone_country?: string;
  phone_number: string;
  department: string;
  role: string;
  user_status: string;
  work_mode: string;
  work_location_type: string;
  band_id: string;
  /** Date of Joining — HR/Admin editable. dd/mm/yyyy. */
  doj: string;
  primary_skills: SkillRating[];
  secondary_skills: SkillRating[];
  /** Personal details — displayed read-only in the HR edit view (employee-managed). */
  local_address: string;
  permanent_address: string;
  gender: string;
  marital_status: string;
  blood_group: string;
  emergency_contact_name: string;
  emergency_contact_number: string;
  /** Required when transitioning status to Serving Notice Period. */
  resignation_date: string;
  last_working_day: string;
};

export function profileToEditForm(profile: Record<string, unknown>): EmployeeProfileEditForm {
  const primarySkillsRaw = pickProfileField(profile, ["primary_skills", "primarySkills"]) as Array<Record<string, unknown>> | undefined;
  const primarySkills: SkillRating[] = (primarySkillsRaw || []).map((item) => ({
    skill: String(item.skill ?? item.name ?? "").trim(),
    self_rating: Number(item.self_rating ?? item.rating ?? item.level ?? 3),
    webknot_rating: item.webknot_rating != null ? Number(item.webknot_rating) : undefined,
  })).filter(s => !!s.skill);

  const secondarySkillsRaw =
    (profile.secondary_skills as Array<Record<string, unknown>> | undefined) ??
    (profile.secondarySkills as Array<Record<string, unknown>> | undefined) ??
    [];

  const secondarySkills: SkillRating[] = secondarySkillsRaw.map((item) => ({
    skill: String(item.skill ?? item.name ?? "").trim(),
    self_rating: Number(item.self_rating ?? item.rating ?? item.level ?? 3),
    webknot_rating: item.webknot_rating != null ? Number(item.webknot_rating) : undefined,
  })).filter(s => !!s.skill);

  const rawPhone = String(
    pickProfileField(profile, ["phone_number", "phoneNumber"]) ?? ""
  ).trim();
  const phoneParts = rawPhone
    ? splitPhoneNumber(rawPhone)
    : { countryIso: "", nationalNumber: "" };

  return {
    name: String(pickProfileField(profile, ["name"]) ?? "").trim(),
    email: String(pickProfileField(profile, ["email"]) ?? "").trim(),
    emp_id: String(
      pickProfileField(profile, ["emp_id", "empId", "employee_id", "employeeId"]) ?? ""
    ).trim(),
    personal_email: String(pickProfileField(profile, ["personal_email"]) ?? "").trim(),
    phone_country: phoneParts.countryIso,
    phone_number: phoneParts.nationalNumber,
    department: String(pickProfileField(profile, ["department"]) ?? "").trim(),
    // Band-dependent designations: do not seed edit form with an orphan role when band is missing.
    role: (() => {
      const stored = String(pickProfileField(profile, ["role", "designation"]) ?? "").trim();
      if (!stored) return "";
      if (isConsultantProfile(profile)) return stored;
      if (!hasAssignedBand(profile)) return "";
      return stored;
    })(),
    user_status: normalizeEmployeeStatusKey(
      pickProfileField(profile, ["user_status", "status", "userStatus"])
    ),
    work_mode: String(pickProfileField(profile, ["work_mode", "workMode"]) ?? "").trim(),
    work_location_type: String(
      pickProfileField(profile, ["work_location_type", "workLocationType", "work_location"]) ?? ""
    ).trim(),
    band_id: String(
      pickProfileField(profile, ["band_id", "bandId"]) ?? ""
    ).trim(),
    doj: String(
      pickProfileField(profile, [
        "doj",
        "date_of_joining",
        "dateOfJoining",
        "joining_date",
        "joiningDate",
      ]) ?? ""
    ).trim(),
    primary_skills: primarySkills,
    secondary_skills: secondarySkills,
    local_address: String(
      pickProfileField(profile, ["local_address", "localAddress"]) ?? ""
    ),
    permanent_address: String(
      pickProfileField(profile, ["permanent_address", "permanentAddress"]) ?? ""
    ),
    gender: String(pickProfileField(profile, ["gender"]) ?? "").trim(),
    marital_status: String(
      pickProfileField(profile, ["marital_status", "maritalStatus"]) ?? ""
    ).trim(),
    blood_group: String(
      pickProfileField(profile, ["blood_group", "bloodGroup"]) ?? ""
    ).trim(),
    emergency_contact_name: String(
      pickProfileField(profile, ["emergency_contact_name", "emergencyContactName"]) ?? ""
    ),
    emergency_contact_number: String(
      pickProfileField(profile, ["emergency_contact_number", "emergencyContactNumber"]) ?? ""
    ),
    resignation_date: String(
      pickProfileField(profile, [
        "exit_interview_resignation_date",
        "resignation_date",
        "resignationDate",
      ]) ?? ""
    ).trim(),
    last_working_day: String(
      pickProfileField(profile, [
        "exit_interview_last_working_day",
        "last_working_day",
        "lastWorkingDay",
      ]) ?? ""
    ).trim(),
  };
}

export function editFormToUpdatePayload(
  form: EmployeeProfileEditForm,
  options?: { statusOnly?: boolean; omitBand?: boolean }
): Record<string, unknown> {
  const normalizedStatus =
    normalizeEmployeeStatusKey(form.user_status) || form.user_status.trim();
  if (options?.statusOnly) {
    return { user_status: normalizedStatus };
  }

  const payload: Record<string, unknown> = {
    name: form.name.trim(),
    email: form.email.trim().toLowerCase(),
    phone_number: form.phone_country
      ? formatPhoneNumberForApi(form.phone_country, form.phone_number)
      : null,
    department: form.department.trim(),
    role: form.role.trim(),
    user_status: normalizedStatus,
    work_mode: form.work_mode.trim(),
    work_location_type: form.work_location_type.trim(),
  };

  // Employee ID (GWID) — only send when actually set. Never blank out an
  // existing one by accident (e.g. a form seeded before the profile loaded).
  const empId = form.emp_id.trim();
  if (empId) {
    payload.emp_id = empId;
  }

  // Always send both skill lists, including empty ones — the backend only runs
  // its "at least one skill" requirement for Technical employees (Non-Tech
  // employees may save an empty list). Previously this only sent skills when
  // the form had at least one, so clearing every skill and saving silently kept
  // the old skills in the database (they were never actually sent), and a
  // Technical employee could be saved with no skills at all since the backend
  // never got a payload to validate against.
  payload.primary_skills = form.primary_skills;
  payload.secondary_skills = form.secondary_skills;

  // Date of Joining — only send when set (never blank out an existing DOJ).
  const doj = form.doj.trim();
  if (doj) {
    payload.doj = doj;
  }

  // Personal details (addresses, gender, marital status, blood group, emergency
  // contact) are employee-managed and intentionally NOT sent on an HR update.

  // Consultants do not use band — never send band_id (API rejects it).
  if (!options?.omitBand) {
    const bandId = form.band_id.trim();
    if (bandId) {
      const bandNum = Number(bandId);
      payload.band_id = Number.isFinite(bandNum) ? bandNum : bandId;
    }
  }

  // Personal email is employee-managed — never include it on HR directory updates.
  return payload;
}

export type UserTypeTransitionDisplayRow = {
  previousUserType: string;
  newUserType: string;
  effectiveDate: string;
  /** False for a future-dated transition the daily job has not applied yet. */
  isScheduled: boolean;
  status: "Scheduled" | "Applied";
};

export type ProfileDisplayEntry = {
  label: string;
  value: unknown;
  /** When set, render a clickable "resume" link instead of plain text. */
  resumeShareHref?: string | null;
  fullWidth?: boolean;
  /** When true, render value as a color-coded employee status badge. */
  asStatusBadge?: boolean;
  /** When true, render values in the structured table format. */
  asUserTypeHistoryTable?: boolean;
  /** When true, render skills array as a table with Skill, Self Rating, Webknot Rating columns. */
  asSkillsTable?: boolean;
  /** When true, render value in a read-only, internally-scrolling box (long free text like addresses). */
  asScrollableText?: boolean;
};

export type ProfileDisplaySection = {
  title: string;
  entries: ProfileDisplayEntry[];
};

function profileEntry(
  label: string,
  value: unknown,
  options?: {
    resumeShareHref?: string | null;
    fullWidth?: boolean;
    asStatusBadge?: boolean;
    asUserTypeHistoryTable?: boolean;
    asSkillsTable?: boolean;
    asScrollableText?: boolean;
  }
): ProfileDisplayEntry {
  return { label, value, ...options };
}

function formatUserTypeTransitionHistory(profile: Record<string, unknown>): UserTypeTransitionDisplayRow[] {
  const raw = profile.user_type_transitions ?? profile.userTypeTransitions;
  if (!Array.isArray(raw) || !raw.length) return [];

  const rows = raw.map((item) => {
    if(!item || typeof item !== "object") return null;

    const row = item as Record<string, unknown>;

    const previousUserType = formatUserTypeLabel(
        String(row.from_type ?? row.fromType ?? "")
    );

    const newUserType = formatUserTypeLabel(
        String(row.to_type ?? row.toType ?? "")
    );

    const effectiveDate = formatDirectoryDate(
        row.transition_date ?? row.transitionDate
    );

    if(
        !previousUserType ||
        previousUserType === "—" ||
        !newUserType ||
        newUserType === "—"
    ){
      return null;
    }

    // `applied` is false only for a future-dated transition the daily job has
    // not run yet. Missing (older payloads) → treat as an applied history row.
    const appliedRaw = row.applied ?? row.isApplied;
    const isScheduled = appliedRaw === false;

    return{
      previousUserType,
      newUserType,
      effectiveDate,
      isScheduled,
      status: isScheduled ? "Scheduled" : "Applied",
    } satisfies UserTypeTransitionDisplayRow;
  })
      .filter((row): row is UserTypeTransitionDisplayRow => row !== null);

  // Scheduled (pending) transitions first so HR sees an upcoming change up top;
  // applied rows keep the backend's newest-first order.
  return [
    ...rows.filter((row) => row.isScheduled),
    ...rows.filter((row) => !row.isScheduled),
  ];
}

/** PAN is stored as a document path — surface on-file status on profiles. */
function formatPanCardStatus(profile: Record<string, unknown>): string {
  const onFile = profile.pan_card_on_file ?? profile.panCardOnFile;
  if (onFile === true || onFile === "true" || onFile === 1) return "Uploaded";
  const raw = pickProfileField(profile, ["pan_card", "panCard"]);
  if (raw && String(raw).trim() && String(raw).trim() !== "—") return "Uploaded";
  return "Not uploaded";
}

/** Aadhar Card is stored as a document path - surface on-file status on profiles. */
function formatAadharCardStatus(profile: Record<string, unknown>): string {
  const onFile =
    profile.aadhaar_on_file ??
    profile.aadhaarOnFile ??
    profile.aadhar_card_on_file ??
    profile.aadharCardOnFile;
  if (onFile === true || onFile === "true" || onFile === 1) return "Uploaded";
  const raw = pickProfileField(profile, [
    "aadhaar",
    "aadhar_card",
    "aadharCard",
    "aadhaar_card",
    "aadhaarCard",
  ]);
  if (raw && String(raw).trim() && String(raw).trim() !== "—") return "Uploaded";
  return "Not uploaded";
}

/**
 * True when the free-text experience summary carries real content — not empty,
 * not "—", and not an all-zero "0Y 0M" / "0 years" placeholder.
 */
function isMeaningfulExperienceSummary(value: unknown): boolean {
  const text = String(value ?? "").trim();
  if (!text || text === "—") return false;
  const digits = text.match(/\d+/g);
  if (digits && digits.length > 0 && digits.every((d) => Number(d) === 0)) return false;
  return true;
}

/** Grouped profile fields for the HR employee directory profile view. */
export function buildGroupedProfileSections(
  profile: Record<string, unknown>,
  resumeShareHref?: string | null
): ProfileDisplaySection[] {
  const resumeHref =
    resumeShareHref !== undefined ? resumeShareHref : pickResumeShareLink(profile);

  const category =
    pickProfileField(profile, ["category"]) ??
    pickProfileField(profile, ["delivery_status", "deliveryStatus"]);

  const internProfile = isInternProfile(profile);
  const consultantProfile = isConsultantProfile(profile);

  const experienceSummaryRaw = pickProfileField(profile, [
    "experience",
    "experience_summary",
    "experienceSummary",
  ]);
  const experienceTotalRaw = pickProfileField(profile, [
    "total_experience",
    "totalExperience",
    "yoe",
    "years_of_experience",
    "yearsOfExperience",
  ]);
  // Prior experience exactly as entered on the onboarding / edit form. The API's
  // `total_experience` is prior experience PLUS tenure at Webknot, so showing it
  // under the "Years of Experience (excluding internship)" label meant the number
  // on the profile never matched what was just saved in that field, which read as
  // the update not being applied (BUG_ID_309). The computed total is still shown,
  // under its own label, alongside Webknot Experience.
  const priorYoeYears = pickProfileField(profile, ["yoe", "years_of_experience", "yearsOfExperience"]);
  const priorYoeMonths = pickProfileField(profile, ["yoe_months", "yoeMonths"]);
  const priorExperienceRaw =
    priorYoeYears === null || priorYoeYears === undefined || String(priorYoeYears).trim() === ""
      ? null
      : `${Number(priorYoeYears) || 0}Y ${Number(priorYoeMonths) || 0}M`;

  const information: ProfileDisplayEntry[] = [
    profileEntry("Name", cleanEmployeeName(profile) || pickProfileField(profile, ["name"])),
    profileEntry("Employee ID", pickProfileField(profile, ["emp_id", "empId", "employee_id"])),
    profileEntry(
      "Status",
      pickProfileField(profile, ["status", "user_status", "userStatus"]),
      { asStatusBadge: true }
    ),
    profileEntry("Work Email", pickProfileField(profile, ["email"])),
    profileEntry("Department", pickProfileField(profile, ["department"])),
    profileEntry("Designation / Role", pickDesignationForDisplay(profile) || null),
    ...(consultantProfile ? [] : [profileEntry("Band", formatBandForProfile(profile))]),
    profileEntry(
      "User Type",
      formatUserTypeLabel(String(pickProfileField(profile, ["user_type", "userType"]) ?? ""))
    ),
    profileEntry("User Type History", formatUserTypeTransitionHistory(profile), {
      fullWidth: true,
      asUserTypeHistoryTable: true,
    }),
    profileEntry("Category", formatCategoryLabel(category)),
    profileEntry(
      "Work Mode",
      formatWorkModeLabel(pickProfileField(profile, ["work_mode", "workMode"]))
    ),
    profileEntry(
      "Work Location",
      formatWorkLocationLabel(
        pickProfileField(profile, ["work_location", "work_location_type", "workLocationType"])
      )
    ),
    profileEntry("Reporting Manager", formatReportingManagerForProfile(profile)),
    ...(internProfile
      ? [
          profileEntry(
            "Date of Internship",
            formatDirectoryDate(
              pickProfileField(profile, ["doi", "date_of_internship", "dateOfInternship"])
            )
          ),
          profileEntry(
            "Internship Duration (Months)",
            pickProfileField(profile, ["internship_duration", "internshipDuration"])
          ),
        ]
      : [
          profileEntry(
            "Date of Joining",
            formatDirectoryDate(
              pickProfileField(profile, [
                "date_of_joining",
                "doj",
                "joining_date",
                "joiningDate",
                "dateOfJoining",
              ]) ??
                // Ex-interns converted to Full-time / Consultant before the DOJ
                // backfill: their internship start is the best available join date.
                pickProfileField(profile, ["doi", "date_of_internship", "dateOfInternship"])
            )
          ),
        ]),
    profileEntry("Primary Skills", pickProfileField(profile, ["primary_skills", "primarySkills"]), {
      asSkillsTable: true,
      fullWidth: true,
    }),
    profileEntry("Secondary Skills", pickProfileField(profile, ["secondary_skills", "secondarySkills"]), {
      asSkillsTable: true,
      fullWidth: true,
    }),
    profileEntry(
      "Webknot Experience",
      pickProfileField(profile, ["webknot_experience", "webknotExperience"])
    ),
    profileEntry(
      "Years of Experience (excluding internship)",
      // The value the employee/HR actually entered (prior experience, years +
      // months) — not the computed prior+Webknot total, which has its own row
      // below so both figures stay visible.
      formatYoeDisplay(priorExperienceRaw ?? experienceTotalRaw)
    ),
    profileEntry("Total Experience (including Webknot)", formatYoeDisplay(experienceTotalRaw)),
    // Show the Experience Summary whenever the employee actually has experience —
    // a written summary OR a non-zero total ("3Y 0M", "4Y 6M", …). Only hide it
    // when both are empty / all-zero ("0Y 0M").
    ...(isMeaningfulExperienceSummary(experienceSummaryRaw) ||
    isMeaningfulExperienceSummary(experienceTotalRaw)
      ? [
          profileEntry(
            "Experience Summary (excluding internship)",
            String(experienceSummaryRaw ?? "").trim() ||
              formatYoeDisplay(experienceTotalRaw),
            { fullWidth: true }
          ),
        ]
      : []),
  ];

  function formatGenderLabel(value: unknown): string {
    const normalized = String(value ?? "").trim().toUpperCase();
    if (!normalized) return "—";
    return GENDER_LABELS[normalized] ?? String(value).trim();
  }

  const personalInformation: ProfileDisplayEntry[] = [
    profileEntry("Personal Email", pickProfileField(profile, ["personal_email", "personalEmail"])),
    profileEntry("Phone Number", pickProfileField(profile, ["phone_number", "phoneNumber"])),
    profileEntry(
      "Date of Birth",
      formatDirectoryDate(pickProfileField(profile, ["date_of_birth", "dob", "dateOfBirth"]))
    ),
    profileEntry("Gender", formatGenderLabel(pickProfileField(profile, ["gender"]))),
    profileEntry("Marital Status", pickProfileField(profile, ["marital_status", "maritalStatus"])),
    profileEntry("Nationality", pickProfileField(profile, ["nationality"])),
    profileEntry("Local Address", pickProfileField(profile, ["local_address", "localAddress"]), {
      fullWidth: true,
      asScrollableText: true,
    }),
    profileEntry(
      "Permanent Address",
      pickProfileField(profile, ["permanent_address", "permanentAddress"]),
      { fullWidth: true, asScrollableText: true }
    ),
    profileEntry(
      "Emergency Contact",
      pickProfileField(profile, ["emergency_contact_name", "emergencyContactName"])
    ),
    profileEntry(
      "Emergency Number",
      pickProfileField(profile, ["emergency_contact_number", "emergencyContactNumber"])
    ),
    profileEntry("Blood Group", pickProfileField(profile, ["blood_group", "bloodGroup"])),
    profileEntry("PAN Card", formatPanCardStatus(profile)),
    profileEntry("Aadhar Card", formatAadharCardStatus(profile)),
    profileEntry("Resume Link", resumeHref ? "resume" : null, {
      resumeShareHref: resumeHref,
      fullWidth: true,
    }),
  ];

  return [
    { title: "Work Information", entries: information },
    { title: "Personal Information", entries: personalInformation },
  ];
}

const PROFILE_VIEW_WORK_LABELS = new Set([
  "Band",
  "Date of Joining",
  "Date of Internship",
  "Internship Duration (Months)",
  "Reporting Manager",
  "User Type",
  "User Type History",
  "Work Mode",
  "Work Location",
  "Category",
  "Primary Skills",
  "Secondary Skills",
  "Years of Experience (excluding internship)",
  "Experience Summary (excluding internship)",
  "Current Allocation",
]);

const PROFILE_VIEW_PERSONAL_LABELS = new Set([
  "Personal Email",
  "Gender",
  "Marital Status",
  "Local Address",
  "Permanent Address",
  "PAN Card",
  "Aadhar Card",
]);

const PROFILE_VIEW_LABEL_OVERRIDES: Record<string, string> = {
  "User Type": "Employment Type",
  "Local Address": "Current Address",
};

function filterProfileViewEntries(
  sectionTitle: string,
  entries: ProfileDisplayEntry[],
  options?: { includeDateOfBirth?: boolean }
): ProfileDisplayEntry[] {
  const allowed =
    sectionTitle === "Work Information"
      ? PROFILE_VIEW_WORK_LABELS
      : sectionTitle === "Personal Information"
        ? new Set([
            ...PROFILE_VIEW_PERSONAL_LABELS,
            ...(options?.includeDateOfBirth ? (["Date of Birth"] as const) : []),
          ])
        : null;
  if (!allowed) return entries;

  return entries
    .filter((entry) => allowed.has(entry.label))
    .map((entry) => ({
      ...entry,
      label: PROFILE_VIEW_LABEL_OVERRIDES[entry.label] ?? entry.label,
    }));
}

/** Profile sections for the directory profile view (omits header-duplicated fields). */
export function buildProfileViewSections(
  profile: Record<string, unknown>,
  resumeShareHref?: string | null,
  options?: {
    includeDateOfBirth?: boolean;
  }
): ProfileDisplaySection[] {
  return buildGroupedProfileSections(profile, resumeShareHref)
    .map((section) => ({
      ...section,
      entries: filterProfileViewEntries(section.title, section.entries, options),
    }));
}

/** @deprecated Prefer buildGroupedProfileSections for directory profile layout. */
export function buildProfileDisplayEntries(
  profile: Record<string, unknown>,
  resumeShareHref?: string | null
): ProfileDisplayEntry[] {
  return buildGroupedProfileSections(profile, resumeShareHref).flatMap(
    (section) => section.entries
  );
}
