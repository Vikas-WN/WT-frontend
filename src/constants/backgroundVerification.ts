export const BGV_CASE_COPY = {
  title: "Background verification",
  description: "Record and review where each person's checks stand.",
  person: "Employee",
  choose: "Select employee",
  noPeople: "No employees found",
  loadingPeople: "Loading employees…",
  peopleFailed: "We couldn't load the employees",
  start: "Choose an employee to see their checks",
  noRecord: "No verification record yet. Fill in the checks and save to start one.",
  recordFailed: "We couldn't load this record",
  failedHint: "Check your connection and try again.",
  retry: "Try again",
  noAccess: "You can't open this page",
  noAccessHint: "Background verification is available to HR and Admin only.",
  save: "Save verification",
  saving: "Saving…",
  action: "Save BGV record",
} as const;

export const BGV_CONSENT_OPTIONS = ["YES", "NO"];
export const BGV_ONBOARDING_OPTIONS = ["FILLED", "PENDING"];

/** The choices that must be made before a record can be saved, in the order they are asked. */
export const BGV_REQUIRED = [
  ["consent_form_signed", "Please select consent form status."],
  ["employment", "Please select employment status."],
  ["reference", "Please select reference status."],
  ["onboarding_form", "Please select onboarding form status."],
  ["overall_status", "Please select overall status."],
] as const;

export const BGV_CASE_KEYS = {
  people: ["bgv", "people"],
  record: (empId: string) => ["bgv", "record", empId],
} as const;
