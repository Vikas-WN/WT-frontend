const api = "/api/v1";

export const endpoints = {
  health: "/health",

  auth: {
    googleSignIn: `${api}/google-signin`,
    googleCallback: `${api}/auth/google/callback`,
    refresh: `${api}/auth/refresh`,
    activity: `${api}/auth/activity`,
    logout: `${api}/auth/logout`,
    me: `${api}/auth/me`,
    roles: `${api}/roles`,
    oauthBypass: (email: string) => `${api}/oauth/bypass/${encodeURIComponent(email)}`,
  },

  user: {
    onboard: `${api}/user/onboard`,
    resendOnboardInvite: `${api}/user/onboard/resend-invite`,
    invited: `${api}/user/invited`,
    offboardList: `${api}/user/offboard`,
    offboard: (empId: string) => `${api}/user/offboard/${encodeURIComponent(empId)}`,
    offboardLastWorkingDay: (empId: string) =>
      `${api}/user/offboard/${encodeURIComponent(empId)}/last-working-day`,
    lookup: `${api}/user`,
    batch: `${api}/user/batch`,
  },

  profile: {
    self: `${api}/profile`,
    preferences: `${api}/profile/preferences`,
    myBalances: `${api}/profile/balances`,
    myLeaveImpact: `${api}/profile/balances/leave-impact`,
    employeeById: (empId: string) => `${api}/employee-profile/${encodeURIComponent(empId)}`,
    employeeUserType: (empId: string) =>
      `${api}/employee-profile/${encodeURIComponent(empId)}/user-type`,
    employeeBalances: (empId: string) =>
      `${api}/employee-profile/${encodeURIComponent(empId)}/balances`,
    nextBandKpis: `${api}/profile/next-band-kpis`,
  },

  employeeResume: {
    root: `${api}/employee-resume`,
    download: (empId: string) =>
      `${api}/employee-resume/download/${encodeURIComponent(empId)}`,
    downloadAlt: (empId: string) =>
      `${api}/employee-resume/${encodeURIComponent(empId)}/download`,
  },

  upload: {
    leave: `${api}/upload`,
    allocation: `${api}/upload-allocation`,
    userData: `${api}/upload/user-data`,
    allocationBatch: `${api}/allocation/batch`,
  },

  allocation: {
    root: `${api}/allocation`,
    deallocated: `${api}/allocation/deallocated`,
    activeNonBench: `${api}/allocation/active-non-bench`,
    byId: (allocationId: string) => `${api}/allocation/${encodeURIComponent(allocationId)}`,
    employee: `${api}/allocation/employee`,
    updateLegacy: `${api}/allocation/update`,
    roles: `${api}/allocation/roles`,
    percentages: `${api}/allocation/percentages`,
    employees: `${api}/allocation/employees`,
    projectEmployees: `${api}/allocation/project-employees`,
    user: `${api}/allocation/user`,
    userDetail: `${api}/allocation/user/detail`,
    colleagueProfile: (empId: string) =>
      `${api}/allocation/user/colleague/${encodeURIComponent(empId)}`,
    forecasting: `${api}/allocation/forecasting`,
    talentPool: `${api}/allocation/talent-pool`,
    talentPoolUnallocated: `${api}/allocation/talent-pool/unallocated`,
    talentPoolDashboard: `${api}/allocation/talent-pool/dashboard`,
    /** POST ?dry_run= — people at 100% talent pool + a project, and (dry_run=false) rebuild their talent pool share. */
    talentPoolRepair: `${api}/allocation/talent-pool/repair-double-allocation`,
    benchUsers: `${api}/allocation/bench-users`,
    extensionRequest: `${api}/allocation-extension-request`,
    extensionContext: `${api}/allocation-extension-request/context`,
    extensionStatus: `${api}/allocation-extension-request/status`,
    managerExtensionStatus: `${api}/manager/allocation-extension-status`,
  },

  project: {
    createOne: `${api}/project`,
    types: `${api}/project/types`,
    /** GET last WK Business sync of clients + projects; POST runs one now (HR/Admin). */
    wkSync: `${api}/project/wk-sync`,
    createBulk: `${api}/projects`,
    list: `${api}/projects`,
    listAll: `${api}/projects/all`,
    getOne: `${api}/project`,
    byCode: (projectCode: string) => `${api}/project/${encodeURIComponent(projectCode)}`,
    managerEmailsByProjectName: `${api}/project/manager-emails`,
    managerProjects: `${api}/manager-projects`,
    managerProjectsWithRoles: `${api}/manager-projects-with-roles`,
    assignedToUser: `${api}/project-assigned-to-user`,
  },

    timelog: {
      root: `${api}/timelog`,
      options: `${api}/timelog/options`,
      taskSettings: `${api}/timelog/task-settings`,
      managerOptions: `${api}/timelog/manager-options`,
      week: `${api}/timelog/week`,
      weekTotalsBatch: `${api}/timelog/week/totals/batch`,
      escalations: `${api}/timelog/escalations`,
      teamCalendar: `${api}/timelog/team/calendar`,
      weekSubmit: `${api}/timelog/week/submit`,
      byId: (timelogId: string) => `${api}/timelog/${encodeURIComponent(timelogId)}`,
      draft: `${api}/timelog/draft`,
      submitDate: `${api}/timelog/submit-date`,
      legacyGetByDate: (empEmail: string, logDate: string) =>
        `${api}/timelog/get/${encodeURIComponent(empEmail)}/${encodeURIComponent(logDate)}`,
      legacyEntry: `${api}/timelog/entry`,
      status: `${api}/timelog/status`,
      statusBatch: `${api}/timelog/status/batch`,
      statusWeek: `${api}/timelog/status/week`,
      statusDay: `${api}/timelog/status/day`,
      employeeEntries: `${api}/timelog/employee/entries`,
      export: `${api}/export/timelogs`,
      exportMonthlyPdf: `${api}/timelog/export/monthly-pdf`,
      exportMonthlyPdfOptions: `${api}/timelog/export/monthly-pdf/options`,
      projects: `${api}/timelog/projects`,
      projectWeekTotals: (projectCode: string) => `${api}/timelog/project/${encodeURIComponent(projectCode)}/week/totals`,
    },

  handbook: {
    root: `${api}/handbook`,
    /** The PDF itself, served inline — open it in a new tab for the browser's PDF viewer. */
    file: `${api}/handbook/file`,
  },
  userRequest: {
    root: `${api}/userRequest`,
    getRange: (fromDate: string, toDate: string, requestType: string) =>
      `${api}/userRequest/get/${encodeURIComponent(fromDate)}/${encodeURIComponent(toDate)}/${encodeURIComponent(requestType)}`,
    getByEmployees: (empEmails: string, fromDate: string, toDate: string, requestType: string) =>
      `${api}/userRequest/get/${encodeURIComponent(empEmails)}/${encodeURIComponent(fromDate)}/${encodeURIComponent(toDate)}/${encodeURIComponent(requestType)}`,
    status: `${api}/userRequest/status`,
    undo: `${api}/userRequest/undo`,
    switchDecision: `${api}/userRequest/switchDecision`,
    /** Multipart upload of the client-approval email (on-site employees' leave). */
    attachment: `${api}/userRequest/attachment`,
    attachmentRequirement: `${api}/userRequest/attachment-requirement`,
    cancel: `${api}/userRequest/cancel`,
    leaveManagerOptions: `${api}/leave-request/manager-options`, // @deprecated — use employees.managers
    leaveRecipientOptions: `${api}/leave-request/recipient-options`, // @deprecated — CC is server-assigned
    leaveSummary: `${api}/leave-summary`,
    leaveBalances: `${api}/user/leave-balances`,
    managerTeamOnLeaveToday: `${api}/manager-team-on-leave-today`,
  },

  wfh: {
    managerOptions: `${api}/wfh/manager-options`,
  },

  compOff: {
    earn: `${api}/comp-off/earn`,
    earnProjects: `${api}/comp-off/earn/projects`,
    earnStatus: `${api}/comp-off/earn/status`,
    earnCancel: `${api}/comp-off/earn/cancel`,
    earnManagerOptions: `${api}/comp-off/earn/manager-options`,
    /** @deprecated Backend uses expiry for balance; kept for reference only. */
    balance: `${api}/comp-off/expiry`,
    expiry: `${api}/comp-off/expiry`,
    grants: `${api}/comp-off/grants`,
    grantsForEmployee: (empId: string) =>
      `${api}/comp-off/grants/${encodeURIComponent(empId)}`,
  },

  employees: {
    managers: `${api}/employees/managers`,
    accountManagers: `${api}/employees/account-managers`,
    deliveryManagers: `${api}/employees/delivery-managers`,
  },

  search: `${api}/search`,
  whosOut: `${api}/whos-out`,
  celebrations: `${api}/celebrations`,
  celebrationReact: `${api}/celebrations/react`,
  attendanceToday: `${api}/attendance-today`,
  complianceNudges: `${api}/compliance/nudges`,
  wiki: {
    pages: `${api}/wiki/pages`,
    pageById: (id: number | string) => `${api}/wiki/pages/${encodeURIComponent(id)}`,
    categories: `${api}/wiki/categories`,
  },

  assets: {
    root: `${api}/assets`,
    byId: (id: number | string) => `${api}/assets/${encodeURIComponent(id)}`,
    categories: `${api}/assets/categories`,
    stats: `${api}/assets/stats`,
    roster: `${api}/assets/roster`,
    mine: `${api}/assets/mine`,
    lookup: `${api}/assets/lookup`,
    history: (id: number | string) => `${api}/assets/${encodeURIComponent(id)}/history`,
    assign: (id: number | string) => `${api}/assets/${encodeURIComponent(id)}/assign`,
    return: (id: number | string) => `${api}/assets/${encodeURIComponent(id)}/return`,
    importCsv: `${api}/assets/import-csv`,
  },

  forms: {
    root: `${api}/forms`,
    managed: `${api}/forms/managed`,
    byId: (id: number | string) => `${api}/forms/${encodeURIComponent(id)}`,
    submit: (id: number | string) => `${api}/forms/${encodeURIComponent(id)}/submit`,
    responses: (id: number | string) => `${api}/forms/${encodeURIComponent(id)}/responses`,
    responsesCsv: (id: number | string) => `${api}/forms/${encodeURIComponent(id)}/responses.csv`,
    remind: (id: number | string) => `${api}/forms/${encodeURIComponent(id)}/remind`,
  },

  quickActions: {
    byToken: (token: string) => `${api}/quick-actions/${encodeURIComponent(token)}`,
    decision: (token: string) => `${api}/quick-actions/${encodeURIComponent(token)}/decision`,
  },

  calendar: {
    feedInfo: `${api}/calendar/feed-info`,
    regenerate: `${api}/calendar/feed/regenerate`,
    eventIcs: (id: number | string) => `${api}/calendar/events/${encodeURIComponent(id)}.ics`,
  },

  events: {
    root: `${api}/events`,
    byId: (id: number | string) => `${api}/events/${encodeURIComponent(id)}`,
    rsvp: (id: number | string) => `${api}/events/${encodeURIComponent(id)}/rsvp`,
    attendees: (id: number | string) => `${api}/events/${encodeURIComponent(id)}/attendees`,
  },

  announcements: {
    root: `${api}/announcements`,
    managed: `${api}/announcements/managed`,
    unreadCount: `${api}/announcements/unread-count`,
    byId: (id: number | string) => `${api}/announcements/${encodeURIComponent(id)}`,
    readById: (id: number | string) => `${api}/announcements/${encodeURIComponent(id)}/read`,
    voteById: (id: number | string) => `${api}/announcements/${encodeURIComponent(id)}/vote`,
    pollResultsById: (id: number | string) => `${api}/announcements/${encodeURIComponent(id)}/poll-results`,
  },

  audience: {
    options: `${api}/audience/options`,
  },

  people: {
    lookup: `${api}/people/lookup`,
  },

  push: {
    config: `${api}/push/config`,
    subscriptions: `${api}/push/subscriptions`,
  },

  chat: {
    people: `${api}/chat/people`,
    conversations: `${api}/chat/conversations`,
    unread: `${api}/chat/unread-count`,
    dm: `${api}/chat/dm`,
    channels: `${api}/chat/channels`,
    browse: `${api}/chat/channels/browse`,
    join: (id: number) => `${api}/chat/channels/${id}/join`,
    leave: (id: number) => `${api}/chat/channels/${id}/leave`,
    members: (id: number) => `${api}/chat/channels/${id}/members`,
    conversationMembers: (id: number) => `${api}/chat/conversations/${id}/members`,
    messages: (id: number) => `${api}/chat/conversations/${id}/messages`,
    read: (id: number) => `${api}/chat/conversations/${id}/read`,
    message: (id: number) => `${api}/chat/messages/${id}`,
    attachments: (conversationId: number) => `${api}/chat/conversations/${conversationId}/attachments`,
    attachment: (id: number) => `${api}/chat/attachments/${id}`,
    reactions: (messageId: number) => `${api}/chat/messages/${messageId}/reactions`,
    personPhoto: (userId: number) => `${api}/chat/people/${userId}/photo`,
    report: (id: number) => `${api}/chat/messages/${id}/report`,
    reports: `${api}/chat/reports`,
    resolveReport: (id: number) => `${api}/chat/reports/${id}/resolve`,
  },

  bugReports: {
    root: `${api}/bug-reports`,
    mine: `${api}/bug-reports/mine`,
    byId: (id: number | string) => `${api}/bug-reports/${encodeURIComponent(id)}`,
    attachments: (id: number | string) => `${api}/bug-reports/${encodeURIComponent(id)}/attachments`,
  },

  meetingRooms: {
    root: `${api}/meeting-rooms`,
    byId: (id: number | string) => `${api}/meeting-rooms/${encodeURIComponent(id)}`,
    bookings: (roomId: number | string) =>
      `${api}/meeting-rooms/${encodeURIComponent(roomId)}/bookings`,
    bookingsRoot: `${api}/meeting-room-bookings`,
    bookingById: (id: number | string) => `${api}/meeting-room-bookings/${encodeURIComponent(id)}`,
    myBookings: `${api}/meeting-room-bookings/mine`,
    allBookings: `${api}/meeting-room-bookings`,
  },

  learning: {
    trainings: `${api}/trainings`,
    trainingById: (trainingId: string | number) => `${api}/trainings/${encodeURIComponent(String(trainingId))}`,
    trainers: (trainingId: string | number) =>
      `${api}/trainings/${encodeURIComponent(String(trainingId))}/trainers`,
    trainerById: (trainingId: string | number, trainerUserId: string | number) =>
      `${api}/trainings/${encodeURIComponent(String(trainingId))}/trainers/${encodeURIComponent(String(trainerUserId))}`,
    sessions: (trainingId: string | number) =>
      `${api}/trainings/${encodeURIComponent(String(trainingId))}/sessions`,
    participants: (trainingId: string | number) =>
      `${api}/trainings/${encodeURIComponent(String(trainingId))}/participants`,
    participantByUserId: (trainingId: string | number, userId: string | number) =>
      `${api}/trainings/${encodeURIComponent(String(trainingId))}/participants/${encodeURIComponent(String(userId))}`,
    enroll: (trainingId: string | number) =>
      `${api}/trainings/${encodeURIComponent(String(trainingId))}/enroll`,
    open: `${api}/trainings/open`,
    mine: `${api}/trainings/mine`,
    materials: (trainingId: string | number) =>
      `${api}/trainings/${encodeURIComponent(String(trainingId))}/materials`,
    attendance: (trainingId: string | number, sessionId: string | number) =>
      `${api}/trainings/${encodeURIComponent(String(trainingId))}/sessions/${encodeURIComponent(String(sessionId))}/attendance`,
    assessments: (trainingId: string | number) =>
      `${api}/trainings/${encodeURIComponent(String(trainingId))}/assessments`,
    scores: (trainingId: string | number) =>
      `${api}/trainings/${encodeURIComponent(String(trainingId))}/scores`,
    myMarks: (trainingId: string | number) =>
      `${api}/trainings/${encodeURIComponent(String(trainingId))}/my-marks`,
    marksPublish: (trainingId: string | number, assessmentId: string | number) =>
      `${api}/trainings/${encodeURIComponent(String(trainingId))}/assessments/${encodeURIComponent(String(assessmentId))}/marks/publish`,
    analytics: (trainingId: string | number) =>
      `${api}/trainings/${encodeURIComponent(String(trainingId))}/analytics`,
    myProgress: (trainingId: string | number) =>
      `${api}/trainings/${encodeURIComponent(String(trainingId))}/my-progress`,
    myLearningSummary: `${api}/trainings/my-learning-summary`,
    teamCompletion: `${api}/trainings/team-completion`,
    certificate: (trainingId: string | number) =>
      `${api}/trainings/${encodeURIComponent(String(trainingId))}/certificate`,
  },

  notifications: {
    root: `${api}/notifications`,
    readById: (notificationId: string) =>
      `${api}/notifications/${encodeURIComponent(notificationId)}/read`,
    readAll: `${api}/notifications/read-all`,
    announcement: `${api}/notifications/announcement`,
    deleteRead: `${api}/notifications/delete`,
    subscribe: `${api}/notifications/subscribe`,
  },

  masters: {
    bands: `${api}/masters/bands`,
    departments: `${api}/masters/departments`,
    onboardOptions: `${api}/masters/onboard-options`,
    designations: `${api}/masters/designations`,
    kpiDefinitions: `${api}/masters/kpi-definitions`,
    kpiDefinitionById: (kpiId: string) =>
      `${api}/masters/kpi-definitions/${encodeURIComponent(kpiId)}`,
    kpiDefinitionsImportCsv: `${api}/masters/kpi-definitions/import-csv`,
    kpiPeople: `${api}/masters/kpi-definitions/people`,
    kpiPerson: (userId: number) => `${api}/masters/kpi-definitions/people/${userId}`,
    kpiPersonCopyStandard: (userId: number) => `${api}/masters/kpi-definitions/people/${userId}/copy-standard`,
    webknotValues: `${api}/masters/webknot-values`,
    webknotValueById: (rowId: string) =>
      `${api}/masters/webknot-values/${encodeURIComponent(rowId)}`,
    submissionCycles: `${api}/masters/submission-cycles`,
    pulseScoreSettings: `${api}/masters/pulse-score-settings`,
    submissionCycleByKey: `${api}/masters/submission-cycles/by-key`,
    submissionCycleStatus: `${api}/masters/submission-cycles/is-open`,
    submissionCycleById: (cycleId: string | number) =>
      `${api}/masters/submission-cycles/${encodeURIComponent(cycleId)}`,
    certifications: `${api}/masters/certifications`,
    certificationById: (rowId: string | number) =>
      `${api}/masters/certifications/${encodeURIComponent(String(rowId))}`,
    clients: `${api}/masters/clients`,
    clientById: (clientId: string | number) =>
      `${api}/masters/clients/${encodeURIComponent(String(clientId))}`,
    opportunities: `${api}/masters/opportunities`,
    allocateProjectToClient: (projectId: string | number, clientId: string | number) =>
      `${api}/clients/allocate/${encodeURIComponent(String(projectId))}/client/${encodeURIComponent(String(clientId))}`,
  },

  monthlySubmissions: {
    applicableKpis: `${api}/monthly-submissions/applicable-kpis`,
    webknotValues: `${api}/monthly-submissions/webknot-values`,
    reviewers: `${api}/monthly-submissions/reviewers`,
    myProjects: `${api}/monthly-submissions/my-projects`,
    /** Every active project (system ones excluded) — what an employee picks from. */
    allProjects: `${api}/monthly-submissions/projects`,
    /** Every active Manager / DM / AM except me — who I can choose to review me. */
    managerOptions: `${api}/monthly-submissions/manager-options`,
    myWindow: `${api}/monthly-submissions/my-window`,
    windowCandidates: `${api}/monthly-submissions/window-candidates`,
    draft: `${api}/monthly-submissions/draft`,
    self: `${api}/monthly-submissions/self`,
    me: `${api}/monthly-submissions/me`,
    meHistory: `${api}/monthly-submissions/me/history`,
    meKpiSummary: `${api}/monthly-submissions/me/kpi-summary`,
    user: (userId: string | number) =>
      `${api}/monthly-submissions/user/${encodeURIComponent(String(userId))}`,
    userKpiSummary: (userId: string | number) =>
      `${api}/monthly-submissions/user/${encodeURIComponent(String(userId))}/kpi-summary`,
    managerTeam: `${api}/monthly-submissions/manager/team`,
    managerReview: (submissionId: string | number) =>
      `${api}/monthly-submissions/${encodeURIComponent(String(submissionId))}/manager-review`,
    managerReviewDraft: (submissionId: string | number) =>
      `${api}/monthly-submissions/${encodeURIComponent(String(submissionId))}/manager-review/draft`,
    discussion: (submissionId: string | number) =>
      `${api}/monthly-submissions/${encodeURIComponent(String(submissionId))}/discussion`,
    list: `${api}/monthly-submissions`,
    adminOverview: `${api}/monthly-submissions/admin-overview`,
    insights: `${api}/monthly-submissions/insights`,
    followUp: `${api}/monthly-submissions/follow-up`,
    reminders: `${api}/monthly-submissions/follow-up/reminders`,
    scoreBreakdown: (submissionId: string | number) =>
      `${api}/monthly-submissions/${encodeURIComponent(String(submissionId))}/score-breakdown`,
    adminReview: (submissionId: string | number) =>
      `${api}/monthly-submissions/${encodeURIComponent(String(submissionId))}/admin-review`,
    /** HR/Admin final approval of several manager-reviewed submissions at once. */
    bulkApprove: `${api}/monthly-submissions/admin-review/bulk-approve`,
    adminEdit: (submissionId: string | number) =>
      `${api}/monthly-submissions/${encodeURIComponent(String(submissionId))}/admin-edit`,
    byId: (submissionId: string | number) =>
      `${api}/monthly-submissions/${encodeURIComponent(String(submissionId))}`,
    importCsv: `${api}/monthly-submissions/import-csv`,
  },

  roleAdmin: {
    assignRole: `${api}/roles/assign`,
    setPortalRole: `${api}/roles/set-portal-role`,
    assignRoleLegacy: `${api}/assign-role`,
    assignProjectManager: `${api}/roles/assign-project-manager`,
    schedulerRunAll: `${api}/scheduler/run-all`,
  },

  annualCalendar: {
    root: `${api}/annual-calendar`,
    byYear: (year: string | number) =>
      `${api}/annual-calendar/${encodeURIComponent(String(year))}`,
  },

  holidayCalendar: {
    root: `${api}/holiday-calendars`,
    company: `${api}/holiday-calendars/company`,
    /** The calendar the signed-in person follows (profile calendar, else COMPANY); data is null when none exists. */
    mine: `${api}/holiday-calendars/mine`,
    byId: (id: string | number) =>
      `${api}/holiday-calendars/${encodeURIComponent(String(id))}`,
    importCsv: `${api}/holiday-calendars/import-csv`,
    exportCsv: `${api}/holiday-calendars/export-csv`,
    importAssignmentsCsv: `${api}/holiday-calendars/employee-assignments/import-csv`,
    exportAssignmentsCsv: `${api}/holiday-calendars/employee-assignments/export-csv`,
  },

  skillsMatrix: {
    search: `${api}/skills-matrix/search`,
  },

  seasonalTheme: {
    current: `${api}/settings/seasonal-theme`,
    admin: `${api}/settings/seasonal-theme/admin`,
  },

  holidayCalendarStorage: {
    byYear: (year: string | number) =>
      `${api}/holiday-calendar-storage/${encodeURIComponent(String(year))}`,
  },

  exitInterview: {
    formDefinition: `${api}/exit-interview/form-definition`,
    submit: `${api}/exit-interview`,
    submissions: `${api}/exit-interview/submissions`,
    followUp: `${api}/exit-interview/follow-up`,
    magicLinkContext: (token: string) =>
      `${api}/exit-interview/magic/${encodeURIComponent(token)}`,
    submissionByLookupId: (lookupId: string) =>
      `${api}/exit-interview/submissions/${encodeURIComponent(lookupId)}`,
    minutesOfMeetingByLookupId: (lookupId: string) =>
      `${api}/exit-interview/submissions/${encodeURIComponent(lookupId)}/minutes-of-meeting`,
    resendBulk: `${api}/exit-interview/resend`,
    resend: (empId: string) =>
      `${api}/exit-interview/resend/${encodeURIComponent(empId)}`,
    resubmit: (empId: string) =>
      `${api}/exit-interview/resubmit/${encodeURIComponent(empId)}`,
    deleteSubmission: (lookupId: string) =>
      `${api}/exit-interview/submissions/${encodeURIComponent(lookupId)}`,
  },

  hrReports: {
    headcountDistribution: `${api}/reports/workforce/headcount-distribution`,
    roleBilling: `${api}/reports/workforce/role-wise-billed`,
    experienceBands: `${api}/reports/workforce/experience`,
    utilizationByDepartment: `${api}/reports/utilization/utilization-by-department`,
    utilizationWeekly: `${api}/reports/utilization/weekly`,
    benchAging: `${api}/reports/utilization/bench-aging`,
    attritionOverallPercent: `${api}/reports/attrition/overall-percent`,
    attritionVoluntaryInvoluntary: `${api}/reports/attrition/voluntary-involuntary`,
    attritionRoleWise: `${api}/reports/attrition/role-wise`,
    attritionManagerWise: `${api}/reports/attrition/manager-wise`,
    attritionCriticalSkill: `${api}/reports/attrition/critical-skill`,
    attritionRegretted: `${api}/reports/attrition/regretted`,
    attritionAverageTenure: `${api}/reports/attrition/average-tenure`,
    attritionUpsert: (empId: string) => `${api}/reports/attrition/${encodeURIComponent(empId)}`,
    skillInventory: `${api}/reports/skill-capacity/skill-inventory`,
    contractDistribution: `${api}/reports/compliance/contract-distribution`,
    bgvDashboard: `${api}/reports/bgv`,
    bgvByEmployee: (empId: string) => `${api}/reports/bgv/${encodeURIComponent(empId)}`,
    lop: `${api}/reports/lop`,
    lopExport: `${api}/reports/lop/export`,
    lopSend: `${api}/reports/lop/send`,
    leaveYearExport: `${api}/reports/leave-year/export`,
  },
  referral: {
    jobs: `${api}/jobs`,
    root: `${api}/referrals`,
  },

  apps: {
    base: `${api}/admin/api-keys`,
    byId: (id: number) => `${api}/admin/api-keys/${id}`,
    roles: (id: number) => `${api}/admin/api-keys/${id}/roles`,
    rotate: (id: number) => `${api}/admin/api-keys/${id}/rotate`,
    shares: (id: number) => `${api}/admin/api-keys/${id}/shares`,
    share: (id: number, shareId: number) => `${api}/admin/api-keys/${id}/shares/${shareId}`,
    sharePreview: (id: number) => `${api}/admin/api-keys/${id}/shares/preview`,
  },

  expenses: {
    base: `${api}/expenses`,
    meta: `${api}/expenses/meta`,
    receipts: `${api}/expenses/receipts`,
    export: `${api}/expenses/export`,
    byId: (id: number) => `${api}/expenses/${id}`,
    action: (id: number, action: string) => `${api}/expenses/${id}/${action}`,
    receipt: (id: number, itemId: number) => `${api}/expenses/${id}/items/${itemId}/receipt`,
  },

  spaces: {
    base: `${api}/spaces`,
    byKey: (key: string) => `${api}/spaces/${encodeURIComponent(key)}`,
    personPhoto: (key: string, userId: number) => `${api}/spaces/${encodeURIComponent(key)}/people/${userId}/photo`,
  },

  clientPeople: {
    base: `${api}/client-people`,
    byId: (userId: number) => `${api}/client-people/${userId}`,
    allocations: (userId: number) => `${api}/client-people/${userId}/allocations`,
    allocation: (userId: number, projectId: number) => `${api}/client-people/${userId}/allocations/${projectId}`,
    invite: (userId: number) => `${api}/client-people/${userId}/invite`,
  },

  overwork: {
    base: `${api}/overwork-alerts`,
    acknowledge: (id: number) => `${api}/overwork-alerts/${id}/acknowledge`,
  },

  celebrationPosts: {
    base: `${api}/celebrations/posts`,
    words: `${api}/celebrations/posts/words`,
    skip: `${api}/celebrations/posts/skip`,
    preview: `${api}/celebrations/posts/preview`,
    channels: `${api}/celebrations/channels`,
    channel: (kind: string) => `${api}/celebrations/channels/${kind}`,
  },

  googleChat: {
    status: `${api}/integrations/google-chat/status`,
  },

  googleAccount: {
    mine: `${api}/integrations/google-account`,
    start: `${api}/integrations/google-account/start`,
    finish: `${api}/integrations/google-account/finish`,
  },

  keyShares: {
    preview: `${api}/key-shares/preview`,
    open: `${api}/key-shares/open`,
  },
} as const;

export type EndpointRegistry = typeof endpoints;
