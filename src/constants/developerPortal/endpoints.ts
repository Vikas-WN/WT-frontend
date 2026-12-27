import type { DeveloperEndpoint, EndpointParam } from "@/types/developerPortal";

/**
 * The integration API (`/api/v1/integrations/*`), the only endpoints an app key may call. Everything the portal shows
 * about an endpoint, its code samples included, comes from here. scripts/tests/developerPortal.test.mjs compares the
 * list with the generated endpoint reference in public/documentation, so a new endpoint can't be forgotten.
 * Names, codes and addresses in the examples are invented.
 */
const PAGE: EndpointParam = {
  name: "page",
  type: "integer",
  required: false,
  notes: "Page number, starting at 1. Default 1.",
};
const SIZE: EndpointParam = {
  name: "size",
  type: "integer",
  required: false,
  notes: "Records per page, 1-100. Default 100. Larger values are rejected with 422.",
};
const UPDATED_SINCE: EndpointParam = {
  name: "updatedSince",
  type: "string (ISO 8601 datetime)",
  required: false,
  notes: "Only records created or changed at or after this time, e.g. 2026-12-01T00:00:00Z (a value without an offset is read as UTC). For a sync job: store the time you started the previous run and pass it here. Closed projects and ended allocations are included, so you see them change (is_active false).",
};

export const DEVELOPER_ENDPOINTS: readonly DeveloperEndpoint[] = [
  {
    id: "health",
    title: "Health check",
    group: "Health",
    method: "GET",
    path: "/api/v1/integrations/health",
    description: "Liveness probe for the WebTrak integrations gateway. No authentication required.",
    access: "none",
    example: {
      path: "/api/v1/integrations/health"
    },
    exampleResponse: {
      status: "ok"
    },
    docsAnchor: "get-health"
  },
  {
    id: "projects",
    title: "Projects",
    group: "Projects",
    method: "GET",
    path: "/api/v1/integrations/projects",
    description: "Full list of all projects in WebTrak. Returns project name, code, client association, status, and manager emails (dm_email, pm_email, am_email; every DM/PM in dm_emails/pm_emails). Use dmEmail, pmEmail or amEmail to fetch only the projects a given manager runs in one call. Each project carries client_id (e.g. CL-102), a fixed reference that does not change when the client is renamed; group by it, not by client_name. It is null when the project has no linked client.",
    access: "read",
    queryParams: [
      {
        name: "search",
        type: "string",
        required: false,
        notes: "Filter by project name or code (case-insensitive)."
      },
      {
        name: "dmEmail",
        type: "string",
        required: false,
        notes: "Only projects where this email is a Delivery Manager (case-insensitive)."
      },
      {
        name: "pmEmail",
        type: "string",
        required: false,
        notes: "Only projects where this email is a Project Manager (case-insensitive)."
      },
      {
        name: "amEmail",
        type: "string",
        required: false,
        notes: "Only projects where this email is the Account Manager (case-insensitive). Filters combine with AND."
      },
      UPDATED_SINCE,
      PAGE,
      SIZE
    ],
    example: {
      path: "/api/v1/integrations/projects",
      query: {
        dmEmail: "arjun@example.com"
      }
    },
    exampleResponse: {
      message: "success",
      data: {
        items: [
          {
            id: 3,
            project_code: "WT-DEMO",
            project_name: "WebTrak Demo",
            project_type: "PRODUCT",
            is_active: true,
            client_id: "CL-102",
            client_name: "Acme",
            start_date: "01/01/2026",
            end_date: "01/01/2027",
            dm_email: "arjun@example.com",
            pm_email: "sneha@example.com",
            am_email: "vikram@example.com",
            dm_emails: [
              "arjun@example.com"
            ],
            pm_emails: [
              "sneha@example.com"
            ],
            updated_at: "2026-12-01T10:15:00Z"
          }
        ],
        total: 1,
        page: 1,
        size: 100
      }
    },
    docsAnchor: "get-projects"
  },
  {
    id: "project-detail",
    title: "Project detail",
    group: "Projects",
    method: "GET",
    path: "/api/v1/integrations/projects/{project_code}",
    description: "Full details for a single project by its project code, including client_id (a fixed client reference such as CL-102 that survives client renames) and its people: dm_email (Delivery Manager), pm_email (Project Manager) and am_email (Account Manager). A project can have several DMs or PMs; all of them are in dm_emails / pm_emails, and dm_email / pm_email are the first of those alphabetically.",
    access: "read",
    pathParams: [
      {
        name: "project_code",
        type: "string",
        required: true,
        notes: "The project's code, e.g. WT-DEMO."
      }
    ],
    example: {
      path: "/api/v1/integrations/projects/WT-DEMO"
    },
    exampleResponse: {
      message: "success",
      data: {
        id: 3,
        project_code: "WT-DEMO",
        project_name: "WebTrak Demo",
        project_type: "PRODUCT",
        is_active: true,
        client_id: "CL-102",
        client_name: "Acme",
        start_date: "01/01/2026",
        end_date: "01/01/2027",
        account_manager_email: "vikram@example.com",
        dm_email: "arjun@example.com",
        pm_email: "sneha@example.com",
        am_email: "vikram@example.com",
        dm_emails: [
          "arjun@example.com"
        ],
        pm_emails: [
          "sneha@example.com"
        ]
      }
    },
    statusCodes: [
      {
        status: "404",
        meaning: "Unknown project code."
      }
    ],
    docsAnchor: "get-projectsproject_code"
  },
  {
    id: "project-employees",
    title: "Project employees",
    group: "Projects",
    method: "GET",
    path: "/api/v1/integrations/projects/{project_code}/employees",
    description: "List of employees currently allocated to a project, paged.",
    access: "read",
    pathParams: [
      {
        name: "project_code",
        type: "string",
        required: true,
        notes: "The project's code, e.g. WT-DEMO."
      }
    ],
    queryParams: [
      {
        name: "search",
        type: "string",
        required: false,
        notes: "Filter by employee name or email."
      },
      PAGE,
      SIZE
    ],
    example: {
      path: "/api/v1/integrations/projects/WT-DEMO/employees"
    },
    exampleResponse: {
      message: "success",
      data: {
        items: [
          {
            emp_id: "WK1002",
            employee_name: "Jane Doe",
            employee_email: "jane.doe@example.com",
            role: "Android Developer",
            allocated_percent: 100,
            start_date: "01/01/2026",
            end_date: "01/01/2027"
          }
        ],
        total: 1,
        page: 1,
        size: 100,
        project_code: "WT-DEMO",
        project_name: "WebTrak Demo"
      }
    },
    statusCodes: [
      {
        status: "404",
        meaning: "Unknown project code."
      }
    ],
    docsAnchor: "get-projectsproject_codeemployees"
  },
  {
    id: "allocations",
    title: "Allocations",
    group: "Allocations",
    method: "GET",
    path: "/api/v1/integrations/allocations",
    description: "Full list of employee-project allocations. Optionally filter by project code or employee email.",
    access: "read",
    queryParams: [
      {
        name: "projectCode",
        type: "string",
        required: false,
        notes: "Filter allocations for a specific project."
      },
      {
        name: "userEmail",
        type: "string",
        required: false,
        notes: "Filter allocations for a specific employee."
      },
      {
        name: "search",
        type: "string",
        required: false,
        notes: "Free-text search across employee name or project."
      },
      {
        name: "from",
        type: "string (date, YYYY-MM-DD)",
        required: false,
        notes: "Only allocations that overlap this date or later. Open-ended allocations (no end date) always match."
      },
      {
        name: "to",
        type: "string (date, YYYY-MM-DD)",
        required: false,
        notes: "Only allocations that overlap this date or earlier. Must not be before from (422). Example: ending soon = from=today&to=today+30 days. Only active allocations are listed unless updatedSince is used."
      },
      UPDATED_SINCE,
      PAGE,
      SIZE
    ],
    example: {
      path: "/api/v1/integrations/allocations",
      query: {
        from: "2026-12-01",
        to: "2027-02-28"
      }
    },
    exampleResponse: {
      message: "success",
      data: {
        items: [
          {
            id: 8,
            employee_email: "jane.doe@example.com",
            employee_name: "Jane Doe",
            project_code: "WT-DEMO",
            project_name: "WebTrak Demo",
            role: "Android Developer",
            allocated_percent: 100,
            start_date: "01/01/2026",
            end_date: "01/01/2027",
            is_active: true
          }
        ],
        total: 84,
        page: 1,
        size: 100
      }
    },
    docsAnchor: "get-allocations"
  },
  {
    id: "availability",
    title: "Availability",
    group: "Allocations",
    method: "GET",
    path: "/api/v1/integrations/availability",
    description: "Free capacity per active employee over a date window, including approved leave. available_percent is the average over the window's working days of (100 minus allocated %): weekends, the employee's holidays and days before joining are skipped, only client-project allocations count (bench and talent pool do not), and a day of approved leave counts as 0% free (a half day removes 50). leave_days is the approved leave inside the window (0.5 for a half day, so it can be fractional). Most free first.",
    access: "read",
    queryParams: [
      {
        name: "from",
        type: "string (date, YYYY-MM-DD)",
        required: true,
        notes: "Start of the window. Required."
      },
      {
        name: "to",
        type: "string (date, YYYY-MM-DD)",
        required: true,
        notes: "End of the window, inclusive. Required. Must not be before from; the window may span at most 366 days (422 otherwise)."
      },
      {
        name: "minAvailablePercent",
        type: "integer",
        required: false,
        notes: "Only people with at least this much free capacity (0-100) in the window."
      },
      {
        name: "roles",
        type: "string",
        required: false,
        notes: "Comma-separated portal roles, same convention as /employees (e.g. ROLE_MANAGER,HR)."
      },
      PAGE,
      SIZE
    ],
    example: {
      path: "/api/v1/integrations/availability",
      query: {
        from: "2026-12-09",
        to: "2026-12-20",
        minAvailablePercent: "50"
      }
    },
    exampleResponse: {
      message: "success",
      data: {
        items: [
          {
            emp_id: "WK1002",
            name: "Neha Kapoor",
            email: "neha@example.com",
            available_percent: 100,
            leave_days: 0
          },
          {
            emp_id: "WK1003",
            name: "Vikram Rao",
            email: "vikram.r@example.com",
            available_percent: 50,
            leave_days: 1
          }
        ],
        total: 2,
        page: 1,
        size: 100
      }
    },
    docsAnchor: "get-availability"
  },
  {
    id: "employees",
    title: "Employees",
    group: "People",
    method: "GET",
    path: "/api/v1/integrations/employees",
    description: "Full list of onboarded employees: employee ID, name, email, designation (role), department, status, joining date (doj), skills and portal roles. It also includes personal contact details, so store only what you need.",
    access: "read",
    queryParams: [
      {
        name: "search",
        type: "string",
        required: false,
        notes: "Filter by employee name or email."
      },
      {
        name: "roles",
        type: "string",
        required: false,
        notes: "Comma-separated portal role names (ROLE_HR, ROLE_MANAGER, ROLE_DM, ROLE_AM, ROLE_ADMIN, ROLE_EMPLOYEE — the ROLE_ prefix is optional, e.g. roles=HR,MANAGER). Omit to return every employee; supply to return only employees holding at least one of the given roles."
      },
      UPDATED_SINCE,
      PAGE,
      SIZE
    ],
    example: {
      path: "/api/v1/integrations/employees",
      query: {
        roles: "ROLE_MANAGER,ROLE_HR"
      }
    },
    exampleResponse: {
      message: "success",
      data: {
        items: [
          {
            user_id: 41,
            emp_id: "WK1002",
            name: "Jane Smith",
            email: "jane.smith@example.com",
            role: "Software Engineer",
            department: "Engineering",
            status: "ACTIVE",
            user_type: "FULLTIME",
            doj: "01/03/2024",
            portal_roles: [
              "ROLE_EMPLOYEE"
            ],
            updated_at: "2026-12-01T10:15:00Z"
          }
        ],
        total: 1,
        page: 1,
        size: 100
      }
    },
    docsAnchor: "get-employees"
  },
  {
    id: "employee-detail",
    title: "Employee detail",
    group: "People",
    method: "GET",
    path: "/api/v1/integrations/employees/{emp_id}",
    description: "Full profile for a single employee by their employee ID (e.g. WK1002).",
    access: "read",
    pathParams: [
      {
        name: "emp_id",
        type: "string",
        required: true,
        notes: "The employee's ID, e.g. WK1002."
      }
    ],
    example: {
      path: "/api/v1/integrations/employees/WK1002"
    },
    exampleResponse: {
      message: "success",
      data: {
        emp_id: "WK1002",
        name: "Jane Doe",
        email: "jane.doe@example.com",
        status: "ACTIVE",
        user_type: "FULLTIME",
        role: "Senior Engineer",
        department: "Engineering",
        band: "B5",
        doj: "14/07/2022"
      }
    },
    statusCodes: [
      {
        status: "404",
        meaning: "Unknown employee ID."
      }
    ],
    docsAnchor: "get-employeesemp_id"
  },
  {
    id: "employee-allocations",
    title: "Employee allocations",
    group: "People",
    method: "GET",
    path: "/api/v1/integrations/employees/{emp_id}/allocations",
    description: "Allocations for a single employee. Use the scope param to filter by time range.",
    access: "read",
    pathParams: [
      {
        name: "emp_id",
        type: "string",
        required: true,
        notes: "The employee's ID, e.g. WK1002."
      }
    ],
    queryParams: [
      {
        name: "scope",
        type: "string",
        required: false,
        notes: "current_and_future (default): allocations that have not ended. Any other value returns every active allocation."
      }
    ],
    example: {
      path: "/api/v1/integrations/employees/WK1002/allocations",
      query: {
        scope: "current_and_future"
      }
    },
    exampleResponse: {
      message: "success",
      data: {
        employee_email: "jane.doe@example.com",
        employee_name: "Jane Doe",
        emp_id: "WK1002",
        total_elements: 1,
        total_allocated_percent: 100,
        allocations: [
          {
            id: 8,
            project_code: "WT-DEMO",
            project_name: "WebTrak Demo",
            role: "Android Developer",
            allocated_percent: 100,
            start_date: "01/01/2026",
            end_date: "01/01/2027",
            is_active: true
          }
        ]
      }
    },
    statusCodes: [
      {
        status: "404",
        meaning: "Unknown employee ID."
      }
    ],
    docsAnchor: "get-employeesemp_idallocations"
  },
  {
    id: "employee-time-logs",
    title: "Employee time logs",
    group: "People",
    method: "GET",
    path: "/api/v1/integrations/employees/{emp_id}/time-logs",
    description: "Hours an employee logged, one row per day and project, for comparing planned effort with actual. hours counts submitted and approved entries; draft and rejected entries are not counted. approved_hours is the part a manager has approved: use it for people cost, and use hours for effort. Days with no hours have no row. The range may span at most 366 days. Hours are rounded to two decimals. Former employees are still found, because their past hours remain cost.",
    access: "read",
    pathParams: [
      {
        name: "emp_id",
        type: "string",
        required: true,
        notes: "The employee's ID, e.g. WK1002."
      }
    ],
    queryParams: [
      {
        name: "from",
        type: "string (date, YYYY-MM-DD)",
        required: true,
        notes: "Start of the range. Required."
      },
      {
        name: "to",
        type: "string (date, YYYY-MM-DD)",
        required: true,
        notes: "End of the range, inclusive. Required. Must not be before from; at most 366 days after it (422 otherwise)."
      },
      {
        name: "projectCode",
        type: "string",
        required: false,
        notes: "Only logs against this project. Unknown project codes return 404."
      }
    ],
    example: {
      path: "/api/v1/integrations/employees/WK1002/time-logs",
      query: {
        from: "2026-12-01",
        to: "2026-12-05"
      }
    },
    exampleResponse: {
      message: "success",
      data: {
        logs: [
          {
            date: "01/12/2026",
            project_code: "WT-DEMO",
            hours: 6.5,
            approved_hours: 6.5
          },
          {
            date: "02/12/2026",
            project_code: "WT-DEMO",
            hours: 8,
            approved_hours: 4
          }
        ],
        total: 2
      }
    },
    statusCodes: [
      {
        status: "200",
        meaning: "The logs, possibly an empty list."
      },
      {
        status: "404",
        meaning: "Unknown emp_id, or unknown projectCode."
      },
      {
        status: "422",
        meaning: "from or to missing or not YYYY-MM-DD, from after to, or a range over 366 days."
      }
    ],
    docsAnchor: "get-employeesemp_idtime-logs"
  },
  {
    id: "create-staffing-request",
    title: "Create staffing request",
    group: "Staffing requests",
    method: "POST",
    path: "/api/v1/integrations/staffing-requests",
    description: "Raises a staffing request for the WebTrak staffing team. It is saved as submitted and HR is notified. HR decides it inside WebTrak; read the outcome with Get staffing request. This is the only endpoint that writes data. Deciding a request does not create the allocation: staffing still allocates the person in WebTrak.",
    access: "write",
    headerParams: [
      {
        name: "Idempotency-Key",
        type: "string",
        required: false,
        notes: "Strongly recommended. Any unique string (up to 128 characters), for example a UUID generated once per request and reused on every retry. A retry then returns the original request instead of creating a duplicate."
      }
    ],
    bodyParams: [
      {
        name: "project_code",
        type: "string",
        required: true,
        notes: "The project the role is needed on, e.g. WT-DEMO. Must exist and be active."
      },
      {
        name: "role_needed",
        type: "string",
        required: true,
        notes: "Free-text role, e.g. Backend Developer. Up to 255 characters."
      },
      {
        name: "allocated_percent",
        type: "integer",
        required: true,
        notes: "Requested allocation, 1 to 100."
      },
      {
        name: "start_date",
        type: "string (date, YYYY-MM-DD)",
        required: true,
        notes: "Requested start date."
      },
      {
        name: "end_date",
        type: "string (date, YYYY-MM-DD)",
        required: true,
        notes: "Requested end date. Must not be before start_date, and must not be in the past."
      },
      {
        name: "requested_by_email",
        type: "string (email)",
        required: true,
        notes: "Email of the person raising the request. It does not need a WebTrak account."
      },
      {
        name: "notes",
        type: "string",
        required: false,
        notes: "Context for the staffing team, up to 2000 characters."
      }
    ],
    example: {
      path: "/api/v1/integrations/staffing-requests",
      body: {
        project_code: "WT-DEMO",
        role_needed: "Backend Developer",
        allocated_percent: 50,
        start_date: "2027-01-05",
        end_date: "2027-03-31",
        requested_by_email: "arjun@example.com",
        notes: "Need a backend developer for the API integration work."
      }
    },
    exampleResponse: {
      message: "Staffing request created",
      data: {
        request_id: "SR-1042",
        status: "submitted"
      }
    },
    statusCodes: [
      {
        status: "201",
        meaning: "Created. Keep request_id to check the status later."
      },
      {
        status: "200",
        meaning: "The Idempotency-Key was already used with this same body: the original request is returned (response header Idempotent-Replayed: true). Nothing new was created."
      },
      {
        status: "403",
        meaning: "The key is valid but lacks ROLE_HR or the ROLE_INTEGRATION_STAFFING_WRITE permission. Ask the WebTrak platform team to add it."
      },
      {
        status: "404",
        meaning: "project_code does not exist."
      },
      {
        status: "409",
        meaning: "The Idempotency-Key was already used for a different request body. Use a new key for a new request."
      },
      {
        status: "422",
        meaning: "A field is missing or invalid (the response lists which), the project is not active, end_date is before start_date or in the past, or an unknown field was sent."
      }
    ],
    docsAnchor: "post-staffing-requests"
  },
  {
    id: "get-staffing-request",
    title: "Get staffing request",
    group: "Staffing requests",
    method: "GET",
    path: "/api/v1/integrations/staffing-requests/{request_id}",
    description: "Returns a staffing request and its current status. Poll this (for example every few minutes) until status is no longer submitted. status is one of: submitted (waiting for WebTrak staffing), approved, partially_approved, rejected. assigned_emp_id is set once staffing assigns someone, and decision_note carries staffing's reason, for example why a request was rejected.",
    access: "read",
    pathParams: [
      {
        name: "request_id",
        type: "string",
        required: true,
        notes: "The id you got when you created the request, e.g. SR-1042."
      }
    ],
    example: {
      path: "/api/v1/integrations/staffing-requests/SR-1042"
    },
    exampleResponse: {
      message: "success",
      data: {
        request_id: "SR-1042",
        status: "approved",
        assigned_emp_id: "WK1002",
        project_code: "WT-DEMO",
        role_needed: "Backend Developer",
        allocated_percent: 50,
        start_date: "05/01/2027",
        end_date: "31/03/2027",
        requested_by_email: "arjun@example.com",
        notes: "Need a backend developer for the API integration work.",
        decision_note: null,
        created_at: "2026-12-13T10:15:00Z",
        updated_at: "2026-12-14T09:02:00Z"
      }
    },
    statusCodes: [
      {
        status: "200",
        meaning: "The request and its status."
      },
      {
        status: "404",
        meaning: "No request with that id."
      }
    ],
    docsAnchor: "get-staffing-requestsrequest_id"
  }
];
