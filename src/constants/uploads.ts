export const UPLOADS_COPY = {
  title: "Bulk imports",
  description: "Add or change many records with one file. Nothing is saved until you confirm.",
  noAccess: "Bulk imports are open to HR and admins only.",
  types: "What to import",
  adminOnly: "Admin only",
  template: { title: "Get the template", csv: "CSV template", pdf: "PDF guide", columns: "Columns and requirements", hint: "Only the headings are in it. Dates can be YYYY-MM-DD or DD/MM/YYYY." },
  file: { title: "Choose your file", drop: "Choose a file or drop it here", reading: "Checking file…", limits: "CSV or XLSX, up to 5 MB and 5,000 rows. Only the first worksheet is read.", label: "Choose import file" },
  check: { title: "Check the rows", waiting: "The rows show up here once a file is chosen. Nothing is sent yet.", fix: "Fix these in your file and choose it again.", download: "Download all issues", first: "The first 10 rows. Every row was checked.", more: "Download the list for all issues." },
  import: { title: "Import", acknowledge: "I have reviewed these records and how they are updated, and I may import this data.", action: "Review import", busy: "Importing… Keep this page open.", confirm: "Import rows" },
  resultHint: "Some rows can be accepted and others refused. Read this before you try again, and don't import rows that were created a second time.",
} as const;

export const UPLOAD_TABS = [
  { value: "imports", label: "Bulk imports" },
  { value: "manage", label: "Manage data" },
] as const;

export const MASTERS_COPY = {
  title: "Data management",
  description: "The lists and settings the rest of WebTrak is built on.",
  noAccess: "Data management is open to HR and admins only.",
  rail: "Data management area",
  imports: "Bulk imports",
  organizationHint: "Each area has its own editor and approval steps. Bands and departments come from the organization service and can't be edited here; job designations are added during onboarding.",
} as const;

export const MASTER_SECTIONS = [
  { value: "organization", label: "All areas" },
  { value: "kpis", label: "KPI definitions" },
  { value: "values", label: "Values" },
  { value: "certifications", label: "Certifications" },
  { value: "windows", label: "Review windows" },
  { value: "access", label: "Additional access" },
] as const;
export type MasterSection = (typeof MASTER_SECTIONS)[number]["value"];
