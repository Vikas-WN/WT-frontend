"use client";

import dynamic from "next/dynamic";
import type { ComponentType } from "react";
import { DashboardPageLoading } from "@/components/dashboard/DashboardPageLoading";

function lazyPage<P extends object>(
  loader: () => Promise<Record<string, ComponentType<P>>>,
  exportName: string,
  label: string
) {
  return dynamic(
    () => loader().then((mod) => ({ default: mod[exportName] as ComponentType<P> })),
    { loading: () => <DashboardPageLoading label={label} /> }
  );
}

export const LazyOverviewPageClient = lazyPage(
  () => import("@/components/dashboard/overview/OverviewPageClient"),
  "OverviewPageClient",
  "Loading overview…"
);

export const LazyHomePageClient = lazyPage(
  () => import("@/components/dashboard/home/HomePageClient"),
  "HomePageClient",
  "Loading home…"
);

export const LazySkillsMatrixPageClient = lazyPage(
  () => import("@/components/dashboard/skills/SkillsMatrixPageClient"),
  "SkillsMatrixPageClient",
  "Loading skills…"
);

export const LazyPulsePageClient = lazyPage(
  () => import("@/components/dashboard/pulse/PulsePageClient"),
  "PulsePageClient",
  "Loading Pulse…"
);

export const LazyCompanyPoliciesPageClient = lazyPage(
  () => import("@/components/dashboard/wiki/CompanyPoliciesPageClient"),
  "CompanyPoliciesPageClient",
  "Loading policies…"
);

export const LazyAssetTrackingPageClient = lazyPage(
  () => import("@/components/dashboard/assets/AssetTrackingPageClient"),
  "AssetTrackingPageClient",
  "Loading assets…"
);

export const LazyMeetingRoomsPageClient = lazyPage(
  () => import("@/components/dashboard/meeting-rooms/MeetingRoomsPageClient"),
  "MeetingRoomsPageClient",
  "Loading meeting rooms…"
);

export const LazyFormsPageClient = lazyPage(
  () => import("@/components/dashboard/forms/FormsPageClient"),
  "FormsPageClient",
  "Loading forms…"
);

export const LazyEventsPageClient = lazyPage(
  () => import("@/components/dashboard/events/EventsPageClient"),
  "EventsPageClient",
  "Loading events…"
);

export const LazyAnnouncementsPageClient = lazyPage(
  () => import("@/components/dashboard/announcements/AnnouncementsPageClient"),
  "AnnouncementsPageClient",
  "Loading announcements…"
);

export const LazyBugReportsPageClient = lazyPage(
  () => import("@/components/dashboard/bug-reports/BugReportsPageClient"),
  "BugReportsPageClient",
  "Loading bug reports…"
);

export const LazyReportsPageClient = lazyPage(
  () => import("@/components/dashboard/reports/ReportsPageClient"),
  "ReportsPageClient",
  "Loading reports…"
);

export const LazyLeaveYearReportPageClient = lazyPage(
  () => import("@/components/dashboard/reports/LeaveYearReportPageClient"),
  "LeaveYearReportPageClient",
  "Loading yearly leave report…"
);

export const LazyLopReportPageClient = lazyPage(
  () => import("@/components/dashboard/reports/LopReportPageClient"),
  "LopReportPageClient",
  "Loading LOP report…"
);

export const LazyUtilizationHeatmapPageClient = lazyPage(
  () => import("@/components/dashboard/reports/utilization/UtilizationHeatmapPageClient"),
  "UtilizationHeatmapPageClient",
  "Loading utilisation…"
);

export const LazyChatPageClient = lazyPage(
  () => import("@/components/dashboard/chat/ChatPageClient"),
  "ChatPageClient",
  "Loading chat…"
);

export const LazyExpensesPageClient = lazyPage(
  () => import("@/components/dashboard/expenses/ExpensesPageClient"),
  "ExpensesPageClient",
  "Loading expenses…"
);

export const LazySpacesPageClient = lazyPage(
  () => import("@/components/dashboard/spaces/SpacesPageClient"),
  "SpacesPageClient",
  "Loading spaces…"
);

export const LazySpacePageClient = lazyPage(
  () => import("@/components/dashboard/spaces/SpacePageClient"),
  "SpacePageClient",
  "Loading the space…"
);

export const LazyCelebrationsPageClient = lazyPage(
  () => import("@/components/dashboard/celebrations/CelebrationsPageClient"),
  "CelebrationsPageClient",
  "Loading celebrations…"
);

export const LazyWhosOutPageClient = lazyPage(
  () => import("@/components/dashboard/whos-out/WhosOutPageClient"),
  "WhosOutPageClient",
  "Loading calendar…"
);

export const LazyAllocationPageClient = lazyPage(
  () => import("@/components/dashboard/allocation/AllocationPageClient"),
  "AllocationPageClient",
  "Loading allocation…"
);

export const LazyMastersPageClient = lazyPage(
  () => import("@/components/dashboard/masters/MastersPageClient"),
  "MastersPageClient",
  "Loading masters…"
);

export const LazyUploadsPageClient = lazyPage(
  () => import("@/components/dashboard/uploads/UploadsPageClient"),
  "UploadsPageClient",
  "Loading uploads…"
);

export const LazyBackgroundVerificationPageClient = lazyPage(
  () => import("@/components/dashboard/background-verification/BackgroundVerificationPageClient"),
  "BackgroundVerificationPageClient",
  "Loading background verification…"
);

export const LazyReferralPageClient = lazyPage(
  () => import("@/components/dashboard/referral/ReferralPageClient"),
  "ReferralPageClient",
  "Loading referral…"
);

export const LazyWfhPageClient = lazyPage(
  () => import("@/components/dashboard/wfh/WfhPageClient"),
  "WfhPageClient",
  "Loading work from home…"
);

export const LazyLeavePageClient = lazyPage(
  () => import("@/components/dashboard/leave/LeavePageClient"),
  "LeavePageClient",
  "Loading leave…"
);
