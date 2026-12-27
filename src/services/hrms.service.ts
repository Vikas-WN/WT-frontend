import { endpoints } from "@/api/endpoints";
import type { TimelogDayDecisionRequest, TimelogWeekDecisionRequest, TimelogWeekDecisionResult } from "@/types/timelogReview";
import type { TimelogReportOptions, TimelogReportRequest } from "@/types/timelogReport";
import { apiClient, type ApiEnvelope } from "@/api/httpClient";
import { parseAllocationExtensionListResponse } from "@/utils/allocationExtension";
import type { OnboardListData, OnboardListItem } from "@/types/onboard";
import type {
  OffboardAttritionRecord,
  OffboardLastWorkingDayUpdateRequest,
  OffboardListData,
  OffboardListQuery,
} from "@/types/offboard";
import { parseAllocationListRows, parseDeallocatedAllocationListRows } from "@/utils/allocationList";
import {
  ONBOARD_DATE_FIELDS,
  apiDateToInputValue,
  applyApiDateFields,
  applyApiDateQuery,
  requireApiDateParam,
  toApiDateParam,
} from "@/utils/apiDate";
import { timelogViewerRolesQueryValue } from "@/utils/timelog/viewerRoles";
import type { BandListItem, DepartmentListItem, Designation } from "@/types/masters";
import type {
  PersonKpiOverview,
  PersonKpiSet,
  PersonKpiWritePayload,
  KpiDefinitionItem,
  KpiDefinitionWritePayload,
  SubmissionCycleItem,
  SubmissionCycleWritePayload,
  SubmissionWindowStatus,
  PulseWindowPurpose,
  CertificationItem,
  CertificationWritePayload,
  WebknotValueItem,
  WebknotValueWritePayload,
  PaginatedWebknotValues,
  MonthlySubmissionItem,
  EmployeeSummary,
  PulseScoreSettings,
  PulseScoreSettingsWrite,
  MonthlySubmissionDraftPayload,
  MonthlySubmissionType,
  ManagerReviewSubmitPayload,
  ReviewDiscussion,
  ManagerReviewDraftPatch,
  ManagerReviewDraftState,
  ProjectWithManagers,
  PulseProjectChoice,
  AdminEditPayload,
  AdminReviewSubmitPayload,
  ScoreBreakdown,
  AllTimeKpiSummary,
  AdminMonthlyOverview,
  PulseInsights,
  PulseFollowUp,
  InsightsFilterParams,
} from "@/types/kpi";
import type { TalentPoolRepairResult } from "@/types/talentPool";
import type { WkBusinessSyncStatus } from "@/types/wkBusinessSync";
import type { SeasonalThemeSettings } from "@/types/seasonal";
import type { SkillsSearchResult } from "@/types/skillsMatrix";
import type { MyLearningSummary, TeamTrainingCompletionRow, CertificateOut } from "@/types/learning";
import type {
  PaginatedWikiPages,
  WikiPageCreatePayload,
  WikiPageDetail,
  WikiPageUpdatePayload,
  WikiSpace,
} from "@/types/wiki";
import type {
  AssetAssignPayload,
  AssetAssignmentHistoryItem,
  AssetCreatePayload,
  AssetItem,
  AssetReturnPayload,
  AssetRosterEmployee,
  AssetStats,
  AssetUpdatePayload,
  PaginatedAssets,
} from "@/types/asset";
import type {
  MeetingRoom,
  MeetingRoomBooking,
  MeetingRoomBookingCreatePayload,
  MeetingRoomBookingUpdatePayload,
  MeetingRoomCancelScope,
  MeetingRoomCreatePayload,
  MeetingRoomSeriesResult,
  MeetingRoomUpdatePayload,
} from "@/types/meetingRoom";

export type { OnboardListData, OnboardListItem, OnboardUserResponse } from "@/types/onboard";

/** @deprecated Use OnboardListItem — kept for existing imports. */
export type OnboardItem = OnboardListItem;

export interface PagedData<T> {
  items: T[];
  total: number;
  page: number;
  size: number;
}

export interface EmployeeLeaveBalanceBreakdown {
  primary: number;
  secondary: number;
  carry_forward: number;
  total: number;
}

/** This calendar year: credited, taken (approved / pending) and the balance. */
export interface LeaveYearSummary {
  year: number;
  /** What the year opened with (last year's unused Primary, held as Secondary). */
  carried_forward: number;
  /** Credited so far this year (1.5 a month). */
  accrued: number;
  /** carried_forward + accrued. */
  credited: number;
  taken_approved: number;
  taken_pending: number;
  /** Same as taken_approved. */
  leaves_taken: number;
  balance: number;
}

export interface EmployeeLeaveBalancesData {
  emp_id: string;
  leave: EmployeeLeaveBalanceBreakdown;
  comp_off_balance: number;
  /** Only on the signed-in employee's own current balance. */
  year_summary?: LeaveYearSummary | null;
}

/** What a leave request for some dates would do to the balance (GET /profile/balances/leave-impact). */
export interface LeaveImpactData {
  leave_days: number;
  lop_days: number;
  covered_days: number;
  balance_after: number;
  message: string;
}

export interface LeaveBalancesListItem {
  emp_id: string;
  leave: EmployeeLeaveBalanceBreakdown;
  comp_off_balance: number;
  employee_name?: string;
  email?: string;
}

export interface LeaveBalancesListData {
  current_page: number;
  total_pages: number;
  page_size: number;
  total_elements: number;
  year: number;
  month: number;
  items: LeaveBalancesListItem[];
}

export interface ManagerTeamOnLeaveRow {
  employee_email?: string;
  employee_name?: string;
  project_code?: string;
  project_name?: string;
  leave_date?: string;
}

export interface InvitedUsersQuery {
  fromDate?: string;
  toDate?: string;
  page?: string;
  size?: string;
}

export interface InvitedUsersListData {
  from_date: string;
  to_date: string;
  items: OnboardItem[];
  total: number;
  page: number;
  size: number;
}

export type WhosOutEntryType = "LEAVE" | "WFH" | "WFH_EXCEPTION";

export interface WhosOutEntry {
  type: WhosOutEntryType;
  from_date: string;
  to_date: string;
  is_half_day: boolean;
  /** A multi-day leave that starts / ends on a half day (1.5, 2.5 ... days). */
  half_day_first?: boolean;
  half_day_last?: boolean;
  /** ISO days inside this entry that are mandatory holidays for the person: not leave days, so not shown as out. */
  excluded_dates?: string[];
}

export interface WhosOutPerson {
  emp_id: string | null;
  name: string;
  email: string;
  entries: WhosOutEntry[];
}

export interface WhosOutHoliday {
  date: string;
  name: string;
  is_optional: boolean;
}

export interface TeamTimeCalendarData {
  pending?: Record<string, Record<string, number>>;
  from_date: string;
  to_date: string;
  people: Array<{ email: string; name: string; emp_id: string | null }>;
  /** Approved hours: email → ISO day → hours. */
  hours: Record<string, Record<string, number>>;
  /** Approved leave / WFH: email → entries. */
  absences: Record<string, WhosOutEntry[]>;
  holidays: WhosOutHoliday[];
}

export interface WhosOutData {
  from_date: string;
  to_date: string;
  scope: "team" | "org";
  people: WhosOutPerson[];
  holidays: WhosOutHoliday[];
}

/**
 * The API serialises every date as dd/mm/yyyy (DATE_API_CONTRACT.md), but the Who's Out
 * views bucket and compare days as ISO yyyy-mm-dd strings. Left as-is, every entry fell
 * outside the month and the page and Home card both reported "everyone's in".
 */
function whosOutIsoDate(value: string): string {
  return apiDateToInputValue(value) || value;
}

function normalizeWhosOutDates(data: WhosOutData): WhosOutData {
  return {
    ...data,
    from_date: whosOutIsoDate(data.from_date),
    to_date: whosOutIsoDate(data.to_date),
    people: (data.people ?? []).map((person) => ({
      ...person,
      entries: (person.entries ?? []).map((entry) => ({
        ...entry,
        from_date: whosOutIsoDate(entry.from_date),
        to_date: whosOutIsoDate(entry.to_date),
      })),
    })),
    holidays: (data.holidays ?? []).map((holiday) => ({
      ...holiday,
      date: whosOutIsoDate(holiday.date),
    })),
  };
}

export interface SearchHit {
  kind: "employee" | "project" | "client" | "announcement" | "event" | "form";
  id: string;
  title: string;
  subtitle: string | null;
  badge: string | null;
  /** Raw stored profile-photo reference for employee hits (resolve via
   *  resolveProfilePhotoSrc). Null for projects / clients. */
  image: string | null;
  ref: string;
}

export interface GlobalSearchResults {
  query: string;
  employees: SearchHit[];
  projects: SearchHit[];
  clients: SearchHit[];
  /** Content the person can already open. Absent when talking to an older backend. */
  announcements?: SearchHit[];
  events?: SearchHit[];
  forms?: SearchHit[];
  total: number;
}

export type CelebrationKind = "birthday" | "anniversary";

export interface CelebrationReactionCount {
  emoji: string;
  count: number;
}

export interface CelebrationEntry {
  user_id: number;
  emp_id: string | null;
  name: string;
  email: string;
  month: number; // 1-12
  day: number;
  next_date: string; // ISO date, next occurrence from today
  days_until: number;
  /** Years of service as of next_date — set for anniversaries only. */
  years: number | null;
  /** Calendar year of next_date — the key reactions are stored against. */
  occurrence_year: number;
  reactions: CelebrationReactionCount[];
  my_reaction: string | null;
}

export interface CelebrationsData {
  birthdays: CelebrationEntry[];
  anniversaries: CelebrationEntry[];
}

export interface AttendanceEmployee {
  emp_id: string | null;
  name: string;
  email: string;
  department: string | null;
}

export interface AttendanceBucket {
  count: number;
  employees: AttendanceEmployee[];
}

export interface AttendanceSnapshot {
  date: string;
  total_active: number;
  office: AttendanceBucket;
  work_from_home: AttendanceBucket;
  on_leave: AttendanceBucket;
}

export interface ComplianceFlagItem {
  emp_id: string | null;
  name: string;
  email: string;
  status: string;
  flags: string[];
  last_working_day?: string | null;
}

export type ComplianceCategory = "missing_documents" | "missing_personal_info" | "exit_survey_pending";

export interface ComplianceCounts {
  missing_documents: number;
  missing_personal_info: number;
  exit_survey_pending: number;
  total_flagged: number;
}

export interface ComplianceNudgesData {
  items: ComplianceFlagItem[];
  counts: ComplianceCounts;
  page: number;
  page_size: number;
  total: number;
  total_pages: number;
}

export interface NotificationItem {
  id: number;
  type?: string;
  title: string;
  message: string;
  is_read: boolean;
  created_at: string;
  sender_id?: number | null;
  sender_email?: string | null;
  /** Exact in-app page to open, set by the backend when it knows the record. */
  action_url?: string | null;
}

export interface LopReportRow {
  emp_id: string;
  name: string;
  email: string;
  employee_type: string;
  band: string;
  primary_balance: number;
  secondary_balance: number;
  lop_days: number;
}

export interface LopReportData {
  year: number;
  month: number;
  month_label: string;
  period_label: string;
  generated_on: string;
  finance_email: string;
  total_employees: number;
  total_lop_days: number;
  rows: LopReportRow[];
}

export interface LopReportSendResult {
  finance_email: string;
  period_label: string;
  total_employees: number;
  total_lop_days: number;
  filename: string;
}

export type AllocationExtensionRequestStatus = "PENDING" | "APPROVED" | "REJECTED";

export interface ApiPage<T> {
  current_page: number;
  total_pages: number;
  page_size: number;
  total_elements: number;
  data: T[];
}

/** GET /allocation/active-non-bench — active non-bench allocations (paginated). */
export interface ActiveNonBenchAllocationsPage {
  current_page: number;
  total_pages: number;
  page_size: number;
  total_elements: number;
  allocations: unknown[];
}

export interface LeaveManagerOption {
  email: string;
  name: string;
  status?: string | null;
  employee_id?: string | null;
  project_code?: string | null;
  project_name?: string | null;
}

export interface LeaveRecipientOption {
  email: string;
  name: string;
  status?: string | null;
  emp_id?: string | null;
}

export interface AllocationExtensionRequestRow {
  id: number;
  employee_name: string;
  employee_email: string;
  project_code: string;
  project_name: string;
  current_end_date: string | null;
  requested_end_date: string;
  extension_days: number | null;
  current_allocated_percent: number;
  requested_allocated_percent: number;
  reason: string | null;
  requested_by_name: string;
  status: AllocationExtensionRequestStatus;
  reviewed_by_name: string | null;
  reviewed_at: string | null;
  created_at: string;
  updated_at: string | null;
}

export interface AnnualCalendarItem {
  id: number;
  year: number;
  title: string;
  document_link: string | null;
  created_by_name: string | null;
  created_at: string | null;
  updated_at: string | null;
}

export interface HolidayCalendarItem {
  id: number;
  code: string;
  name: string;
  description: string | null;
  is_active: boolean;
  holiday_count: number;
  created_at: string | null;
  updated_at: string | null;
}

export interface HolidayCalendarDetail extends HolidayCalendarItem {
  holidays: Array<{
    id: number;
    holiday_date: string;
    name: string;
    is_optional: boolean;
  }>;
}

export interface CsvImportResult {
  processed: number;
  skipped: number;
  errors?: string[];
}

/**
 * A handful of `/masters/*` list endpoints (bands, departments, KPI
 * definitions without a band+department filter) return a bare JSON array
 * instead of the `{ message, data }` envelope every other endpoint uses —
 * same inconsistency already worked around in utils/learning/trainers.ts and
 * participants.ts. Normalize so callers can keep doing `res.data`.
 */
function toEnvelope<T>(res: ApiEnvelope<T> | T): ApiEnvelope<T> {
  if (Array.isArray(res)) return { message: "", data: res as T };
  // A bare object response (e.g. SubmissionWindowStatus's `response_model`
  // isn't wrapped in GenericResponse either) has no top-level `data` key —
  // a real envelope always does.
  if (res && typeof res === "object" && !("data" in res)) {
    return { message: "", data: res as T };
  }
  return res as ApiEnvelope<T>;
}

/** Read page 0, then the remaining pages (up to maxPages) in parallel, and parse every row. */
async function fetchEveryPage(
  get: (page: string, size: string) => Promise<unknown>,
  parse: (data: unknown) => Array<Record<string, unknown>>,
  maxPages: number
): Promise<Array<Record<string, unknown>>> {
  const size = "200";
  const first = await get("0", size);
  const firstData = ((first as { data?: unknown }).data ?? first) as { total_pages?: number; totalPages?: number } | null;
  const totalPages = Math.min(Number(firstData?.total_pages ?? firstData?.totalPages ?? 1) || 1, maxPages);
  const rest = await Promise.all(Array.from({ length: Math.max(0, totalPages - 1) }, (_, i) => get(String(i + 1), size)));
  return [first, ...rest].flatMap((res) => parse((res as { data?: unknown }).data ?? res));
}

export const hrmsService = {
  getOnboardList(params: Record<string, string>) {
    return apiClient.get<ApiEnvelope<OnboardListData>>(endpoints.user.onboard, {
      query: params,
    });
  },

  /** GET /user/offboard — paginated list of offboarded employees. */
  getOffboardList(params: OffboardListQuery = {}) {
    const query: Record<string, string> = {};
    if (params.page != null) query.page = String(params.page);
    if (params.size != null) query.size = String(params.size);
    if (params.search?.trim()) query.search = params.search.trim();
    if (params.type?.trim()) query.type = params.type.trim();
    if (params.fromDate?.trim()) query.fromDate = params.fromDate.trim();
    if (params.toDate?.trim()) query.toDate = params.toDate.trim();
    return apiClient.get<ApiEnvelope<OffboardListData>>(endpoints.user.offboardList, {
      query: applyApiDateQuery(query, ["fromDate", "toDate"]),
    });
  },

  /** GET /user/invited — invited employees in a date range (default last 7 days on backend). */
  getInvitedUsers(params: InvitedUsersQuery) {
    const query: Record<string, string> = {};
    if (params.fromDate?.trim()) query.fromDate = params.fromDate.trim();
    if (params.toDate?.trim()) query.toDate = params.toDate.trim();
    if (params.page != null) query.page = String(params.page);
    if (params.size != null) query.size = String(params.size);
    return apiClient.get<ApiEnvelope<InvitedUsersListData>>(endpoints.user.invited, {
      query: applyApiDateQuery(query, ["fromDate", "toDate"]),
    });
  },

  /** GET /user?email= or empId= — contract: fetch user profile */
  getUser(params: { email?: string; empId?: string }) {
    const query: Record<string, string> = {};
    const email = params.email?.trim();
    const empId = params.empId?.trim();
    if (email) query.email = email;
    if (empId) query.empId = empId;
    return apiClient.get<ApiEnvelope<unknown>>(endpoints.user.lookup, { query });
  },

  createOnboard(payload: Record<string, unknown>) {
    const body = applyApiDateFields(payload, ONBOARD_DATE_FIELDS);
    return apiClient.post<ApiEnvelope<unknown>>(endpoints.user.onboard, {
      contentType: "application/json",
      body: JSON.stringify(body),
    });
  },

  /** POST /user/onboard/resend-invite — INVITED or ONBOARDING users only. */
  resendOnboardInvite(payload: { email: string }) {
    const email = payload.email.trim().toLowerCase();
    return apiClient.post<ApiEnvelope<unknown>>(endpoints.user.resendOnboardInvite, {
      contentType: "application/json",
      body: JSON.stringify({ email }),
    });
  },

  completeMyOnboarding(formData: FormData) {
    // Multiple document uploads (resume/Aadhaar/PAN/photo) can take longer than
    // the default request timeout on a slow connection — give it more room.
    return apiClient.put<ApiEnvelope<unknown>>(endpoints.user.onboard, {
      body: formData,
      timeoutMs: 60_000,
    });
  },

  offboardEmployee(
    empId: string,
    payload: {
      resignation_date?: string;
      exit_type: "VOLUNTARY" | "INVOLUNTARY" | "CONTRACTUAL";
      last_working_day?: string;
      reason?: string | null;
      expected_behavior?: string | null;
      critical_skill?: string | null;
      is_regretted?: boolean;
    }
  ) {
    const body = applyApiDateFields(payload as Record<string, unknown>, [
      "last_working_day",
      "resignation_date",
    ]);
    return apiClient.post<
      ApiEnvelope<{
        emp_id: string;
        status: string;
        employee_name: string;
        exit_type: string;
        reason: string | null;
        critical_skill: string | null;
        is_regretted: boolean;
        resignation_date: string;
        last_working_day: string;
        notice_period_days: number;
        designation: string | null;
        band_name: string | null;
        band_role: string | null;
        project_manager: string | null;
      }>
    >(endpoints.user.offboard(empId), {
      contentType: "application/json",
      body: JSON.stringify(body),
    });
  },

  /** HR/Admin: change the Last Working Day of an already-offboarded employee. */
  updateOffboardLastWorkingDay(empId: string, payload: OffboardLastWorkingDayUpdateRequest) {
    return apiClient.patch<ApiEnvelope<OffboardAttritionRecord>>(
      endpoints.user.offboardLastWorkingDay(empId),
      {
        contentType: "application/json",
        body: JSON.stringify(payload),
      }
    );
  },

  getMyProfile() {
    return apiClient.get<ApiEnvelope<unknown>>(endpoints.profile.self);
  },

  updateMyProfile(fd: FormData) {
    // May include a profile photo / relieving letter / payslip upload — give it
    // more room than the default request timeout on a slow connection.
    return apiClient.put<ApiEnvelope<unknown>>(endpoints.profile.self, {
      body: fd,
      timeoutMs: 60_000,
    });
  },

  searchSkillsMatrix(query: string) {
    return apiClient.get<SkillsSearchResult>(endpoints.skillsMatrix.search, { query: { q: query } });
  },

  async getSeasonalTheme() {
    type Theme = { active: string | null; label: string | null };
    const result = await apiClient.get<Theme | ApiEnvelope<Theme>>(endpoints.seasonalTheme.current);
    return "data" in result ? result.data : result;
  },

  async getSeasonalThemeSettings() {
    const result = await apiClient.get<SeasonalThemeSettings | ApiEnvelope<SeasonalThemeSettings>>(endpoints.seasonalTheme.admin);
    return "data" in result ? result.data : result;
  },

  updateSeasonalThemeSettings(payload: { enabled: boolean; themes: string[] }) {
    return apiClient.put<SeasonalThemeSettings>(endpoints.seasonalTheme.current, {
      contentType: "application/json",
      body: JSON.stringify(payload),
    });
  },

  getMyPreferences() {
    return apiClient.get<ApiEnvelope<unknown>>(endpoints.profile.preferences);
  },

  updateMyPreferences(payload: Record<string, unknown>) {
    return apiClient.put<ApiEnvelope<unknown>>(endpoints.profile.preferences, {
      contentType: "application/json",
      body: JSON.stringify(payload),
    });
  },

  getEmployeeProfile(empId: string) {
    return apiClient.get<ApiEnvelope<unknown>>(endpoints.profile.employeeById(empId));
  },

  updateEmployeeProfile(empId: string, payload: Record<string, unknown>) {
    return apiClient.put<ApiEnvelope<unknown>>(endpoints.profile.employeeById(empId), {
      contentType: "application/json",
      body: JSON.stringify(payload),
    });
  },

  /** DELETE /api/v1/employee-profile/{empId} — soft-delete (ROLE_ADMIN). */
  deleteEmployee(empId: string) {
    return apiClient.delete<ApiEnvelope<unknown>>(endpoints.profile.employeeById(empId));
  },

  updateEmployeeUserType(
    empId: string,
    payload: { user_type: string; transition_date?: string; band_id?: number; role?: string }
  ) {
    return apiClient.put<ApiEnvelope<unknown>>(endpoints.profile.employeeUserType(empId), {
      contentType: "application/json",
      body: JSON.stringify(payload),
    });
  },

  getMyLeaveBalance() {
    return apiClient.get<ApiEnvelope<EmployeeLeaveBalancesData>>(endpoints.profile.myBalances);
  },

  getMyLeaveImpact(params: {
    fromDate: string;
    toDate: string;
    isHalfDay: boolean;
    halfDayFirst?: boolean;
    halfDayLast?: boolean;
  }) {
    return apiClient.get<ApiEnvelope<LeaveImpactData>>(endpoints.profile.myLeaveImpact, {
      query: {
        ...applyApiDateQuery({ fromDate: params.fromDate, toDate: params.toDate }, ["fromDate", "toDate"]),
        isHalfDay: String(params.isHalfDay),
        ...(params.halfDayFirst ? { halfDayFirst: "true" } : {}),
        ...(params.halfDayLast ? { halfDayLast: "true" } : {}),
      },
    });
  },

  getEmployeeLeaveBalances(empId: string) {
    return apiClient.get<ApiEnvelope<EmployeeLeaveBalancesData>>(
      endpoints.profile.employeeBalances(empId)
    );
  },

  /** GET /api/v1/employee-resume — list resumes (account manager). */
  getEmployeeResumes(params: Record<string, string> = {}) {
    return apiClient.get<ApiEnvelope<unknown>>(endpoints.employeeResume.root, { query: params });
  },

  /** Download resume file for an employee (tries primary then alternate path). */
  async downloadEmployeeResume(empId: string): Promise<Blob> {
    const id = String(empId).trim();
    if (!id) throw new Error("Employee ID is required to download a resume.");
    try {
      return await apiClient.get<Blob>(endpoints.employeeResume.download(id), {
        responseType: "blob",
      });
    } catch {
      return apiClient.get<Blob>(endpoints.employeeResume.downloadAlt(id), {
        responseType: "blob",
      });
    }
  },

  /** GET /api/v1/timelog/get/{empEmail}/{logDate} — logDate is dd/mm/yyyy */
  getTimelogByEmployeeAndDate(empEmail: string, logDate: string) {
    const normalized = requireApiDateParam(logDate, "Log date");
    return apiClient.get<ApiEnvelope<unknown>>(
      endpoints.timelog.legacyGetByDate(empEmail, normalized),
      { query: { page: "0", size: "200" } }
    );
  },

  getAllocations(params: Record<string, string>) {
    return apiClient.get<ApiEnvelope<PagedData<unknown>>>(endpoints.allocation.root, { query: params });
  },

  /**
   * Every allocation row, across pages: GET /allocation returns at most 200 per call (oldest first), so reading
   * only the first page silently dropped the newest allocations once there were more than 200.
   */
  fetchAllAllocationPages(params: Record<string, string>, maxPages = 25): Promise<Array<Record<string, unknown>>> {
    return fetchEveryPage((page, size) => this.getAllocations({ ...params, page, size }), parseAllocationListRows, maxPages);
  },

  /** Every deallocated allocation (allocation history), across pages. */
  fetchAllDeallocatedAllocationPages(maxPages = 25): Promise<Array<Record<string, unknown>>> {
    return fetchEveryPage((page, size) => this.getDeallocatedAllocations({ page, size }), parseDeallocatedAllocationListRows, maxPages);
  },

  /** GET /allocation/employee — allocations for one employee (ROLE_HR | ROLE_ADMIN). */
  getEmployeeAllocations(params: {
    userEmail?: string;
    userId?: number;
    scope?: "current_and_future" | "all";
  }) {
    const query: Record<string, string> = {};
    if (params.userId != null && Number.isFinite(params.userId)) {
      query.userId = String(params.userId);
    } else if (params.userEmail?.trim()) {
      query.userEmail = params.userEmail.trim();
    }
    if (params.scope) query.scope = params.scope;
    return apiClient.get<ApiEnvelope<unknown>>(endpoints.allocation.employee, { query });
  },

  /** GET /allocation/{allocationId} — single allocation detail. */
  getAllocationById(allocationId: string) {
    return apiClient.get<ApiEnvelope<unknown>>(endpoints.allocation.byId(allocationId));
  },

  /** GET /allocation/talent-pool — active BENCH roster (ROLE_HR). */
  /** GET — when clients and projects were last pulled from WK Business, and whether it worked. */
  getWkBusinessSyncStatus() {
    return apiClient.get<ApiEnvelope<WkBusinessSyncStatus>>(endpoints.project.wkSync);
  },

  /** POST — pull every client and project from WK Business now. */
  runWkBusinessSync() {
    return apiClient.post<ApiEnvelope<WkBusinessSyncStatus>>(endpoints.project.wkSync, { timeoutMs: 120_000 });
  },

  /** POST — find people in the talent pool and on a project over 100%; with dryRun=false, fix them. */
  repairTalentPoolDoubleAllocation(dryRun: boolean) {
    return apiClient.post<ApiEnvelope<TalentPoolRepairResult>>(endpoints.allocation.talentPoolRepair, {
      query: { dry_run: String(dryRun) },
    });
  },

  getTalentPool(params: { page?: number; size?: number; search?: string } = {}) {
    const query: Record<string, string | number> = {
      page: params.page ?? 0,
      size: params.size ?? 50,
    };
    if (params.search?.trim()) query.search = params.search.trim();
    return apiClient.get<ApiEnvelope<unknown>>(endpoints.allocation.talentPool, { query });
  },

  /** GET /allocation/talent-pool/unallocated — pagination / search. */
  getTalentPoolUnallocated(params: { page?: number; size?: number; search?: string } = {}) {
    const query: Record<string, string | number> = {
      page: params.page ?? 0,
      size: params.size ?? 50,
    };
    if (params.search?.trim()) query.search = params.search.trim();
    return apiClient.get<ApiEnvelope<unknown>>(endpoints.allocation.talentPoolUnallocated, {
      query,
    });
  },

  /** GET /allocation/talent-pool/dashboard — initial load; read data.on_bench + data.unallocated. */
  getTalentPoolDashboard(
    params: {
      search?: string;
      onBenchPage?: number;
      onBenchSize?: number;
      unallocatedPage?: number;
      unallocatedSize?: number;
    } = {}
  ) {
    const query: Record<string, string | number> = {
      onBenchPage: params.onBenchPage ?? 0,
      onBenchSize: params.onBenchSize ?? 50,
      unallocatedPage: params.unallocatedPage ?? 0,
      unallocatedSize: params.unallocatedSize ?? 50,
    };
    if (params.search?.trim()) query.search = params.search.trim();
    return apiClient.get<ApiEnvelope<unknown>>(endpoints.allocation.talentPoolDashboard, {
      query,
    });
  },

  /** GET /allocation/deallocated — soft-deleted allocation history (ROLE_HR | ROLE_ADMIN) */
  getDeallocatedAllocations(
    params: {
      page?: string;
      size?: string;
      projectCode?: string;
      userEmail?: string;
      search?: string;
      fromDate?: string;
      toDate?: string;
    } = {}
  ) {
    const query: Record<string, string> = {
      page: params.page ?? "0",
      size: params.size ?? "50",
    };
    if (params.projectCode?.trim()) query.projectCode = params.projectCode.trim();
    if (params.userEmail?.trim()) query.userEmail = params.userEmail.trim();
    if (params.search?.trim()) query.search = params.search.trim();
    if (params.fromDate?.trim()) query.fromDate = params.fromDate.trim();
    if (params.toDate?.trim()) query.toDate = params.toDate.trim();
    return apiClient.get<ApiEnvelope<unknown>>(endpoints.allocation.deallocated, { query });
  },

  getActiveNonBenchAllocations(params: { page?: string; size?: string } = {}) {
    const query: Record<string, string> = {};
    if (params.page != null) query.page = String(params.page);
    if (params.size != null) query.size = String(params.size);
    return apiClient.get<ApiEnvelope<ActiveNonBenchAllocationsPage>>(
      endpoints.allocation.activeNonBench,
      { query }
    );
  },

  async fetchAllActiveNonBenchAllocations(pageSize = 200): Promise<Array<Record<string, unknown>>> {
    const all: Array<Record<string, unknown>> = [];
    let page = 0;
    let totalPages = 1;
    while (page < totalPages) {
      const res = await hrmsService.getActiveNonBenchAllocations({
        page: String(page),
        size: String(pageSize),
      });
      const payload = ((res as { data?: unknown }).data ?? res) as Record<string, unknown>;
      const rows = parseAllocationListRows(payload);
      all.push(...rows);
      const tp = Number(payload.total_pages ?? payload.totalPages);
      totalPages = Number.isFinite(tp) && tp > 0 ? tp : page + 1;
      if (!rows.length) break;
      page += 1;
    }
    return all;
  },

  getMyAllocations() {
    return apiClient.get<ApiEnvelope<unknown[]>>(endpoints.allocation.user);
  },

  getMyAllocationsDetail() {
    return apiClient.get<ApiEnvelope<unknown>>(endpoints.allocation.userDetail);
  },

  getColleagueProfile(empId: string) {
    return apiClient.get<ApiEnvelope<unknown>>(endpoints.allocation.colleagueProfile(empId));
  },

  getAllocationRoles(params: Record<string, string> = {}) {
    return apiClient.get<ApiEnvelope<unknown[]>>(endpoints.allocation.roles, { query: params });
  },

  createAllocationRole(payload: { name: string }) {
    return apiClient.post<ApiEnvelope<unknown>>(endpoints.allocation.roles, {
      contentType: "application/json",
      body: JSON.stringify({ name: payload.name.trim() }),
    });
  },

  /** GET /allocation/percentages — ROLE_HR | ROLE_ADMIN */
  getAllocationPercentages(params: { designation?: string; role?: string } = {}) {
    const query: Record<string, string> = {};
    const designation = params.designation?.trim() || params.role?.trim();
    if (designation) query.designation = designation;
    return apiClient.get<ApiEnvelope<unknown>>(endpoints.allocation.percentages, { query });
  },

  /** GET /allocation/employees — paginated directory for allocate form */
  getAllocationEmployees(params: { page?: string; size?: string; search?: string } = {}) {
    const query: Record<string, string> = {
      page: params.page ?? "0",
      size: params.size ?? "200",
    };
    if (params.search?.trim()) query.search = params.search.trim();
    return apiClient.get<ApiEnvelope<{ items?: unknown[] }>>(endpoints.allocation.employees, {
      query,
    });
  },

  /** GET /allocation/project-employees — projectId or projectCode (required) */
  getAllocationProjectEmployees(
    params: { projectCode?: string; projectId?: string | number; search?: string } = {}
  ) {
    const query: Record<string, string> = {};
    const id =
      params.projectId !== undefined && params.projectId !== null && params.projectId !== ""
        ? String(params.projectId).trim()
        : "";
    const code = params.projectCode?.trim() ?? "";
    if (id) query.projectId = id;
    else if (code) {
      if (/^\d+$/.test(code)) query.projectId = code;
      else query.projectCode = code;
    }
    if (params.search?.trim()) query.search = params.search.trim();
    return apiClient.get<
      ApiEnvelope<{
        items?: unknown[];
        projectId?: number;
        projectCode?: string;
        projectName?: string;
      }>
    >(endpoints.allocation.projectEmployees, { query });
  },

  /** GET /allocation/forecasting — ROLE_HR */
  getAllocationForecasting(
    params: {
      days?: number;
      page?: number;
      size?: number;
      projectCode?: string;
      search?: string;
    } = {}
  ) {
    const query: Record<string, string> = {
      days: Number.isFinite(params.days) ? String(params.days) : "90",
      page: String(params.page ?? 0),
      size: String(params.size ?? 50),
    };
    if (params.projectCode?.trim()) query.projectCode = params.projectCode.trim();
    if (params.search?.trim()) query.search = params.search.trim();
    return apiClient.get<ApiEnvelope<unknown>>(endpoints.allocation.forecasting, { query });
  },

  createAllocation(payload: Record<string, unknown>) {
    return apiClient.post<ApiEnvelope<unknown>>(endpoints.allocation.root, {
      contentType: "application/json",
      body: JSON.stringify(payload),
    });
  },

  updateAllocation(allocationId: string, payload: Record<string, unknown>) {
    return apiClient.put<ApiEnvelope<unknown>>(endpoints.allocation.byId(allocationId), {
      contentType: "application/json",
      body: JSON.stringify(payload),
    });
  },

  /** Soft-deletes allocation; response data is the deallocated row. */
  deleteAllocation(allocationId: string) {
    return apiClient.delete<ApiEnvelope<Record<string, unknown>>>(
      endpoints.allocation.byId(allocationId)
    );
  },

  getProjects(params: Record<string, string>) {
    return apiClient.get<ApiEnvelope<PagedData<unknown>>>(endpoints.project.list, { query: params });
  },

  getAllProjects(params: Record<string, string> = {}) {
    return apiClient.get<ApiEnvelope<PagedData<unknown>>>(endpoints.project.listAll, { query: params });
  },

  /** GET /monthly-submissions/my-projects — my active projects, each with the managers who'll review it. */
  getMyPulseProjects() {
    return apiClient.get<ProjectWithManagers[]>(endpoints.monthlySubmissions.myProjects);
  },

  /** Every active project an employee can say they worked on. */
  getAllPulseProjects() {
    return apiClient.get<PulseProjectChoice[]>(endpoints.monthlySubmissions.allProjects);
  },

  /** The managers I can choose to review my self-review. */
  getPulseManagerOptions() {
    return apiClient.get<EmployeeSummary[]>(endpoints.monthlySubmissions.managerOptions);
  },

  getAssignedProjects() {
    return apiClient.get<ApiEnvelope<unknown[]>>(endpoints.project.assignedToUser);
  },

  /** GET /project/types — ROLE_HR | ROLE_ADMIN | ROLE_MANAGER */
  getProjectTypes(params: { activeOnly?: boolean } = {}) {
    const query: Record<string, string> = {};
    if (params.activeOnly !== undefined) {
      query.activeOnly = String(params.activeOnly);
    }
    return apiClient.get<ApiEnvelope<unknown[]>>(endpoints.project.types, { query });
  },

  /** POST /project — body uses snake_case (project_code, project_name, project_type, …). */
  createProject(payload: Record<string, unknown>) {
    const body = applyApiDateFields(
      {
        project_code: payload.project_code ?? payload.projectCode,
        project_name: payload.project_name ?? payload.projectName,
        project_type: payload.project_type ?? payload.projectType,
        client_id: payload.client_id ?? payload.clientId ?? null,
        client_name: payload.client_name ?? payload.clientName ?? null,
        account_manager_email: payload.account_manager_email ?? payload.accountManagerEmail,
        start_date: payload.start_date ?? payload.startDate,
        end_date: payload.end_date ?? payload.endDate,
        opportunity_ids: payload.opportunity_ids ?? payload.opportunityIds ?? [],
      },
      ["start_date", "end_date"]
    );
    if (!body.start_date) delete body.start_date;
    if (!body.end_date) delete body.end_date;
    return apiClient.post<ApiEnvelope<unknown>>(endpoints.project.createOne, {
      contentType: "application/json",
      body: JSON.stringify(body),
    });
  },

  /** GET /project?projectCode= — HR */
  getProjectByCode(projectCode: string) {
    return apiClient.get<ApiEnvelope<unknown>>(endpoints.project.getOne, {
      query: { projectCode },
    });
  },

  /** PUT /project/{projectCode} — HR/Admin */
  updateProject(projectCode: string, payload: Record<string, unknown>) {
    const body = applyApiDateFields(
      {
        project_name: payload.project_name ?? payload.projectName,
        project_type: payload.project_type ?? payload.projectType,
        client_id: payload.client_id ?? payload.clientId ?? null,
        client_name: payload.client_name ?? payload.clientName ?? null,
        account_manager_email: payload.account_manager_email ?? payload.accountManagerEmail,
        start_date: payload.start_date ?? payload.startDate,
        end_date: payload.end_date ?? payload.endDate,
        is_active: payload.is_active ?? payload.isActive,
      },
      ["start_date", "end_date"]
    );
    if (body.start_date == null || body.start_date === "") delete body.start_date;
    if (body.end_date == null || body.end_date === "") delete body.end_date;
    if (body.client_id == null) delete body.client_id;
    if (body.client_name == null || body.client_name === "") delete body.client_name;
    if (body.is_active === undefined) delete body.is_active;
    return apiClient.put<ApiEnvelope<unknown>>(endpoints.project.byCode(projectCode), {
      contentType: "application/json",
      body: JSON.stringify(body),
    });
  },

  /** DELETE /project/{projectCode} — soft-delete (HR/Admin) */
  deleteProject(projectCode: string) {
    return apiClient.delete<ApiEnvelope<unknown>>(endpoints.project.byCode(projectCode));
  },

  /** GET /project/manager-emails?projectName= */
  getProjectManagerEmails(projectName: string) {
    return apiClient.get<ApiEnvelope<unknown>>(endpoints.project.managerEmailsByProjectName, {
      query: { projectName: projectName.trim() },
    });
  },

  /** POST /projects — body: CreateProjectRequest[] — ROLE_ADMIN per contract */
  createProjectsBulk(payload: Array<Record<string, unknown>>) {
    const body = payload.map((item) => {
      const row = applyApiDateFields(
        {
          project_code: item.project_code ?? item.projectCode,
          project_name: item.project_name ?? item.projectName,
          project_type: item.project_type ?? item.projectType,
          client_id: item.client_id ?? item.clientId ?? null,
          client_name: item.client_name ?? item.clientName ?? null,
          account_manager_email: item.account_manager_email ?? item.accountManagerEmail,
          start_date: item.start_date ?? item.startDate,
          end_date: item.end_date ?? item.endDate,
        },
        ["start_date", "end_date"]
      );
      if (!row.start_date) delete row.start_date;
      if (!row.end_date) delete row.end_date;
      return row;
    });
    return apiClient.post<ApiEnvelope<unknown>>(endpoints.project.createBulk, {
      contentType: "application/json",
      body: JSON.stringify(body),
    });
  },

  /** ROLE_MANAGER */
  getManagerProjects() {
    return apiClient.get<ApiEnvelope<unknown>>(endpoints.project.managerProjects);
  },

  getManagerProjectsWithRoles() {
    return apiClient.get<ApiEnvelope<unknown>>(endpoints.project.managerProjectsWithRoles);
  },

  getTimelogs(params: Record<string, string>) {
    return apiClient.get<ApiEnvelope<PagedData<unknown>>>(endpoints.timelog.root, { query: params });
  },

  getTimelogOptions() {
    return apiClient.get<ApiEnvelope<unknown>>(endpoints.timelog.options);
  },

  /** GET /timelog/manager-options — Managers (ROLE_MANAGER) on the selected project. */
  getTimelogManagerOptions(params?: { search?: string; projectCode?: string }) {
    const query: Record<string, string> = {};
    if (params?.search?.trim()) query.search = params.search.trim();
    if (params?.projectCode?.trim()) {
      query.projectCode = params.projectCode.trim().toUpperCase();
    }
    return apiClient.get<ApiEnvelope<Array<{ employee_id?: string | null; name: string; email: string }>>>(
      endpoints.timelog.managerOptions,
      { query }
    );
  },

  getTimelogWeek(params: {
    weekStart: string;
    employeeEmail?: string;
    viewerRoles?: string[];
  }) {
    const weekStart = params.weekStart.trim();
    const query: Record<string, string> = {
      weekStart,
      week_start: weekStart,
    };
    // Dual-format so either backend convention works.
    const slash = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(weekStart);
    const iso = /^(\d{4})-(\d{2})-(\d{2})$/.exec(weekStart);
    if (slash) {
      query.weekStartIso = `${slash[3]}-${slash[2]}-${slash[1]}`;
    } else if (iso) {
      query.weekStartDmy = `${iso[3]}/${iso[2]}/${iso[1]}`;
      // Also set week_start as dd/mm/yyyy for backends that expect that shape.
      query.week_start = `${iso[3]}/${iso[2]}/${iso[1]}`;
    }
    if (params.employeeEmail?.trim()) {
      const email = params.employeeEmail.trim().toLowerCase();
      query.employeeEmail = email;
      query.employee_email = email;
    }
    const viewerRoles = timelogViewerRolesQueryValue(params.viewerRoles ?? []);
    if (viewerRoles) {
      query.viewer_roles = viewerRoles;
      query.viewerRoles = viewerRoles;
    }
    return apiClient.get<ApiEnvelope<unknown>>(endpoints.timelog.week, { query });
  },

  getTimelogEmployeeEntries(params: {
    employeeEmail: string;
    startDate: string;
    endDate: string;
    viewerRoles?: string[];
  }) {
    const email = params.employeeEmail.trim().toLowerCase();
    const startDate = params.startDate.trim();
    const endDate = params.endDate.trim();
    const query: Record<string, string> = {
      employeeEmail: email,
      employee_email: email,
      startDate,
      start_date: startDate,
      endDate,
      end_date: endDate,
    };
    const startIso = /^(\d{4})-(\d{2})-(\d{2})$/.exec(startDate);
    const endIso = /^(\d{4})-(\d{2})-(\d{2})$/.exec(endDate);
    if (startIso) {
      query.start_date = `${startIso[3]}/${startIso[2]}/${startIso[1]}`;
    }
    if (endIso) {
      query.end_date = `${endIso[3]}/${endIso[2]}/${endIso[1]}`;
    }
    const viewerRoles = timelogViewerRolesQueryValue(params.viewerRoles ?? []);
    if (viewerRoles) {
      query.viewer_roles = viewerRoles;
      query.viewerRoles = viewerRoles;
    }
    return apiClient.get<ApiEnvelope<unknown>>(endpoints.timelog.employeeEntries, { query });
  },

  getTimelogProjects() {
    return apiClient.get<ApiEnvelope<unknown>>(endpoints.timelog.projects);
  },

  getTimelogProjectWeekTotals(projectCode: string, weekStart: string) {
    const week = weekStart.trim();
    return apiClient.get<ApiEnvelope<unknown>>(
      endpoints.timelog.projectWeekTotals(projectCode),
      { query: { weekStart: week, week_start: week } }
    );
  },

  getTimelogWeekTotalsBatch(payload: { weekStarts: string[]; employeeEmails: string[] }) {
    return apiClient.post<ApiEnvelope<Record<string, Record<string, number>>>>(
      endpoints.timelog.weekTotalsBatch,
      {
        contentType: "application/json",
        body: JSON.stringify(payload),
      }
    );
  },

  /** GET /timelog/team/calendar — a month of approved hours per person per day plus leave, WFH and holidays. */
  getEscalatedTimelogs() {
    return apiClient.get<ApiEnvelope<import("@/hooks/timelog/useDayTimelog.types").DayTimelogEntry[]>>(endpoints.timelog.escalations);
  },

  getTeamTimeCalendar(params: { year: number; month: number; weekStart?: string }) {
    return apiClient.get<ApiEnvelope<TeamTimeCalendarData>>(endpoints.timelog.teamCalendar, {
      query: { weekStart: params.weekStart, year: String(params.year), month: String(params.month) },
    });
  },

  saveTimelogWeek(payload: Record<string, unknown>) {
    const weekStart = String(payload.weekStart ?? payload.week_start ?? "");
    const body: Record<string, unknown> = {
      ...payload,
      week_start: weekStart,
      weekStart,
    };
    return apiClient.put<ApiEnvelope<unknown>>(endpoints.timelog.week, {
      contentType: "application/json",
      body: JSON.stringify(body),
    });
  },

  submitTimelogWeek(payload: {
    week_start?: string;
    weekStart?: string;
    employee_email?: string;
    employeeEmail?: string;
    primary_manager_emails?: string[];
    primaryManagerEmails?: string[];
  }) {
    const weekStart = payload.weekStart ?? payload.week_start ?? "";
    const body: Record<string, unknown> = {
      week_start: weekStart,
      weekStart,
    };
    const employeeEmail = payload.employeeEmail ?? payload.employee_email;
    if (employeeEmail) {
      body.employee_email = employeeEmail;
      body.employeeEmail = employeeEmail;
    }
    const managers = payload.primaryManagerEmails ?? payload.primary_manager_emails;
    if (managers?.length) {
      body.primary_manager_emails = managers;
      body.primaryManagerEmails = managers;
    }
    return apiClient.post<ApiEnvelope<unknown>>(endpoints.timelog.weekSubmit, {
      contentType: "application/json",
      body: JSON.stringify(body),
    });
  },

  submitTimelog(payload: {
    project_code: string;
    log_date: string;
    hours: number;
    start_time?: string;
    end_time?: string;
    task_category?: string;
    sub_category?: string | null;
    description?: string | null;
    primary_manager_emails?: string[];
    primaryManagerEmails?: string[];
  }) {
    const managers = payload.primaryManagerEmails ?? payload.primary_manager_emails;
    const body: Record<string, unknown> = {
      project_code: payload.project_code,
      projectCode: payload.project_code,
      log_date: payload.log_date,
      date: payload.log_date,
      hours: payload.hours,
      loggedHours: payload.hours,
      task_category: payload.task_category,
      taskCategory: payload.task_category,
      sub_category: payload.sub_category,
      subCategory: payload.sub_category,
      description: payload.description,
    };
    if (managers?.length) {
      body.primary_manager_emails = managers;
      body.primaryManagerEmails = managers;
    }
    return apiClient.post<ApiEnvelope<unknown>>(endpoints.timelog.root, {
      contentType: "application/json",
      body: JSON.stringify(body),
    });
  },

  createTimelogDraft(payload: {
    project_code: string;
    project_name?: string | null;
    primary_manager_emails?: string[];
    primaryManagerEmails?: string[];
    log_date: string;
    hours: number;
    task_category?: string;
    sub_category?: string | null;
    description?: string | null;
  }) {
    return apiClient.post<ApiEnvelope<unknown>>(endpoints.timelog.draft, {
      contentType: "application/json",
      body: JSON.stringify(payload),
    });
  },

  submitTimelogDate(payload: {
    log_date?: string;
    date?: string;
    primary_manager_emails?: string[];
    primaryManagerEmails?: string[];
  }) {
    const date = payload.date ?? payload.log_date ?? "";
    const managers = payload.primaryManagerEmails ?? payload.primary_manager_emails;
    const body: Record<string, unknown> = {
      log_date: date,
      date,
    };
    if (managers?.length) {
      body.primary_manager_emails = managers;
      body.primaryManagerEmails = managers;
    }
    return apiClient.post<ApiEnvelope<unknown>>(endpoints.timelog.submitDate, {
      contentType: "application/json",
      body: JSON.stringify(body),
    });
  },

  updateTimelogEntry(timelogId: number, payload: {
    project_code: string;
    project_name?: string | null;
    primary_manager_emails?: string[];
    primaryManagerEmails?: string[];
    log_date: string;
    hours: number;
    start_time?: string;
    end_time?: string;
    task_category: string;
    sub_category?: string | null;
    description?: string | null;
  }) {
    return apiClient.put<ApiEnvelope<unknown>>(endpoints.timelog.byId(String(timelogId)), {
      contentType: "application/json",
      body: JSON.stringify(payload),
    });
  },

  deleteTimelogEntry(timelogId: number) {
    return apiClient.delete<ApiEnvelope<unknown>>(endpoints.timelog.byId(String(timelogId)));
  },

  updateTimelogStatus(payload: {
    timelog_id: number;
    status: "APPROVED" | "REJECTED";
    manager_comment?: string | null;
  }) {
    const body: Record<string, unknown> = {
      timelog_id: payload.timelog_id,
      timelogId: payload.timelog_id,
      status: payload.status,
    };
    if (payload.manager_comment) {
      body.manager_comment = payload.manager_comment;
      body.approverComment = payload.manager_comment;
      body.approver_comment = payload.manager_comment;
    }
    return apiClient.put<ApiEnvelope<unknown>>(endpoints.timelog.status, {
      contentType: "application/json",
      body: JSON.stringify(body),
    });
  },

  /** Approve or reject every submitted entry one person logged in a Monday–Sunday week (PUT /timelog/status/week). */
  decideTimelogWeek(payload: TimelogWeekDecisionRequest) {
    return apiClient.put<ApiEnvelope<TimelogWeekDecisionResult>>(endpoints.timelog.statusWeek, {
      contentType: "application/json",
      body: JSON.stringify(payload),
    });
  },

  /** Approve or reject every submitted entry one person logged on one day, in one request (PUT /timelog/status/day). */
  decideTimelogDay(payload: TimelogDayDecisionRequest) {
    return apiClient.put<ApiEnvelope<TimelogWeekDecisionResult>>(endpoints.timelog.statusDay, {
      contentType: "application/json",
      body: JSON.stringify(payload),
    });
  },

  updateTimelogStatusBatch(payload: {
    employee_email: string;
    project_code: string;
    log_date: string;
    status: "APPROVED" | "REJECTED";
    manager_comment?: string | null;
  }) {
    const body: Record<string, unknown> = {
      employee_email: payload.employee_email,
      employeeEmail: payload.employee_email,
      project_code: payload.project_code,
      projectCode: payload.project_code,
      log_date: payload.log_date,
      date: payload.log_date,
      status: payload.status,
    };
    if (payload.manager_comment) {
      body.manager_comment = payload.manager_comment;
      body.approverComment = payload.manager_comment;
      body.approver_comment = payload.manager_comment;
    }
    return apiClient.put<ApiEnvelope<unknown>>(endpoints.timelog.statusBatch, {
      contentType: "application/json",
      body: JSON.stringify(body),
    });
  },

  getLeaveSummary(params: Record<string, string>) {
    return apiClient.get<ApiEnvelope<unknown>>(endpoints.userRequest.leaveSummary, { query: params });
  },

  /** GET /user/leave-balances — paginated org balances (ROLE_HR | ROLE_ADMIN). */
  getLeaveBalancesList(params: {
    page?: number;
    size?: number;
    search?: string;
    type?: string;
    band?: string;
    year?: number;
    month?: number;
  } = {}, signal?: AbortSignal) {
    const query: Record<string, string> = {
      page: String(params.page ?? 0),
      size: String(Math.min(params.size ?? 50, 500)),
    };
    if (params.search?.trim()) query.search = params.search.trim();
    if (params.type?.trim()) query.type = params.type.trim();
    if (params.band?.trim()) query.band = params.band.trim();
    if (params.year != null) query.year = String(params.year);
    if (params.month != null) query.month = String(params.month);
    return apiClient.get<ApiEnvelope<LeaveBalancesListData>>(endpoints.userRequest.leaveBalances, {
      query,
      signal,
    });
  },

  /** PATCH /employee-profile/{empId}/balances — HR/Admin edit of primary/secondary/carry-forward (values may be negative) and available comp-off (not negative). */
  updateLeaveBalance(
    empId: string,
    payload: { primary?: number; secondary?: number; carry_forward?: number; comp_off?: number; year?: number; month?: number }
  ) {
    return apiClient.patch<ApiEnvelope<LeaveBalancesListItem>>(endpoints.profile.employeeBalances(empId), {
      contentType: "application/json",
      body: JSON.stringify(payload),
    });
  },

  /** GET /manager-team-on-leave-today — ROLE_MANAGER. */
  getManagerTeamOnLeaveToday(params: { asOfDate?: string } = {}) {
    const query: Record<string, string> = {};
    if (params.asOfDate?.trim()) query.asOfDate = params.asOfDate.trim();
    return apiClient.get<ApiEnvelope<ManagerTeamOnLeaveRow[]>>(
      endpoints.userRequest.managerTeamOnLeaveToday,
      { query }
    );
  },

  getLeaveManagerOptions(params?: { search?: string }, signal?: AbortSignal) {
    const query: Record<string, string> = {};
    if (params?.search?.trim()) query.search = params.search.trim();
    // Prefer /employees/managers (Role=Manager/DM, any user type). Legacy leave-request path kept as alias.
    return apiClient.get<ApiEnvelope<{ items: LeaveManagerOption[] } | LeaveManagerOption[]>>(
      endpoints.employees.managers,
      { query, signal }
    );
  },

  getWfhManagerOptions() {
    return apiClient.get<ApiEnvelope<{ items: LeaveManagerOption[] }>>(
      endpoints.wfh.managerOptions
    );
  },

  getLeaveRecipientOptions(params?: { search?: string }) {
    const query: Record<string, string> = {};
    if (params?.search?.trim()) query.search = params.search.trim();
    return apiClient.get<ApiEnvelope<{ items: LeaveRecipientOption[] }>>(
      endpoints.userRequest.leaveRecipientOptions,
      { query }
    );
  },

  getNotifications(params: Record<string, string>) {
    return apiClient.get<ApiEnvelope<PagedData<NotificationItem>>>(endpoints.notifications.root, {
      query: params,
    });
  },

  /** Command-palette cross-entity search (employees / projects / clients). */
  globalSearch(q: string, signal?: AbortSignal) {
    return apiClient.get<ApiEnvelope<GlobalSearchResults>>(endpoints.search, {
      query: { q },
      signal,
    });
  },

  /** Who's-out team calendar: approved leave / WFH + holidays over a range. */
  async getWhosOut(params: {
    from?: string;
    to?: string;
    scope?: "team" | "org";
    department?: string;
  }) {
    const query = Object.fromEntries(
      Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== "")
    ) as Record<string, string>;
    const res = await apiClient.get<ApiEnvelope<WhosOutData>>(endpoints.whosOut, { query });
    return res.data ? { ...res, data: normalizeWhosOutDates(res.data) } : res;
  },

  /** Recurring birthdays & work anniversaries — org-wide, every role. */
  getCelebrations() {
    return apiClient.get<ApiEnvelope<CelebrationsData>>(endpoints.celebrations);
  },

  /** Toggle an emoji reaction on a today's birthday/anniversary entry. */
  reactToCelebration(payload: {
    celebrant_user_id: number;
    kind: CelebrationKind;
    occurrence_year: number;
    emoji: string;
  }) {
    return apiClient.post<ApiEnvelope<null>>(endpoints.celebrationReact, {
      contentType: "application/json",
      body: JSON.stringify(payload),
    });
  },

  /** Today's office / WFH / on-leave headcount + employee lists (HR/Admin). */
  getAttendanceToday() {
    return apiClient.get<ApiEnvelope<AttendanceSnapshot>>(endpoints.attendanceToday);
  },

  /** Proactive compliance flags: missing documents, missing DOB/personal email,
   *  Serving Notice employees nearing LWD with no exit survey (HR/Admin).
   *  Paginated per category. */
  getComplianceNudges(params: {
    category: ComplianceCategory;
    page?: number;
    pageSize?: number;
    q?: string;
  }, signal?: AbortSignal) {
    const query: Record<string, string> = {
      category: params.category,
      page: String(params.page ?? 0),
      page_size: String(params.pageSize ?? 10),
    };
    if (params.q?.trim()) query.q = params.q.trim();
    return apiClient.get<ApiEnvelope<ComplianceNudgesData>>(endpoints.complianceNudges, { query, signal });
  },

  /** Company Policies & Handbook. "space" stays on the wire for API parity with the backend. */
  listWikiPages(params: {
    space: WikiSpace;
    page?: number;
    size?: number;
    category?: string;
    search?: string;
  }, signal?: AbortSignal) {
    const query: Record<string, string> = { space: params.space };
    if (params.page != null) query.page = String(params.page);
    if (params.size != null) query.size = String(params.size);
    if (params.category?.trim()) query.category = params.category.trim();
    if (params.search?.trim()) query.search = params.search.trim();
    return apiClient.get<ApiEnvelope<PaginatedWikiPages>>(endpoints.wiki.pages, { query, signal });
  },

  listWikiCategories(space: WikiSpace) {
    return apiClient.get<ApiEnvelope<string[]>>(endpoints.wiki.categories, { query: { space } });
  },

  getWikiPage(id: number) {
    return apiClient.get<ApiEnvelope<WikiPageDetail>>(endpoints.wiki.pageById(id));
  },

  createWikiPage(payload: WikiPageCreatePayload) {
    return apiClient.post<ApiEnvelope<WikiPageDetail>>(endpoints.wiki.pages, {
      contentType: "application/json",
      body: JSON.stringify(payload),
    });
  },

  updateWikiPage(id: number, payload: WikiPageUpdatePayload) {
    return apiClient.put<ApiEnvelope<WikiPageDetail>>(endpoints.wiki.pageById(id), {
      contentType: "application/json",
      body: JSON.stringify(payload),
    });
  },

  deleteWikiPage(id: number) {
    return apiClient.delete<ApiEnvelope<unknown>>(endpoints.wiki.pageById(id));
  },

  /** Asset Tracking (Office Admin / HR / Admin). */
  listAssets(
    params: { page?: number; size?: number; category?: string; status?: string; search?: string } = {},
    signal?: AbortSignal
  ) {
    const query: Record<string, string> = {};
    if (params.page != null) query.page = String(params.page);
    if (params.size != null) query.size = String(params.size);
    if (params.category?.trim()) query.category = params.category.trim();
    if (params.status?.trim()) query.status = params.status.trim();
    if (params.search?.trim()) query.search = params.search.trim();
    return apiClient.get<ApiEnvelope<PaginatedAssets>>(endpoints.assets.root, { query, signal });
  },

  listAssetCategories() {
    return apiClient.get<ApiEnvelope<string[]>>(endpoints.assets.categories);
  },

  getAssetStats() {
    return apiClient.get<ApiEnvelope<AssetStats>>(endpoints.assets.stats);
  },

  importAssetsCsv(file: File) {
    const fd = new FormData();
    fd.append("file", file);
    return apiClient.post<ApiEnvelope<unknown>>(endpoints.assets.importCsv, {
      body: fd,
      timeoutMs: 60_000,
    });
  },

  searchAssetRoster(search?: string, signal?: AbortSignal) {
    const query: Record<string, string> = {};
    if (search?.trim()) query.search = search.trim();
    return apiClient.get<ApiEnvelope<AssetRosterEmployee[]>>(endpoints.assets.roster, { query, signal });
  },

  getMyAssets() {
    return apiClient.get<ApiEnvelope<AssetItem[]>>(endpoints.assets.mine);
  },

  getAsset(id: number) {
    return apiClient.get<ApiEnvelope<AssetItem>>(endpoints.assets.byId(id));
  },

  getAssetByTag(tag: string) {
    return apiClient.get<ApiEnvelope<AssetItem>>(endpoints.assets.lookup, {
      query: { tag: tag.trim() },
    });
  },

  getAssetHistory(id: number) {
    return apiClient.get<ApiEnvelope<AssetAssignmentHistoryItem[]>>(endpoints.assets.history(id));
  },

  createAsset(payload: AssetCreatePayload) {
    return apiClient.post<ApiEnvelope<AssetItem>>(endpoints.assets.root, {
      contentType: "application/json",
      body: JSON.stringify(payload),
    });
  },

  updateAsset(id: number, payload: AssetUpdatePayload) {
    return apiClient.put<ApiEnvelope<AssetItem>>(endpoints.assets.byId(id), {
      contentType: "application/json",
      body: JSON.stringify(payload),
    });
  },

  deleteAsset(id: number) {
    return apiClient.delete<ApiEnvelope<unknown>>(endpoints.assets.byId(id));
  },

  assignAsset(id: number, payload: AssetAssignPayload) {
    return apiClient.post<ApiEnvelope<AssetItem>>(endpoints.assets.assign(id), {
      contentType: "application/json",
      body: JSON.stringify(payload),
    });
  },

  returnAsset(id: number, payload: AssetReturnPayload) {
    return apiClient.post<ApiEnvelope<AssetItem>>(endpoints.assets.return(id), {
      contentType: "application/json",
      body: JSON.stringify(payload),
    });
  },

  /** Meeting Room Booking. Room registration is Office Admin/HR/Admin;
   *  booking is every authenticated employee, including those roles. */
  listMeetingRooms(includeInactive = false) {
    const query = includeInactive ? { include_inactive: "true" } : undefined;
    return apiClient.get<ApiEnvelope<MeetingRoom[]>>(endpoints.meetingRooms.root, { query });
  },

  getMeetingRoom(id: number) {
    return apiClient.get<ApiEnvelope<MeetingRoom>>(endpoints.meetingRooms.byId(id));
  },

  createMeetingRoom(payload: MeetingRoomCreatePayload) {
    return apiClient.post<ApiEnvelope<MeetingRoom>>(endpoints.meetingRooms.root, {
      contentType: "application/json",
      body: JSON.stringify(payload),
    });
  },

  updateMeetingRoom(id: number, payload: MeetingRoomUpdatePayload) {
    return apiClient.put<ApiEnvelope<MeetingRoom>>(endpoints.meetingRooms.byId(id), {
      contentType: "application/json",
      body: JSON.stringify(payload),
    });
  },

  deactivateMeetingRoom(id: number) {
    return apiClient.delete<ApiEnvelope<unknown>>(endpoints.meetingRooms.byId(id));
  },

  getMeetingRoomBookings(roomId: number, params: { from?: string; to?: string } = {}) {
    const query: Record<string, string> = {};
    if (params.from) query.from = params.from;
    if (params.to) query.to = params.to;
    return apiClient.get<ApiEnvelope<MeetingRoomBooking[]>>(endpoints.meetingRooms.bookings(roomId), {
      query,
    });
  },

  /** Everyone's bookings across all rooms (or one) — the shared schedule. from/to are ISO instants. */
  getAllMeetingRoomBookings(params: { roomId?: number; from?: string; to?: string } = {}) {
    const query: Record<string, string> = {};
    if (params.roomId != null) query.room_id = String(params.roomId);
    if (params.from) query.from = params.from;
    if (params.to) query.to = params.to;
    return apiClient.get<ApiEnvelope<MeetingRoomBooking[]>>(endpoints.meetingRooms.allBookings, { query });
  },

  getMyMeetingRoomBookings(upcomingOnly = false) {
    const query = upcomingOnly ? { upcoming_only: "true" } : undefined;
    return apiClient.get<ApiEnvelope<MeetingRoomBooking[]>>(endpoints.meetingRooms.myBookings, { query });
  },

  /** One booking, or — when `payload.recurrence` is set — the series (days booked and days skipped). */
  createMeetingRoomBooking(payload: MeetingRoomBookingCreatePayload) {
    return apiClient.post<ApiEnvelope<MeetingRoomBooking | MeetingRoomSeriesResult>>(endpoints.meetingRooms.bookingsRoot, {
      contentType: "application/json",
      body: JSON.stringify(payload),
    });
  },

  updateMeetingRoomBooking(id: number, payload: MeetingRoomBookingUpdatePayload) {
    return apiClient.put<ApiEnvelope<MeetingRoomBooking>>(endpoints.meetingRooms.bookingById(id), {
      contentType: "application/json",
      body: JSON.stringify(payload),
    });
  },

  /** `scope: "upcoming"` also cancels every later day of a repeating booking's series. */
  cancelMeetingRoomBooking(id: number, scope: MeetingRoomCancelScope = "this") {
    return apiClient.delete<ApiEnvelope<{ id: number; cancelled: number }>>(
      endpoints.meetingRooms.bookingById(id),
      scope === "this" ? {} : { query: { scope } }
    );
  },

  markAllNotificationsRead() {
    return apiClient.put<ApiEnvelope<unknown>>(endpoints.notifications.readAll);
  },

  markNotificationRead(notificationId: string) {
    return apiClient.put<ApiEnvelope<unknown>>(endpoints.notifications.readById(notificationId));
  },

  uploadFile(url: string, file: File) {
    const fd = new FormData();
    fd.append("file", file);
    // Bulk Excel imports etc. can take longer than the default request timeout.
    return apiClient.post<ApiEnvelope<unknown>>(url, { body: fd, timeoutMs: 60_000 });
  },

  getBands(params: { search?: string; userType?: string } = {}) {
    const query: Record<string, string> = {};
    if (params.search?.trim()) query.search = params.search.trim();
    if (params.userType?.trim()) query.user_type = params.userType.trim();
    return apiClient
      .get<ApiEnvelope<BandListItem[]> | BandListItem[]>(endpoints.masters.bands, { query })
      .then(toEnvelope);
  },

  getDepartments() {
    return apiClient
      .get<ApiEnvelope<DepartmentListItem[]> | DepartmentListItem[]>(endpoints.masters.departments)
      .then(toEnvelope);
  },

  /** GET /masters/onboard-options — `{ message, data: { categories, ... } }`. */
  getOnboardOptions() {
    return apiClient.get<ApiEnvelope<unknown>>(endpoints.masters.onboardOptions);
  },

  /** GET /masters/designations — bare array, optional `search`. */
  searchDesignations(params: { band_id: number; department: string; search?: string }, signal?: AbortSignal) {
    const query: Record<string, string> = {
      band_id: String(params.band_id),
      department: params.department,
    };
    if (params.search?.trim()) query.search = params.search.trim();
    return apiClient.get<ApiEnvelope<Designation[]>>(endpoints.masters.designations, { query, signal });
  },

  /** POST /masters/designations — bare object (HR/Admin). */
  createDesignation(body: { band_id: number; department: string; name: string }) {
    return apiClient.post<ApiEnvelope<Designation>>(endpoints.masters.designations, {
      contentType: "application/json",
      body: JSON.stringify(body),
    });
  },

  /** @deprecated Use searchDesignations — kept for legacy callers */
  getDesignations(params: { band_id: string; department: string }) {
    return this.searchDesignations({
      band_id: Number(params.band_id),
      department: params.department,
    });
  },

  /** @deprecated Use getKpiDefinitions — kept for legacy callers */
  getKpis(params: Record<string, string>) {
    return apiClient.get<unknown>(endpoints.masters.kpiDefinitions, { query: params });
  },

  /** Pass band_id + department to get every KPI for that combination
   *  (unpaginated); omit both for a plain paginated list. */
  getKpiDefinitions(params: { bandId?: number; department?: string; activeOnly?: boolean } = {}) {
    const query: Record<string, string> = {};
    if (params.bandId != null) query.band_id = String(params.bandId);
    if (params.department?.trim()) query.department = params.department.trim();
    if (params.activeOnly) query.active_only = "true";
    return apiClient
      .get<ApiEnvelope<KpiDefinitionItem[]> | KpiDefinitionItem[]>(endpoints.masters.kpiDefinitions, {
        query,
      })
      .then(toEnvelope);
  },

  /** Everyone who has their own KPI set (HR/Admin). */
  getPeopleWithKpis() {
    return apiClient.get<PersonKpiOverview[]>(endpoints.masters.kpiPeople);
  },

  getPersonKpis(userId: number) {
    return apiClient.get<PersonKpiSet>(endpoints.masters.kpiPerson(userId));
  },

  addPersonKpi(userId: number, payload: PersonKpiWritePayload) {
    return apiClient.post<PersonKpiSet>(endpoints.masters.kpiPerson(userId), { contentType: "application/json", body: JSON.stringify(payload) });
  },

  copyStandardKpis(userId: number) {
    return apiClient.post<PersonKpiSet>(endpoints.masters.kpiPersonCopyStandard(userId), { contentType: "application/json", body: "{}" });
  },

  revertPersonKpis(userId: number) {
    return apiClient.delete<PersonKpiSet>(endpoints.masters.kpiPerson(userId));
  },

  createKpiDefinition(payload: KpiDefinitionWritePayload) {
    return apiClient.post<ApiEnvelope<KpiDefinitionItem>>(endpoints.masters.kpiDefinitions, {
      contentType: "application/json",
      body: JSON.stringify(payload),
    });
  },

  updateKpiDefinition(kpiId: number, payload: Partial<KpiDefinitionWritePayload>) {
    return apiClient.put<ApiEnvelope<KpiDefinitionItem>>(
      endpoints.masters.kpiDefinitionById(String(kpiId)),
      { contentType: "application/json", body: JSON.stringify(payload) }
    );
  },

  deleteKpiDefinition(kpiId: number) {
    return apiClient.delete<ApiEnvelope<unknown>>(
      endpoints.masters.kpiDefinitionById(String(kpiId))
    );
  },

  /** The KPI submission "portal" — HR opens/closes it per cycle key + scope. */
  getSubmissionCycles() {
    return apiClient
      .get<ApiEnvelope<SubmissionCycleItem[]> | SubmissionCycleItem[]>(endpoints.masters.submissionCycles)
      .then(toEnvelope);
  },

  getSubmissionWindowStatus(params: { scope?: string; cycleKey?: string } = {}) {
    const query: Record<string, string> = {};
    if (params.scope?.trim()) query.scope = params.scope.trim();
    if (params.cycleKey?.trim()) query.cycle_key = params.cycleKey.trim();
    return apiClient
      .get<ApiEnvelope<SubmissionWindowStatus> | SubmissionWindowStatus>(
        endpoints.masters.submissionCycleStatus,
        { query }
      )
      .then(toEnvelope);
  },

  /** My own window for a month, resolved server-side from my role: GLOBAL, my
   *  audience's (EMPLOYEE, or MANAGER for managers) or my individual one. */
  getMyPulseWindow(params: { month: string; purpose: PulseWindowPurpose }) {
    return apiClient.get<SubmissionWindowStatus>(endpoints.monthlySubmissions.myWindow, {
      query: { month: params.month, purpose: params.purpose },
    });
  },

  /** HR/Admin: active employees to open an individual window for. */
  searchPulseWindowCandidates(query: string, signal?: AbortSignal) {
    return apiClient.get<EmployeeSummary[]>(endpoints.monthlySubmissions.windowCandidates, {
      query: query.trim() ? { q: query.trim() } : undefined,
      signal,
    });
  },

  createSubmissionCycle(payload: SubmissionCycleWritePayload) {
    return apiClient.post<ApiEnvelope<SubmissionCycleItem>>(endpoints.masters.submissionCycles, {
      contentType: "application/json",
      body: JSON.stringify(payload),
    });
  },

  updateSubmissionCycle(cycleId: number, payload: Partial<SubmissionCycleWritePayload>) {
    return apiClient.put<ApiEnvelope<SubmissionCycleItem>>(
      endpoints.masters.submissionCycleById(cycleId),
      { contentType: "application/json", body: JSON.stringify(payload) }
    );
  },

  deleteSubmissionCycle(cycleId: number) {
    return apiClient.delete<ApiEnvelope<unknown>>(endpoints.masters.submissionCycleById(cycleId));
  },

  // --- WebKnot values catalog (bare paginated/object responses — no envelope) ---

  getWebknotValues(params: { limit?: number; offset?: number; activeOnly?: boolean } = {}) {
    const query: Record<string, string> = {};
    if (params.limit != null) query.limit = String(params.limit);
    if (params.offset != null) query.offset = String(params.offset);
    if (params.activeOnly) query.active_only = "true";
    return apiClient.get<PaginatedWebknotValues>(endpoints.masters.webknotValues, { query });
  },

  createWebknotValue(payload: WebknotValueWritePayload) {
    return apiClient.post<WebknotValueItem>(endpoints.masters.webknotValues, {
      contentType: "application/json",
      body: JSON.stringify(payload),
    });
  },

  updateWebknotValue(rowId: number, payload: Partial<WebknotValueWritePayload>) {
    return apiClient.put<WebknotValueItem>(endpoints.masters.webknotValueById(String(rowId)), {
      contentType: "application/json",
      body: JSON.stringify(payload),
    });
  },

  deleteWebknotValue(rowId: number) {
    return apiClient.delete<unknown>(endpoints.masters.webknotValueById(String(rowId)));
  },

  // --- Certifications catalog (bare array/object responses — no envelope) ---

  getCertifications(params: { activeOnly?: boolean } = {}) {
    const query: Record<string, string> = {};
    if (params.activeOnly) query.active_only = "true";
    return apiClient.get<CertificationItem[]>(endpoints.masters.certifications, { query });
  },

  createCertification(payload: CertificationWritePayload) {
    return apiClient.post<CertificationItem>(endpoints.masters.certifications, {
      contentType: "application/json",
      body: JSON.stringify(payload),
    });
  },

  updateCertification(rowId: number, payload: Partial<CertificationWritePayload>) {
    return apiClient.put<CertificationItem>(endpoints.masters.certificationById(rowId), {
      contentType: "application/json",
      body: JSON.stringify(payload),
    });
  },

  deleteCertification(rowId: number) {
    return apiClient.delete<unknown>(endpoints.masters.certificationById(rowId));
  },

  // --- Pulse: monthly self-review submissions (bare array/object responses) ---

  getApplicableKpis() {
    return apiClient.get<KpiDefinitionItem[]>(endpoints.monthlySubmissions.applicableKpis);
  },

  getActiveWebknotValues() {
    return apiClient.get<WebknotValueItem[]>(endpoints.monthlySubmissions.webknotValues);
  },

  getPulseScoreSettings() {
    return apiClient.get<PulseScoreSettings>(endpoints.masters.pulseScoreSettings);
  },

  updatePulseScoreSettings(payload: PulseScoreSettingsWrite) {
    return apiClient.put<PulseScoreSettings>(endpoints.masters.pulseScoreSettings, {
      contentType: "application/json",
      body: JSON.stringify(payload),
    });
  },

  resetPulseScoreSettings() {
    return apiClient.delete<PulseScoreSettings>(endpoints.masters.pulseScoreSettings);
  },

  /** Admins an HR team member can choose to review their own self-review. */
  getPulseAdminReviewers() {
    return apiClient.get<EmployeeSummary[]>(endpoints.monthlySubmissions.reviewers);
  },

  getMonthlySubmissionDraft(params: { month: string; submissionType?: MonthlySubmissionType }) {
    return apiClient.get<MonthlySubmissionItem>(endpoints.monthlySubmissions.draft, {
      query: {
        month: params.month,
        submission_type: params.submissionType ?? "EMPLOYEE_MONTHLY_SUBMISSION",
      },
    });
  },

  /** `leaving`: the page is closing or being hidden, so ask the browser to finish the request even if the tab goes
   *  away. Browsers cap a keepalive body at 64 KB; a bigger draft is sent as a normal request instead. */
  saveMonthlySubmissionDraft(payload: MonthlySubmissionDraftPayload, options: { leaving?: boolean } = {}) {
    const body = JSON.stringify(payload);
    return apiClient.put<MonthlySubmissionItem>(endpoints.monthlySubmissions.draft, {
      contentType: "application/json",
      body,
      keepalive: Boolean(options.leaving) && new Blob([body]).size < 60_000,
    });
  },

  submitMonthlySubmission(payload: MonthlySubmissionDraftPayload) {
    return apiClient.post<MonthlySubmissionItem>(endpoints.monthlySubmissions.self, {
      contentType: "application/json",
      body: JSON.stringify(payload),
    });
  },

  /** My own submissions, optionally filtered. */
  getMyMonthlySubmissions(
    params: { month?: string; submissionType?: string; cycleKey?: string } = {}
  ) {
    const query: Record<string, string> = {};
    if (params.month?.trim()) query.month = params.month.trim();
    if (params.submissionType?.trim()) query.submission_type = params.submissionType.trim();
    if (params.cycleKey?.trim()) query.cycle_key = params.cycleKey.trim();
    return apiClient.get<MonthlySubmissionItem[]>(endpoints.monthlySubmissions.me, { query });
  },

  getMyMonthlySubmissionHistory() {
    return apiClient.get<MonthlySubmissionItem[]>(endpoints.monthlySubmissions.meHistory);
  },

  getMyKpiSummary() {
    return apiClient.get<AllTimeKpiSummary>(endpoints.monthlySubmissions.meKpiSummary);
  },

  /** A specific employee's submissions — HR/Admin can view anyone; a manager only their reports. */
  getUserMonthlySubmissions(
    userId: number,
    params: { month?: string; submissionType?: string; cycleKey?: string } = {}
  ) {
    const query: Record<string, string> = {};
    if (params.month?.trim()) query.month = params.month.trim();
    if (params.submissionType?.trim()) query.submission_type = params.submissionType.trim();
    if (params.cycleKey?.trim()) query.cycle_key = params.cycleKey.trim();
    return apiClient.get<MonthlySubmissionItem[]>(endpoints.monthlySubmissions.user(userId), { query });
  },

  getUserKpiSummary(userId: number) {
    return apiClient.get<AllTimeKpiSummary>(endpoints.monthlySubmissions.userKpiSummary(userId));
  },

  getManagerTeamSubmissions() {
    return apiClient.get<MonthlySubmissionItem[]>(endpoints.monthlySubmissions.managerTeam);
  },

  /** GET — the shared draft plus whether a co-manager already decided. Polled while a review is open. */
  getManagerReviewDraft(submissionId: number) {
    return apiClient.get<ManagerReviewDraftState>(endpoints.monthlySubmissions.managerReviewDraft(submissionId));
  },

  /** PUT — merge my changed ratings/comments into the draft every assigned manager shares. */
  saveManagerReviewDraft(submissionId: number, patch: ManagerReviewDraftPatch) {
    return apiClient.put<ManagerReviewDraftState>(endpoints.monthlySubmissions.managerReviewDraft(submissionId), {
      contentType: "application/json",
      body: JSON.stringify(patch),
    });
  },

  /** GET — the managers' discussion of a review. Polled while a review is open. */
  getReviewDiscussion(submissionId: number) {
    return apiClient.get<ReviewDiscussion>(endpoints.monthlySubmissions.discussion(submissionId));
  },

  /** POST — add a message; the other assigned managers are notified in-app. */
  postReviewDiscussionMessage(submissionId: number, body: string) {
    return apiClient.post<ReviewDiscussion>(endpoints.monthlySubmissions.discussion(submissionId), {
      contentType: "application/json",
      body: JSON.stringify({ body }),
    });
  },

  submitManagerReview(submissionId: number, payload: ManagerReviewSubmitPayload) {
    return apiClient.put<MonthlySubmissionItem>(
      endpoints.monthlySubmissions.managerReview(submissionId),
      { contentType: "application/json", body: JSON.stringify(payload) }
    );
  },

  listAllMonthlySubmissions(
    params: { reviewStatus?: string; month?: string; cycleKey?: string; onlyManagerSubmitted?: boolean } = {}
  ) {
    const query: Record<string, string> = {};
    if (params.reviewStatus?.trim()) query.review_status = params.reviewStatus.trim();
    if (params.month?.trim()) query.month = params.month.trim();
    if (params.cycleKey?.trim()) query.cycle_key = params.cycleKey.trim();
    if (params.onlyManagerSubmitted) query.only_manager_submitted = "true";
    return apiClient.get<MonthlySubmissionItem[]>(endpoints.monthlySubmissions.list, { query });
  },

  getAdminMonthlyOverview(params: { month?: string; cycleKey?: string } = {}) {
    const query: Record<string, string> = {};
    if (params.month?.trim()) query.month = params.month.trim();
    if (params.cycleKey?.trim()) query.cycle_key = params.cycleKey.trim();
    return apiClient.get<AdminMonthlyOverview>(endpoints.monthlySubmissions.adminOverview, { query });
  },

  getPulseInsights(params: InsightsFilterParams = {}) {
    const query: Record<string, string> = {};
    if (params.cycleKey?.trim()) query.cycle_key = params.cycleKey.trim();
    if (params.month) query.month = params.month;
    if (params.projectCode?.trim()) query.project_code = params.projectCode.trim();
    if (params.managerId != null) query.manager_id = String(params.managerId);
    if (params.managerType) query.manager_type = params.managerType;
    return apiClient.get<PulseInsights>(endpoints.monthlySubmissions.insights, { query });
  },

  getMonthlySubmissionScoreBreakdown(submissionId: number) {
    return apiClient.get<ScoreBreakdown>(endpoints.monthlySubmissions.scoreBreakdown(submissionId));
  },

  submitAdminReview(submissionId: number, payload: AdminReviewSubmitPayload) {
    return apiClient.put<MonthlySubmissionItem>(
      endpoints.monthlySubmissions.adminReview(submissionId),
      { contentType: "application/json", body: JSON.stringify(payload) }
    );
  },

  /** HR/Admin final approval of several manager-reviewed submissions; each one that couldn't be approved comes back with why. */
  getPulseFollowUp(month: string) {
    return apiClient.get<PulseFollowUp>(endpoints.monthlySubmissions.followUp, { query: { month } });
  },

  /** Nudge (in-app + email) everyone holding the month up, or just `userIds`. People reminded in the last 12 hours
   *  are skipped (`skipped_recent`). */
  sendPulseReminders(month: string, audience: "EMPLOYEES" | "MANAGERS", userIds?: number[]) {
    return apiClient.post<{ audience: string; sent: number; skipped_recent: number }>(endpoints.monthlySubmissions.reminders, {
      contentType: "application/json",
      body: JSON.stringify({ month, audience, ...(userIds ? { user_ids: userIds } : {}) }),
    });
  },

  bulkApproveMonthlySubmissions(submissionIds: number[]) {
    return apiClient.post<{ approved: number[]; skipped: { id: number; reason: string }[] }>(
      endpoints.monthlySubmissions.bulkApprove,
      { contentType: "application/json", body: JSON.stringify({ submission_ids: submissionIds }) }
    );
  },

  /** HR/Admin correction of the employee's or manager's part; status unchanged. */
  adminEditMonthlySubmission(submissionId: number, payload: AdminEditPayload) {
    return apiClient.put<MonthlySubmissionItem>(
      endpoints.monthlySubmissions.adminEdit(submissionId),
      { contentType: "application/json", body: JSON.stringify(payload) }
    );
  },

  /** Hard-deletes a submission row — for correcting bad test/import data. */
  deleteMonthlySubmission(submissionId: number) {
    return apiClient.delete<{ message: string }>(endpoints.monthlySubmissions.byId(submissionId));
  },

  /** Updates review_status/final_score on EXISTING submissions only. */
  importMonthlySubmissionsRatingsCsv(file: File) {
    const fd = new FormData();
    fd.append("file", file);
    return apiClient.post<{ message: string }>(endpoints.monthlySubmissions.importCsv, {
      body: fd,
      timeoutMs: 60_000,
    });
  },

  importKpiDefinitionsCsv(file: File) {
    const fd = new FormData();
    fd.append("file", file);
    return apiClient.post<{ message: string }>(endpoints.masters.kpiDefinitionsImportCsv, {
      body: fd,
      timeoutMs: 60_000,
    });
  },

  listClients(
    params: {
      search?: string;
      status?: "active" | "inactive";
      activeOnly?: boolean;
      includeProjects?: boolean;
      page?: number;
      size?: number;
    } = {},
    signal?: AbortSignal,
  ) {
    const query: Record<string, string> = {};
    if (params.search?.trim()) query.search = params.search.trim();
    if (params.status === "active" || params.status === "inactive") {
      query.status = params.status;
    } else if (params.activeOnly) {
      query.active_only = "true";
    }
    if (params.includeProjects) query.include_projects = "true";
    if (params.page != null) query.page = String(params.page);
    if (params.size != null) query.size = String(params.size);
    return apiClient.get<unknown>(endpoints.masters.clients, { query, signal });
  },

  listAccountManagers(search?: string) {
    const query: Record<string, string> = {};
    if (search?.trim()) query.search = search.trim();
    return apiClient.get<unknown>(endpoints.employees.accountManagers, { query });
  },

  listDeliveryManagers(search?: string) {
    const query: Record<string, string> = {};
    if (search?.trim()) query.search = search.trim();
    return apiClient.get<unknown>(endpoints.employees.deliveryManagers, { query });
  },

  listClientOpportunities(params: {
    clientId: string | number;
    search?: string;
    status?: string[];
  }) {
    const query: Record<string, string> = {
      client_id: String(params.clientId),
    };
    if (params.search?.trim()) query.search = params.search.trim();
    if (params.status?.length) query.status = params.status.join(",");
    return apiClient.get<unknown>(endpoints.masters.opportunities, { query });
  },

  getAllClientsWithOpportunities() {
    return apiClient.get<unknown>(endpoints.masters.clients, {
      query: { include_opportunities: "true" },
    });
  },

  getClient(clientId: string | number, params: { includeProjects?: boolean } = {}) {
    const query: Record<string, string> = {};
    if (params.includeProjects) query.include_projects = "true";
    return apiClient.get<unknown>(endpoints.masters.clientById(clientId), { query });
  },

  createClient(payload: Record<string, unknown>) {
    return apiClient.post<unknown>(endpoints.masters.clients, {
      contentType: "application/json",
      body: JSON.stringify(payload),
    });
  },

  updateClient(clientId: string | number, payload: Record<string, unknown>) {
    return apiClient.put<unknown>(endpoints.masters.clientById(clientId), {
      contentType: "application/json",
      body: JSON.stringify(payload),
    });
  },

  allocateProjectToClient(projectId: number, clientId: string | number) {
    return apiClient.post<unknown>(endpoints.masters.allocateProjectToClient(projectId, clientId));
  },

  assignRole(payload: {
    target_email?: string;
    role?: string;
    userEmail?: string;
    roleName?: string;
  }) {
    const body = {
      userEmail: payload.userEmail ?? payload.target_email,
      roleName: payload.roleName ?? payload.role,
      target_email: payload.target_email ?? payload.userEmail,
      role: payload.role ?? payload.roleName,
    };
    return apiClient.post<ApiEnvelope<unknown>>(endpoints.roleAdmin.assignRole, {
      contentType: "application/json",
      body: JSON.stringify(body),
    });
  },

  setPortalRole(payload: {
    target_email?: string;
    role?: string;
    userEmail?: string;
    roleName?: string;
  }) {
    const body = {
      userEmail: payload.userEmail ?? payload.target_email,
      roleName: payload.roleName ?? payload.role,
      target_email: payload.target_email ?? payload.userEmail,
      role: payload.role ?? payload.roleName,
    };
    return apiClient.post<ApiEnvelope<unknown>>(endpoints.roleAdmin.setPortalRole, {
      contentType: "application/json",
      body: JSON.stringify(body),
    });
  },

  /** POST /roles/assign-project-manager — ROLE_HR | ROLE_ADMIN */
  assignProjectManager(payload: { userEmail: string; projectCode: string }) {
    return apiClient.post<unknown>(endpoints.roleAdmin.assignProjectManager, {
      contentType: "application/json",
      body: JSON.stringify(payload),
    });
  },

  triggerScheduler() {
    return apiClient.post<ApiEnvelope<unknown>>(endpoints.roleAdmin.schedulerRunAll);
  },

  createAllocationExtensionRequest(payload: {
    userEmail: string;
    projectCode: string;
    requestedEndDate: string;
    reason?: string;
    user_email?: string;
    project_code?: string;
    requested_end_date?: string;
  }) {
    return apiClient.post<ApiEnvelope<number>>(endpoints.allocation.extensionRequest, {
      contentType: "application/json",
      body: JSON.stringify(payload),
    });
  },

  /** Active allocation context for extension request form (manager). */
  getAllocationExtensionContext(params: {
    userEmail: string;
    projectCode?: string;
    projectId?: number;
  }) {
    const query: Record<string, string | number> = {
      userEmail: params.userEmail.trim(),
    };
    if (params.projectId != null && Number.isFinite(params.projectId)) {
      query.projectId = params.projectId;
    } else if (params.projectCode?.trim()) {
      query.projectCode = params.projectCode.trim();
    }
    return apiClient.get<ApiEnvelope<unknown>>(endpoints.allocation.extensionContext, {
      query,
    });
  },

  /** ROLE_HR / ROLE_ADMIN */
  async listAllocationExtensionRequests(params: {
    page?: number;
    size?: number;
    search?: string;
    status?: AllocationExtensionRequestStatus;
  }) {
    const query: Record<string, string | number> = {};
    if (params.page != null) query.page = params.page;
    if (params.size != null) query.size = params.size;
    if (params.search?.trim()) query.search = params.search.trim();
    if (params.status) query.status = params.status;

    const res = await apiClient.get<ApiEnvelope<unknown>>(endpoints.allocation.extensionRequest, {
      query,
    });
    const page = parseAllocationExtensionListResponse(res);
    return { ...res, data: page } as ApiEnvelope<ApiPage<AllocationExtensionRequestRow>>;
  },

  /** ROLE_HR / ROLE_ADMIN */
  async updateAllocationExtensionRequestStatus(payload: {
    requestId: number;
    status: Exclude<AllocationExtensionRequestStatus, "PENDING">;
    message?: string;
  }) {
    const res = await apiClient.put<ApiEnvelope<unknown>>(endpoints.allocation.extensionStatus, {
      contentType: "application/json",
      body: JSON.stringify({
        request_id: payload.requestId,
        requestId: payload.requestId,
        status: payload.status,
        ...(payload.message?.trim()
          ? {
              message: payload.message.trim(),
              comments: payload.message.trim(),
              reason: payload.message.trim(),
            }
          : {}),
      }),
    });
    return res;
  },

  /** ROLE_MANAGER (also allowed for HR/Admin per backend contract) */
  async listManagerAllocationExtensionStatus(params: {
    page?: number;
    size?: number;
    search?: string;
    projectCode?: string;
  }) {
    const query: Record<string, string | number> = {};
    if (params.page != null) query.page = params.page;
    if (params.size != null) query.size = params.size;
    if (params.search?.trim()) query.search = params.search.trim();
    if (params.projectCode?.trim()) query.projectCode = params.projectCode.trim();

    const res = await apiClient.get<ApiEnvelope<unknown>>(
      endpoints.allocation.managerExtensionStatus,
      { query }
    );
    const page = parseAllocationExtensionListResponse(res);
    return { ...res, data: page } as ApiEnvelope<ApiPage<AllocationExtensionRequestRow>>;
  },

  getWorkforceHeadcountDistribution(params: {
    page?: number;
    size?: number;
    search?: string;
  } = {}) {
    return apiClient.get<ApiEnvelope<unknown>>(endpoints.hrReports.headcountDistribution, {
      query: params,
    });
  },

  getWorkforceRoleBilling(params: {
    page?: number;
    size?: number;
    search?: string;
  } = {}) {
    return apiClient.get<ApiEnvelope<unknown>>(endpoints.hrReports.roleBilling, {
      query: params,
    });
  },

  getWorkforceExperienceBands(params: {
    page?: number;
    size?: number;
    search?: string;
  } = {}) {
    return apiClient.get<ApiEnvelope<unknown>>(endpoints.hrReports.experienceBands, {
      query: params,
    });
  },

  getUtilizationByDepartment(params: {
    page?: number;
    size?: number;
    search?: string;
    as_of?: string;
  } = {}) {
    const query = applyApiDateQuery(
      Object.fromEntries(
        Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== "")
      ) as Record<string, string>,
      ["as_of"]
    );
    return apiClient.get<ApiEnvelope<unknown>>(endpoints.hrReports.utilizationByDepartment, {
      query,
    });
  },

  getBenchAging(params: {
    page?: number;
    size?: number;
    search?: string;
    as_of?: string;
  } = {}) {
    const query = applyApiDateQuery(
      Object.fromEntries(
        Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== "")
      ) as Record<string, string>,
      ["as_of"]
    );
    return apiClient.get<ApiEnvelope<unknown>>(endpoints.hrReports.benchAging, {
      query,
    });
  },

  getAttritionOverallPercent(params: { fy_start_year: number }) {
    return apiClient.get<ApiEnvelope<unknown>>(endpoints.hrReports.attritionOverallPercent, {
      query: params,
    });
  },

  getAttritionVoluntaryInvoluntary(params: { fy_start_year: number }) {
    return apiClient.get<ApiEnvelope<unknown>>(endpoints.hrReports.attritionVoluntaryInvoluntary, {
      query: params,
    });
  },

  getAttritionRoleWise(params: { fy_start_year: number }) {
    return apiClient.get<ApiEnvelope<unknown>>(endpoints.hrReports.attritionRoleWise, {
      query: params,
    });
  },

  getAttritionManagerWise(params: { fy_start_year: number }) {
    return apiClient.get<ApiEnvelope<unknown>>(endpoints.hrReports.attritionManagerWise, {
      query: params,
    });
  },

  getAttritionCriticalSkill(params: { fy_start_year: number }) {
    return apiClient.get<ApiEnvelope<unknown>>(endpoints.hrReports.attritionCriticalSkill, {
      query: params,
    });
  },

  getAttritionRegretted(params: { fy_start_year: number }) {
    return apiClient.get<ApiEnvelope<unknown>>(endpoints.hrReports.attritionRegretted, {
      query: params,
    });
  },

  getAttritionAverageTenure(params: { fy_start_year: number }) {
    return apiClient.get<ApiEnvelope<unknown>>(endpoints.hrReports.attritionAverageTenure, {
      query: params,
    });
  },

  upsertAttritionRecord(
    empId: string,
    payload: {
      separation_type: "VOLUNTARY" | "INVOLUNTARY";
      reason?: string;
      critical_skill?: string;
      is_regretted?: boolean;
      last_working_day: string;
    }
  ) {
    return apiClient.post<ApiEnvelope<unknown>>(endpoints.hrReports.attritionUpsert(empId), {
      contentType: "application/json",
      body: JSON.stringify(payload),
    });
  },

  getSkillInventory(params: {
    page?: number;
    size?: number;
    search?: string;
  } = {}) {
    return apiClient.get<ApiEnvelope<unknown>>(endpoints.hrReports.skillInventory, {
      query: params,
    });
  },

  getContractDistribution(params: {
    page?: number;
    size?: number;
  } = {}) {
    return apiClient.get<ApiEnvelope<unknown>>(endpoints.hrReports.contractDistribution, {
      query: params,
    });
  },

  /** Monthly Loss-of-Pay report (active full-time / consultant / intern in LOP). */
  getLopReport(params: { year?: number; month?: number } = {}) {
    const query = Object.fromEntries(
      Object.entries(params).filter(([, v]) => v !== undefined && v !== null)
    ) as Record<string, number>;
    return apiClient.get<ApiEnvelope<LopReportData>>(endpoints.hrReports.lop, { query });
  },

  /** The projects, managers, people and statuses the signed-in person can filter the monthly timelog PDF by. */
  getTimelogReportOptions() {
    return apiClient.get<ApiEnvelope<TimelogReportOptions>>(endpoints.timelog.exportMonthlyPdfOptions);
  },

  /**
   * Branded monthly timelog PDF: project manager → projects → people. Filters can only narrow what the server already
   * allows this person to see; an empty filter means "everything in scope".
   */
  downloadMonthlyTimelogPdf(request: TimelogReportRequest): Promise<Blob> {
    return apiClient.get<Blob>(endpoints.timelog.exportMonthlyPdf, {
      query: {
        year: request.year,
        month: request.month,
        projects: request.projects.join(","),
        managers: request.managers.join(","),
        people: request.people.join(","),
        statuses: request.statuses.join(","),
        includeEntries: String(request.includeEntries),
      },
      responseType: "blob",
    });
  },

  /** Download the monthly LOP report as an .xlsx sheet. */
  async downloadLopReport(params: { year?: number; month?: number } = {}): Promise<Blob> {
    const query = Object.fromEntries(
      Object.entries(params).filter(([, v]) => v !== undefined && v !== null)
    ) as Record<string, number>;
    return apiClient.get<Blob>(endpoints.hrReports.lopExport, {
      query,
      responseType: "blob",
    });
  },

  /** HR/Admin yearly leave workbook (January to December): who took leave on which dates, full and half days. */
  async downloadYearlyLeaveReport(params: { year: number; department?: string }): Promise<Blob> {
    const query: Record<string, string | number> = { year: params.year };
    if (params.department?.trim()) query.department = params.department.trim();
    return apiClient.get<Blob>(endpoints.hrReports.leaveYearExport, { query, responseType: "blob" });
  },

  /** Email the monthly LOP report (xlsx attached) to the finance team. */
  sendLopReportToFinance(params: { year?: number; month?: number } = {}) {
    const query = Object.fromEntries(
      Object.entries(params).filter(([, v]) => v !== undefined && v !== null)
    ) as Record<string, number>;
    return apiClient.post<ApiEnvelope<LopReportSendResult>>(endpoints.hrReports.lopSend, {
      query,
    });
  },

  getBgvDashboard(params: {
    page?: number;
    size?: number;
    search?: string;
    overall_status?: string;
    employment_status?: string;
    reference_status?: string;
  } = {}) {
    return apiClient.get<ApiEnvelope<unknown>>(endpoints.hrReports.bgvDashboard, {
      query: params,
    });
  },

  upsertBgvRecord(
    empId: string,
    payload: {
      consent_form_signed: boolean;
      identity: string;
      employment_status: string;
      reference_status: string;
      mail_id_verified: string;
      onboarding_form_status: string;
      overall_status: string;
      remarks?: string;
    }
  ) {
    return apiClient.post<ApiEnvelope<unknown>>(endpoints.hrReports.bgvByEmployee(empId), {
      contentType: "application/json",
      body: JSON.stringify(payload),
    });
  },

  getBgvRecord(empId: string) {
    return apiClient.get<ApiEnvelope<unknown>>(endpoints.hrReports.bgvByEmployee(empId));
  },

  uploadAnnualCalendar(payload: {
    year: number;
    title?: string | null;
    document_link: string;
  }) {
    return apiClient.post<ApiEnvelope<AnnualCalendarItem>>(endpoints.annualCalendar.root, {
      contentType: "application/json",
      body: JSON.stringify({
        year: payload.year,
        title: payload.title ?? null,
        document_link: payload.document_link,
      }),
    });
  },

  getAnnualCalendars() {
    return apiClient.get<ApiEnvelope<{ items: AnnualCalendarItem[] }>>(endpoints.annualCalendar.root);
  },

  getAnnualCalendarByYear(year: number | string) {
    return apiClient.get<ApiEnvelope<AnnualCalendarItem>>(endpoints.annualCalendar.byYear(year));
  },

  getHolidayCalendars() {
    return apiClient.get<ApiEnvelope<{ items: HolidayCalendarItem[] }>>(endpoints.holidayCalendar.root);
  },

  getMyHolidayCalendar() {
    return apiClient.get<ApiEnvelope<HolidayCalendarDetail | null>>(endpoints.holidayCalendar.mine);
  },

  getCompanyHolidayCalendar() {
    return apiClient.get<ApiEnvelope<HolidayCalendarDetail>>(endpoints.holidayCalendar.company);
  },

  getHolidayCalendar(id: number | string) {
    return apiClient.get<ApiEnvelope<HolidayCalendarDetail>>(endpoints.holidayCalendar.byId(id));
  },

  createHolidayCalendar(payload: { code: string; name: string; description?: string | null }) {
    return apiClient.post<ApiEnvelope<HolidayCalendarItem>>(endpoints.holidayCalendar.root, {
      contentType: "application/json",
      body: JSON.stringify(payload),
    });
  },

  updateHolidayCalendar(
    id: number | string,
    payload: { name?: string; description?: string | null; is_active?: boolean }
  ) {
    return apiClient.put<ApiEnvelope<HolidayCalendarItem>>(endpoints.holidayCalendar.byId(id), {
      contentType: "application/json",
      body: JSON.stringify(payload),
    });
  },

  importHolidayCalendarsCsv(file: File) {
    return this.uploadFile(endpoints.holidayCalendar.importCsv, file);
  },

  importEmployeeHolidayAssignmentsCsv(file: File) {
    return this.uploadFile(endpoints.holidayCalendar.importAssignmentsCsv, file);
  },

  async downloadHolidayCalendarsCsv(): Promise<Blob> {
    return apiClient.get<Blob>(endpoints.holidayCalendar.exportCsv, { responseType: "blob" });
  },

  async downloadEmployeeHolidayAssignmentsCsv(): Promise<Blob> {
    return apiClient.get<Blob>(endpoints.holidayCalendar.exportAssignmentsCsv, { responseType: "blob" });
  },

  // Learning & Development
  createTraining(payload: Record<string, unknown>) {
    const body = applyApiDateFields(payload, ["start_date", "end_date", "completion_deadline"]);
    return apiClient.post<ApiEnvelope<unknown>>(endpoints.learning.trainings, {
      contentType: "application/json",
      body: JSON.stringify(body),
    });
  },

  updateTraining(trainingId: string, payload: Record<string, unknown>) {
    const body = applyApiDateFields(payload, ["start_date", "end_date", "completion_deadline"]);
    return apiClient.put<ApiEnvelope<unknown>>(endpoints.learning.trainingById(trainingId), {
      contentType: "application/json",
      body: JSON.stringify(body),
    });
  },

  getTrainings() {
    return apiClient.get<ApiEnvelope<unknown[]>>(endpoints.learning.trainings);
  },

  getTrainingById(trainingId: string) {
    return apiClient.get<ApiEnvelope<unknown>>(endpoints.learning.trainingById(trainingId));
  },

  assignTrainers(trainingId: string, trainerUserIds: number[]) {
    return apiClient.post<ApiEnvelope<unknown>>(endpoints.learning.trainers(trainingId), {
      contentType: "application/json",
      body: JSON.stringify({ trainer_user_ids: trainerUserIds }),
    });
  },

  /** GET /api/v1/trainings/{training_id}/trainers — list trainers for a training. */
  getTrainingTrainers(trainingId: string) {
    return apiClient.get<ApiEnvelope<unknown[]>>(endpoints.learning.trainers(trainingId));
  },

  removeTrainer(trainingId: string, trainerUserId: string) {
    return apiClient.delete<ApiEnvelope<unknown>>(endpoints.learning.trainerById(trainingId, trainerUserId));
  },

  createTrainingSession(trainingId: string, payload: Record<string, unknown>) {
    const body = applyApiDateFields(payload, ["session_date"]);
    return apiClient.post<ApiEnvelope<unknown>>(endpoints.learning.sessions(trainingId), {
      contentType: "application/json",
      body: JSON.stringify(body),
    });
  },

  getTrainingSessions(trainingId: string) {
    return apiClient.get<ApiEnvelope<unknown[]>>(endpoints.learning.sessions(trainingId));
  },

  addTrainingParticipants(trainingId: string, payload: Record<string, unknown>) {
    return apiClient.post<ApiEnvelope<unknown[]>>(endpoints.learning.participants(trainingId), {
      contentType: "application/json",
      body: JSON.stringify(payload),
    });
  },

  getTrainingParticipants(trainingId: string) {
    return apiClient.get<ApiEnvelope<unknown[]>>(endpoints.learning.participants(trainingId));
  },

  removeTrainingParticipant(trainingId: string, userId: string) {
    return apiClient.delete<ApiEnvelope<unknown>>(endpoints.learning.participantByUserId(trainingId, userId));
  },

  updateTrainingParticipantStatus(trainingId: string, userId: string, enrollmentStatus: "WITHDRAWN" | "COMPLETED") {
    return apiClient.patch<ApiEnvelope<unknown>>(endpoints.learning.participantByUserId(trainingId, userId), {
      contentType: "application/json",
      body: JSON.stringify({ enrollment_status: enrollmentStatus }),
    });
  },

  selfEnrollTraining(trainingId: string) {
    return apiClient.post<ApiEnvelope<unknown>>(endpoints.learning.enroll(trainingId));
  },

  getOpenTrainings() {
    return apiClient.get<ApiEnvelope<unknown[]>>(endpoints.learning.open);
  },

  /** Everything the signed-in person is enrolled in (assigned or self-enrolled), with status and progress. */
  getMyTrainings() {
    return apiClient.get<ApiEnvelope<unknown[]>>(endpoints.learning.mine);
  },

  uploadTrainingMaterial(trainingId: string, payload: {
    title: string;
    visibility?: "HR_ONLY" | "EMPLOYEE";
    materialFile: File;
  }) {
    const fd = new FormData();
    fd.append("title", payload.title);
    fd.append("visibility", payload.visibility ?? "EMPLOYEE");
    fd.append("material_file", payload.materialFile);
    return apiClient.post<ApiEnvelope<unknown>>(endpoints.learning.materials(trainingId), {
      body: fd,
      timeoutMs: 60_000,
    });
  },

  getTrainingMaterials(trainingId: string) {
    return apiClient.get<ApiEnvelope<unknown[]>>(endpoints.learning.materials(trainingId));
  },

  markAttendance(trainingId: string, sessionId: string, payload: {
    user_id: number;
    attendance_status: "PRESENT" | "ABSENT";
  }) {
    return apiClient.post<ApiEnvelope<unknown>>(endpoints.learning.attendance(trainingId, sessionId), {
      contentType: "application/json",
      body: JSON.stringify(payload),
    });
  },

  getAttendance(trainingId: string, sessionId: string) {
    return apiClient.get<ApiEnvelope<unknown[]>>(endpoints.learning.attendance(trainingId, sessionId));
  },

  uploadAssessment(trainingId: string, payload: {
    name: string;
    description?: string;
    weight_percent: number;
    assessmentFile: File;
  }) {
    const fd = new FormData();
    fd.append("name", payload.name);
    fd.append("description", payload.description ?? "");
    fd.append("weight_percent", String(payload.weight_percent));
    fd.append("assessment_file", payload.assessmentFile);
    return apiClient.post<ApiEnvelope<unknown>>(endpoints.learning.assessments(trainingId), {
      body: fd,
      timeoutMs: 60_000,
    });
  },

  getAssessments(trainingId: string) {
    return apiClient.get<ApiEnvelope<unknown[]>>(endpoints.learning.assessments(trainingId));
  },

  /** HR / Admin — all participants (draft or published). */
  getTrainingScores(trainingId: string) {
    return apiClient.get<ApiEnvelope<unknown>>(endpoints.learning.scores(trainingId));
  },

  /** Enrolled employee — published marks only (403 until published). */
  getMyTrainingMarks(trainingId: string) {
    return apiClient.get<ApiEnvelope<unknown>>(endpoints.learning.myMarks(trainingId));
  },

  updateMyTrainingProgress(trainingId: string, progressPercent: number) {
    return apiClient.put<ApiEnvelope<unknown>>(endpoints.learning.myProgress(trainingId), {
      contentType: "application/json",
      body: JSON.stringify({ progress_percent: progressPercent }),
    });
  },

  getMyLearningSummary() {
    return apiClient.get<ApiEnvelope<MyLearningSummary>>(endpoints.learning.myLearningSummary);
  },

  getTeamTrainingCompletion() {
    return apiClient.get<ApiEnvelope<TeamTrainingCompletionRow[]>>(endpoints.learning.teamCompletion);
  },

  getTrainingCertificate(trainingId: string) {
    return apiClient.get<ApiEnvelope<CertificateOut>>(endpoints.learning.certificate(trainingId));
  },

  submitTrainingScores(trainingId: string, payload: {
    user_id: number;
    scores_json: Record<string, number>;
    mark_completed?: boolean;
  }) {
    return apiClient.post<ApiEnvelope<unknown>>(endpoints.learning.scores(trainingId), {
      contentType: "application/json",
      body: JSON.stringify(payload),
    });
  },

  /** POST …/trainings/:id/assessments/:assessmentId/marks/publish — emails scores to trainees (HR/Admin). */
  publishTrainingMarks(trainingId: string, assessmentId: string) {
    return apiClient.post<ApiEnvelope<unknown>>(
      endpoints.learning.marksPublish(trainingId, assessmentId)
    );
  },

  getTrainingAnalytics(trainingId: string) {
    return apiClient.get<ApiEnvelope<unknown>>(endpoints.learning.analytics(trainingId));
  },
};
