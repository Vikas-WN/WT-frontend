type Row = Record<string, unknown>;

export type BgvPerson = { emp_id: string; name: string; email: string; role: string; level: string };

export type BgvFormState = {
  consent_form_signed: string;
  identity: string;
  employment: string;
  reference: string;
  mail_id: string;
  onboarding_form: string;
  overall_status: string;
  remarks: string;
};

const text = (value: unknown, fallback = "") => String(value ?? "").trim() || fallback;

/** The people who can have a record, once each, ordered by employee ID. */
export function toBgvPeople(rows: Row[]): BgvPerson[] {
  const people = new Map<string, BgvPerson>();
  for (const row of rows) {
    const emp_id = text(row.emp_id ?? row.empId);
    if (!emp_id) continue;
    people.set(emp_id.toLowerCase(), {
      emp_id,
      name: text(row.name, "—"),
      email: text(row.email),
      role: text(row.role ?? row.designation ?? row.band_role, "—"),
      level: text(row.band_name ?? row.band ?? row.band_id, "—"),
    });
  }
  return [...people.values()].sort((a, b) => a.emp_id.localeCompare(b.emp_id));
}

/** The form for a saved record, or an empty one that only knows the person's email. */
export function toBgvForm(record: Row | null, email: string): BgvFormState {
  if (!record) {
    return { consent_form_signed: "", identity: "", employment: "", reference: "", mail_id: email, onboarding_form: "", overall_status: "", remarks: "" };
  }
  return {
    consent_form_signed: record.consent_form_signed ? "YES" : "NO",
    identity: text(record.identity),
    employment: text(record.employment_status, "N/A"),
    reference: text(record.reference_status, "N/A"),
    mail_id: text(record.mail_id ?? record.mail_id_verified, email),
    onboarding_form: text(record.onboarding_form_status, "PENDING"),
    overall_status: text(record.overall_status, "IN_PROGRESS"),
    remarks: text(record.remarks),
  };
}

export function toBgvPayload(form: BgvFormState) {
  return {
    consent_form_signed: form.consent_form_signed === "YES",
    identity: form.identity.trim(),
    employment_status: form.employment.trim().toUpperCase(),
    reference_status: form.reference.trim().toUpperCase(),
    mail_id_verified: form.mail_id.trim(),
    onboarding_form_status: form.onboarding_form.trim().toUpperCase(),
    overall_status: form.overall_status.trim().toUpperCase(),
    remarks: form.remarks.trim() || undefined,
  };
}
