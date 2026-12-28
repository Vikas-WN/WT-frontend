import { PORTAL_ROLE_SELECT_OPTIONS } from "@/utils/roles";
import { parseApiDate } from "@/utils/apiDate";
import { designationLengthError, isValidPersonName } from "@/utils/dashboard/validation";
import type { OnboardFormState } from "@/utils/onboardFormState";

/** Checks HR's new-hire form and returns the cleaned values. Throws the first problem, in words for HR. */
export function validateOnboardForm(
  form: OnboardFormState,
  internBandId: number,
  ctx?: {
    designationLoading?: boolean;
    designationOptionsCount?: number;
    /** Designations the role must be one of (existing for the band + department, or just added by HR). */
    knownDesignations?: string[];
  }
) {
  const empId = form.emp_id.trim();
  const email = form.email.trim().toLowerCase();
  const name = form.name.trim();
  const department = form.department.trim();
  const role = form.role.trim();
  const reportingManagerId = Number(form.reporting_manager_id);

  if (!empId) throw new Error("Employee ID is required.");
  if (empId.length > 50) throw new Error("Employee ID must be at most 50 characters.");
  if (!/^[A-Za-z0-9]+$/.test(empId)) {
    throw new Error("Employee ID must contain only letters and numbers (no spaces or special characters).");
  }
  if (!email || !name) throw new Error("Work Email and Name are required.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error("Please enter a valid Work Email.");
  }
  if (!isValidPersonName(name)) {
    throw new Error("Name should be 2–120 characters and contain letters (and spaces) only.");
  }
  if (!form.user_type) throw new Error("User Type is required.");
  const portalRole = form.portal_role.trim();
  if (!portalRole) throw new Error("Portal Role is required.");
  const allowedPortalRoles = new Set(
    PORTAL_ROLE_SELECT_OPTIONS.map((option) => option.value)
  );
  if (!allowedPortalRoles.has(portalRole as (typeof PORTAL_ROLE_SELECT_OPTIONS)[number]["value"])) {
    throw new Error("Please select a valid Portal Role.");
  }
  if (!department) throw new Error("Department is required.");

  // Phone number is a personal detail the employee enters themselves (self-service
  // onboarding / Personal > Profile), so it is intentionally not collected here.

  const isConsultant = form.user_type === "CONSULTANT";
  const bandId =
    form.user_type === "INTERN"
      ? internBandId
      : isConsultant
        ? null
        : Number(form.band_id);
  if (!isConsultant && (!Number.isFinite(bandId) || Number(bandId) <= 0)) {
    throw new Error("Please select a valid Band.");
  }

  if (!form.work_mode) throw new Error("Work Mode is required.");
  if (!form.work_location_type) throw new Error("Work Location is required.");
  if (!form.category) throw new Error("Category is required.");
  if (!Number.isFinite(reportingManagerId) || reportingManagerId <= 0) {
    throw new Error("Reporting Manager is required.");
  }

  if (form.user_type === "INTERN") {
    if (!form.doi.trim()) throw new Error("Date of Internship is required for interns.");
    if (!parseApiDate(form.doi)) {
      throw new Error("Please enter a valid internship date in DD/MM/YYYY format.");
    }
    const durationRaw = form.internship_duration.trim();
    if (!durationRaw) {
      throw new Error("Internship Duration is required for interns.");
    }
    if (!/^\d+$/.test(durationRaw)) {
      throw new Error("Internship Duration must be a whole number. Only numeric values are allowed.");
    }
    const durationMonths = Number(durationRaw);
    if (durationMonths < 1 || durationMonths > 60) {
      throw new Error("Please enter a valid internship duration in months (1–60).");
    }
  } else if (!form.doj.trim()) {
    throw new Error("Date of Joining is required.");
  } else if (!parseApiDate(form.doj)) {
    throw new Error("Please enter a valid date of joining in DD/MM/YYYY format.");
  }

  if (ctx?.designationLoading) {
    throw new Error("Designations are still loading. Please wait a moment.");
  }
  // Consultants pick from designations that already exist on the department's bands; everyone else can
  // have a new designation added from the field itself.
  if (isConsultant && ctx?.designationOptionsCount === 0) {
    throw new Error(
      "No designation is configured for the selected department yet. Add one by onboarding a full-time " +
        "employee in this department first, or choose a different department."
    );
  }
  if (!role) throw new Error("Designation is required.");
  const designationError = designationLengthError(role);
  if (designationError) throw new Error(designationError);
  if (
    !isConsultant &&
    ctx?.knownDesignations &&
    !ctx.knownDesignations.some((known) => known.toLowerCase() === role.toLowerCase())
  ) {
    throw new Error(
      `"${role}" is not a designation yet. Pick one from the list, or choose "Add "${role}" as new designation".`
    );
  }

  return {
    empId,
    email,
    name,
    department,
    role,
    bandId,
    reportingManagerId,
    portalRole,
  };
}
