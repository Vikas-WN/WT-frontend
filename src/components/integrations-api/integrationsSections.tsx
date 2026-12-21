import type { DocParam, DocStatus } from "@/components/api-docs/ParamsTable";

export type IntegrationsNavItem = {
  id: string;
  label: string;
  path?: string;
};

export type IntegrationsNavGroup = {
  title: string;
  items: IntegrationsNavItem[];
};

export type IntegrationsEndpoint = {
  method: "GET" | "POST" | "PUT" | "DELETE";
  path: string;
  description: string;
  scope?: string;
  queryParams?: { name: string; type: string; required: boolean; notes: string }[];
  headerParams?: DocParam[];
  bodyParams?: DocParam[];
  exampleRequest?: string;
  exampleResponse?: string;
  statusCodes?: DocStatus[];
};

export const INTEGRATIONS_BASE_PATH = "/api/v1/integrations";

// Placeholders resolved at render time from window.location.origin.
// {{ORIGIN}}   → window.location.origin
// {{BASE_URL}} → window.location.origin + /api/v1/integrations
export const INTEGRATIONS_ORIGIN_TOKEN = "{{ORIGIN}}";
export const INTEGRATIONS_BASE_URL_TOKEN = "{{BASE_URL}}";

export const INTEGRATIONS_NAV: IntegrationsNavGroup[] = [
  {
    title: "Introduction",
    items: [
      { id: "overview", label: "Overview" },
      { id: "getting-started", label: "Getting started" },
    ],
  },
  {
    title: "Reference",
    items: [
      { id: "authentication", label: "Authentication" },
      { id: "conventions", label: "Conventions" },
    ],
  },
  {
    title: "API docs",
    items: [
      { id: "health", label: "Health check", path: "/integrations/health" },
      { id: "projects", label: "Projects", path: "/integrations/projects" },
      { id: "project-detail", label: "Project detail", path: "/integrations/projects/{code}" },
      { id: "project-employees", label: "Project employees", path: "/integrations/projects/{code}/employees" },
      { id: "allocations", label: "Allocations", path: "/integrations/allocations" },
      { id: "availability", label: "Availability", path: "/integrations/availability" },
      { id: "employees", label: "Employees", path: "/integrations/employees" },
      { id: "employee-detail", label: "Employee detail", path: "/integrations/employees/{emp_id}" },
      { id: "employee-allocations", label: "Employee allocations", path: "/integrations/employees/{emp_id}/allocations" },
      { id: "employee-time-logs", label: "Employee time logs", path: "/integrations/employees/{emp_id}/time-logs" },
      { id: "create-staffing-request", label: "Create staffing request", path: "/integrations/staffing-requests" },
      { id: "get-staffing-request", label: "Get staffing request", path: "/integrations/staffing-requests/{id}" },
    ],
  },
  {
    title: "Appendix",
    items: [
      { id: "errors", label: "Errors" },
      { id: "rate-limits", label: "Rate limits" },
      { id: "support", label: "Support" },
    ],
  },
];

export const INTEGRATIONS_ENDPOINTS: Record<string, IntegrationsEndpoint> = {
  health: {
    method: "GET",
    path: "/integrations/health",
    description: "Liveness probe for the WebTrak integrations gateway. No authentication required.",
    exampleRequest: `curl --location '{{BASE_URL}}/health'`,
    exampleResponse: `{\n  "status": "ok"\n}`,
  },
  projects: {
    method: "GET",
    path: "/integrations/projects",
    description: "Full list of all projects in WebTrak. Returns project name, code, client association, status, and manager emails (dm_email, pm_email, am_email; every DM/PM in dm_emails/pm_emails). Use dmEmail, pmEmail or amEmail to fetch only the projects a given manager runs in one call. Each project carries client_id (e.g. CL-102), a fixed reference that does not change when the client is renamed; group by it, not by client_name. It is null when the project has no linked client.",
    scope: "WebTrak API key (wtak_…) holding ROLE_HR",
    queryParams: [
      { name: "search", type: "string", required: false, notes: "Filter by project name or code (case-insensitive)." },
      { name: "dmEmail", type: "string", required: false, notes: "Only projects where this email is a Delivery Manager (case-insensitive)." },
      { name: "pmEmail", type: "string", required: false, notes: "Only projects where this email is a Project Manager (case-insensitive)." },
      { name: "amEmail", type: "string", required: false, notes: "Only projects where this email is the Account Manager (case-insensitive). Filters combine with AND." },
      { name: "updatedSince", type: "string (ISO 8601 datetime)", required: false, notes: "Only records created or changed at or after this time, e.g. 2026-12-01T00:00:00Z (a value without an offset is read as UTC). For a sync job: store the time you started the previous run and pass it here. Projects that were closed and allocations that ended are included, so you see them change (is_active false)." },
      { name: "page", type: "integer", required: false, notes: "Page number, starting at 1. Default 1." },
      { name: "size", type: "integer", required: false, notes: "Records per page, 1-100. Default 100. Larger values are rejected with 422." },
    ],
    exampleRequest: `curl --location '{{BASE_URL}}/projects?dmEmail=arjun@webknot.in' \\\n  --header 'Authorization: Bearer wtak_your_api_key'`,
    exampleResponse: `{\n  "message": "success",\n  "data": {\n    "items": [\n      {\n        "id": 3,\n        "project_code": "P00708769",\n        "project_name": "Cenomi",\n        "project_type": "PRODUCT",\n        "is_active": true,\n        "client_id": "CL-102",\n        "client_name": "Cenomi client",\n        "start_date": "01/01/2026",\n        "end_date": "01/01/2027",\n        "dm_email": "arjun@webknot.in",\n        "pm_email": "sneha@webknot.in",\n        "am_email": "vikram@webknot.in",\n        "dm_emails": ["arjun@webknot.in"],\n        "pm_emails": ["sneha@webknot.in"],\n        "updated_at": "2026-12-01T10:15:00Z"\n      }\n    ],\n    "total": 1,\n    "page": 1,\n    "size": 100\n  }\n}`,
  },
  allocations: {
    method: "GET",
    path: "/integrations/allocations",
    description: "Full list of employee-project allocations. Optionally filter by project code or employee email.",
    scope: "WebTrak API key (wtak_…) holding ROLE_HR",
    queryParams: [
      { name: "projectCode", type: "string", required: false, notes: "Filter allocations for a specific project." },
      { name: "userEmail", type: "string", required: false, notes: "Filter allocations for a specific employee." },
      { name: "search", type: "string", required: false, notes: "Free-text search across employee name or project." },
      { name: "from", type: "string (date, YYYY-MM-DD)", required: false, notes: "Only allocations that overlap this date or later. Open-ended allocations (no end date) always match." },
      { name: "to", type: "string (date, YYYY-MM-DD)", required: false, notes: "Only allocations that overlap this date or earlier. Must not be before from (422). Example: ending soon = from=today&to=today+30 days. Only active allocations are listed unless updatedSince is used." },
      { name: "updatedSince", type: "string (ISO 8601 datetime)", required: false, notes: "Only records created or changed at or after this time, e.g. 2026-12-01T00:00:00Z (a value without an offset is read as UTC). For a sync job: store the time you started the previous run and pass it here. Projects that were closed and allocations that ended are included, so you see them change (is_active false)." },
      { name: "page", type: "integer", required: false, notes: "Page number, starting at 1. Default 1." },
      { name: "size", type: "integer", required: false, notes: "Records per page, 1-100. Default 100. Larger values are rejected with 422." },
    ],
    exampleRequest: `curl --location '{{BASE_URL}}/allocations?from=2026-12-01&to=2027-02-28' \\\n  --header 'Authorization: Bearer wtak_your_api_key'`,
    exampleResponse: `{
  "message": "success",
  "data": {
    "items": [
      {
        "id": 8,
        "employee_email": "jane.doe@example.com",
        "employee_name": "Jane Doe",
        "project_code": "P00708769",
        "project_name": "Cenomi",
        "role": "Android Developer",
        "allocated_percent": 100,
        "start_date": "01/01/2026",
        "end_date": "01/01/2027",
        "is_active": true
      }
    ],
    "total": 84,
    "page": 1,
    "size": 100
  }
}`,
  },
  availability: {
    method: "GET",
    path: "/integrations/availability",
    description: "Free capacity per active employee over a date window, including approved leave. available_percent is the average over the window's working days of (100 minus allocated %): weekends, the employee's holidays and days before joining are skipped, only client-project allocations count (bench and talent pool do not), and a day of approved leave counts as 0% free (a half day removes 50). leave_days is the approved leave inside the window (0.5 for a half day, so it can be fractional). Most free first.",
    scope: "WebTrak API key (wtak_…) holding ROLE_HR",
    queryParams: [
      { name: "from", type: "string (date, YYYY-MM-DD)", required: true, notes: "Start of the window. Required." },
      { name: "to", type: "string (date, YYYY-MM-DD)", required: true, notes: "End of the window, inclusive. Required. Must not be before from; the window may span at most 366 days (422 otherwise)." },
      { name: "minAvailablePercent", type: "integer", required: false, notes: "Only people with at least this much free capacity (0-100) in the window." },
      { name: "roles", type: "string", required: false, notes: "Comma-separated portal roles, same convention as /employees (e.g. ROLE_MANAGER,HR)." },
      { name: "page", type: "integer", required: false, notes: "Page number, starting at 1. Default 1." },
      { name: "size", type: "integer", required: false, notes: "Records per page, 1-100. Default 100. Larger values are rejected with 422." },
    ],
    exampleRequest: `curl --location '{{BASE_URL}}/availability?from=2026-12-09&to=2026-12-20&minAvailablePercent=50' \\\n  --header 'Authorization: Bearer wtak_your_api_key'`,
    exampleResponse: `{\n  "message": "success",\n  "data": {\n    "items": [\n      {\n        "emp_id": "GW1480",\n        "name": "Neha Kapoor",\n        "email": "neha@webknot.in",\n        "available_percent": 100,\n        "leave_days": 0\n      },\n      {\n        "emp_id": "GW1522",\n        "name": "Vikram Rao",\n        "email": "vikram.r@webknot.in",\n        "available_percent": 50,\n        "leave_days": 1\n      }\n    ],\n    "total": 2,\n    "page": 1,\n    "size": 100\n  }\n}`,
  },
  employees: {
    method: "GET",
    path: "/integrations/employees",
    description: "Full list of onboarded employees: employee ID, name, email, designation (role), department, status, joining date (doj), skills and portal roles. It also includes personal contact details, so store only what you need.",
    scope: "WebTrak API key (wtak_…) holding ROLE_HR",
    queryParams: [
      { name: "search", type: "string", required: false, notes: "Filter by employee name or email." },
      {
        name: "roles",
        type: "string",
        required: false,
        notes:
          "Comma-separated portal role names (ROLE_HR, ROLE_MANAGER, ROLE_DM, ROLE_AM, ROLE_ADMIN, ROLE_EMPLOYEE — the ROLE_ prefix is optional, e.g. roles=HR,MANAGER). Omit to return every employee; supply to return only employees holding at least one of the given roles.",
      },
      { name: "updatedSince", type: "string (ISO 8601 datetime)", required: false, notes: "Only records created or changed at or after this time, e.g. 2026-12-01T00:00:00Z (a value without an offset is read as UTC). For a sync job: store the time you started the previous run and pass it here. Projects that were closed and allocations that ended are included, so you see them change (is_active false)." },
      { name: "page", type: "integer", required: false, notes: "Page number, starting at 1. Default 1." },
      { name: "size", type: "integer", required: false, notes: "Records per page, 1-100. Default 100. Larger values are rejected with 422." },
    ],
    exampleRequest: `curl --location '{{BASE_URL}}/employees?roles=ROLE_MANAGER,ROLE_HR' \\\n  --header 'Authorization: Bearer wtak_your_api_key'`,
    exampleResponse: `{\n  "message": "success",\n  "data": {\n    "items": [\n      {\n        "user_id": 41,\n        "emp_id": "WK-001",\n        "name": "Jane Smith",\n        "email": "jane.smith@example.com",\n        "role": "Software Engineer",\n        "department": "Engineering",\n        "status": "ACTIVE",\n        "user_type": "FULLTIME",\n        "doj": "01/03/2024",\n        "portal_roles": ["ROLE_EMPLOYEE"],\n        "updated_at": "2026-12-01T10:15:00Z"\n      }\n    ],\n    "total": 1,\n    "page": 1,
    "size": 100
  }\n}`,
  },
  "project-detail": {
    method: "GET",
    path: "/integrations/projects/{project_code}",
    description: "Full details for a single project by its project code, including client_id (a fixed client reference such as CL-102 that survives client renames) and its people: dm_email (Delivery Manager), pm_email (Project Manager) and am_email (Account Manager). A project can have several DMs or PMs; all of them are in dm_emails / pm_emails, and dm_email / pm_email are the first of those alphabetically.",
    scope: "WebTrak API key (wtak_…) holding ROLE_HR",
    exampleRequest: `curl --location '{{BASE_URL}}/projects/P00708769' \\\n  --header 'Authorization: Bearer wtak_your_api_key'`,
    exampleResponse: `{\n  "message": "success",\n  "data": {\n    "id": 3,\n    "project_code": "P00708769",\n    "project_name": "Cenomi",\n    "project_type": "PRODUCT",\n    "is_active": true,\n    "client_id": "CL-102",\n    "client_name": "Cenomi client",\n    "start_date": "01/01/2026",\n    "end_date": "01/01/2027",\n    "account_manager_email": "vikram@webknot.in",\n    "dm_email": "arjun@webknot.in",\n    "pm_email": "sneha@webknot.in",\n    "am_email": "vikram@webknot.in",\n    "dm_emails": ["arjun@webknot.in"],\n    "pm_emails": ["sneha@webknot.in"]\n  }\n}`,
  },
  "project-employees": {
    method: "GET",
    path: "/integrations/projects/{project_code}/employees",
    description: "List of employees currently allocated to a project, paged.",
    scope: "WebTrak API key (wtak_…) holding ROLE_HR",
    queryParams: [
      { name: "search", type: "string", required: false, notes: "Filter by employee name or email." },
      { name: "page", type: "integer", required: false, notes: "Page number, starting at 1. Default 1." },
      { name: "size", type: "integer", required: false, notes: "Records per page, 1-100. Default 100. Larger values are rejected with 422." },
    ],
    exampleRequest: `curl --location '{{BASE_URL}}/projects/P00708769/employees' \\\n  --header 'Authorization: Bearer wtak_your_api_key'`,
    exampleResponse: `{\n  "message": "success",\n  "data": {\n    "items": [\n      {\n        "emp_id": "GW1480",\n        "employee_name": "Jane Doe",\n        "employee_email": "jane.doe@example.com",\n        "role": "Android Developer",\n        "allocated_percent": 100,\n        "start_date": "01/01/2026",\n        "end_date": "01/01/2027"\n      }\n    ],\n    "total": 1,\n    "page": 1,\n    "size": 100,\n    "project_code": "P00708769",\n    "project_name": "Cenomi"\n  }\n}`,
  },
  "employee-detail": {
    method: "GET",
    path: "/integrations/employees/{emp_id}",
    description: "Full profile for a single employee by their employee ID (e.g. GW1480).",
    scope: "WebTrak API key (wtak_…) holding ROLE_HR",
    exampleRequest: `curl --location '{{BASE_URL}}/employees/GW1480' \\\n  --header 'Authorization: Bearer wtak_your_api_key'`,
    exampleResponse: `{\n  "message": "success",\n  "data": {\n    "emp_id": "GW1480",\n    "name": "Jane Doe",\n    "email": "jane.doe@example.com",\n    "status": "ACTIVE",\n    "user_type": "FULLTIME",\n    "role": "Senior Engineer",\n    "department": "Engineering",\n    "band": "B5",\n    "doj": "14/07/2022"\n  }\n}`,
  },
  "employee-allocations": {
    method: "GET",
    path: "/integrations/employees/{emp_id}/allocations",
    description: "Allocations for a single employee. Use the scope param to filter by time range.",
    scope: "WebTrak API key (wtak_…) holding ROLE_HR",
    queryParams: [
      { name: "scope", type: "string", required: false, notes: "current_and_future (default): allocations that have not ended. Any other value returns every active allocation." },
    ],
    exampleRequest: `curl --location '{{BASE_URL}}/employees/GW1480/allocations?scope=current_and_future' \\\n  --header 'Authorization: Bearer wtak_your_api_key'`,
    exampleResponse: `{\n  "message": "success",\n  "data": {\n    "employee_email": "jane.doe@example.com",\n    "employee_name": "Jane Doe",\n    "emp_id": "GW1480",\n    "total_elements": 1,\n    "total_allocated_percent": 100,\n    "allocations": [\n      {\n        "id": 8,\n        "project_code": "P00708769",\n        "project_name": "Cenomi",\n        "role": "Android Developer",\n        "allocated_percent": 100,\n        "start_date": "01/01/2026",\n        "end_date": "01/01/2027",\n        "is_active": true\n      }\n    ]\n  }\n}`,
  },
  "employee-time-logs": {
    method: "GET",
    path: "/integrations/employees/{emp_id}/time-logs",
    description:
      "Hours an employee logged, one row per day and project, for comparing planned effort with actual. hours counts submitted and approved entries; draft and rejected entries are not counted. approved_hours is the part a manager has approved: use it for people cost, and use hours for effort. Days with no hours have no row. The range may span at most 366 days. Hours are rounded to two decimals. Former employees are still found, because their past hours remain cost.",
    scope: "WebTrak API key (wtak_…) holding ROLE_HR",
    queryParams: [
      { name: "from", type: "string (date, YYYY-MM-DD)", required: true, notes: "Start of the range. Required." },
      { name: "to", type: "string (date, YYYY-MM-DD)", required: true, notes: "End of the range, inclusive. Required. Must not be before from; at most 366 days after it (422 otherwise)." },
      { name: "projectCode", type: "string", required: false, notes: "Only logs against this project. Unknown project codes return 404." },
    ],
    exampleRequest: `curl --location '{{BASE_URL}}/employees/GW1480/time-logs?from=2026-12-01&to=2026-12-05' \\\n  --header 'Authorization: Bearer wtak_your_api_key'`,
    exampleResponse: `{\n  "message": "success",\n  "data": {\n    "logs": [\n      {\n        "date": "01/12/2026",\n        "project_code": "P00708769",\n        "hours": 6.5,\n        "approved_hours": 6.5\n      },\n      {\n        "date": "02/12/2026",\n        "project_code": "P00708769",\n        "hours": 8,\n        "approved_hours": 4\n      }\n    ],\n    "total": 2\n  }\n}`,
    statusCodes: [
      { status: "200", meaning: "The logs, possibly an empty list." },
      { status: "404", meaning: "Unknown emp_id, or unknown projectCode." },
      { status: "422", meaning: "from or to missing or not YYYY-MM-DD, from after to, or a range over 366 days." },
    ],
  },
  "create-staffing-request": {
    method: "POST",
    path: "/integrations/staffing-requests",
    description:
      "Raises a staffing request for the WebTrak staffing team. It is saved as submitted and HR is notified. HR decides it inside WebTrak; read the outcome with Get staffing request. This is the only endpoint that writes data. Deciding a request does not create the allocation: staffing still allocates the person in WebTrak.",
    scope: "WebTrak API key (wtak_…) with ROLE_HR access and the ROLE_INTEGRATION_STAFFING_WRITE permission",
    headerParams: [
      { name: "Authorization", type: "string", required: true, notes: "Bearer wtak_your_api_key. The key must also have the ROLE_INTEGRATION_STAFFING_WRITE permission." },
      { name: "Idempotency-Key", type: "string", required: false, notes: "Strongly recommended. Any unique string (up to 128 characters), for example a UUID generated once per WebKeel request and reused on every retry. A retry then returns the original request instead of creating a duplicate." },
      { name: "Content-Type", type: "string", required: true, notes: "application/json" },
    ],
    bodyParams: [
      { name: "project_code", type: "string", required: true, notes: "The project the role is needed on, e.g. P00708769. Must exist and be active." },
      { name: "role_needed", type: "string", required: true, notes: "Free-text role, e.g. Backend Developer. Up to 255 characters." },
      { name: "allocated_percent", type: "integer", required: true, notes: "Requested allocation, 1 to 100." },
      { name: "start_date", type: "string (date, YYYY-MM-DD)", required: true, notes: "Requested start date." },
      { name: "end_date", type: "string (date, YYYY-MM-DD)", required: true, notes: "Requested end date. Must not be before start_date, and must not be in the past." },
      { name: "requested_by_email", type: "string (email)", required: true, notes: "Email of the WebKeel user raising the request. It does not need a WebTrak account." },
      { name: "notes", type: "string", required: false, notes: "Context for the staffing team, up to 2000 characters." },
    ],
    exampleRequest: `curl --location --request POST '{{BASE_URL}}/staffing-requests' \\\n  --header 'Authorization: Bearer wtak_your_api_key' \\\n  --header 'Content-Type: application/json' \\\n  --header 'Idempotency-Key: 3f1c9a52-7d0e-4a6b-9c1e-0b5a2d7e8f41' \\\n  --data '{\n    "project_code": "P00708769",\n    "role_needed": "Backend Developer",\n    "allocated_percent": 50,\n    "start_date": "2027-01-05",\n    "end_date": "2027-03-31",\n    "requested_by_email": "arjun@webknot.in",\n    "notes": "Need a backend developer for the API integration work."\n  }'`,
    exampleResponse: `{\n  "message": "Staffing request created",\n  "data": {\n    "request_id": "SR-1042",\n    "status": "submitted"\n  }\n}`,
    statusCodes: [
      { status: "201", meaning: "Created. Keep request_id to check the status later." },
      { status: "200", meaning: "The Idempotency-Key was already used with this same body: the original request is returned (response header Idempotent-Replayed: true). Nothing new was created." },
      { status: "401", meaning: "Missing or invalid API key." },
      { status: "403", meaning: "The key is valid but lacks ROLE_HR or the ROLE_INTEGRATION_STAFFING_WRITE permission. Ask the WebTrak platform team to add it." },
      { status: "404", meaning: "project_code does not exist." },
      { status: "409", meaning: "The Idempotency-Key was already used for a different request body. Use a new key for a new request." },
      { status: "422", meaning: "A field is missing or invalid (the response lists which), the project is not active, end_date is before start_date or in the past, or an unknown field was sent." },
    ],
  },
  "get-staffing-request": {
    method: "GET",
    path: "/integrations/staffing-requests/{request_id}",
    description:
      "Returns a staffing request and its current status. Poll this (for example every few minutes) until status is no longer submitted. status is one of: submitted (waiting for WebTrak staffing), approved, partially_approved, rejected. assigned_emp_id is set once staffing assigns someone, and decision_note carries staffing's reason, for example why a request was rejected.",
    scope: "WebTrak API key (wtak_…) holding ROLE_HR",
    exampleRequest: `curl --location '{{BASE_URL}}/staffing-requests/SR-1042' \\\n  --header 'Authorization: Bearer wtak_your_api_key'`,
    exampleResponse: `{\n  "message": "success",\n  "data": {\n    "request_id": "SR-1042",\n    "status": "approved",\n    "assigned_emp_id": "GW1480",\n    "project_code": "P00708769",\n    "role_needed": "Backend Developer",\n    "allocated_percent": 50,\n    "start_date": "05/01/2027",\n    "end_date": "31/03/2027",\n    "requested_by_email": "arjun@webknot.in",\n    "notes": "Need a backend developer for the API integration work.",\n    "decision_note": null,\n    "created_at": "2026-12-13T10:15:00Z",\n    "updated_at": "2026-12-14T09:02:00Z"\n  }\n}`,
    statusCodes: [
      { status: "200", meaning: "The request and its status." },
      { status: "404", meaning: "No request with that id." },
    ],
  },
};
