import type { ReactNode } from "react";

import { ApprovalsCard } from "@/components/dashboard/home/ApprovalsCard";
import { AttendanceCard } from "@/components/dashboard/home/AttendanceCard";
import { CelebrationsCard } from "@/components/dashboard/home/CelebrationsCard";
import { HolidaysCard, LearningCard, ProjectsCard } from "@/components/dashboard/home/FactCards";
import { ComingUpCard } from "@/components/dashboard/home/ComingUpCard";
import { HandbookCard } from "@/components/dashboard/home/HandbookCard";
import { LeaveBalanceCard } from "@/components/dashboard/home/LeaveBalanceCard";
import { NewsCard } from "@/components/dashboard/home/NewsCard";
import { TimeSpentCard } from "@/components/dashboard/home/week/TimeSpentCard";
import { WeekCard } from "@/components/dashboard/home/week/WeekCard";
import { WhosOutCard } from "@/components/dashboard/home/WhosOutCard";
import type { HomeWidgetId } from "@/constants/homeWidgets";
import type { HomeData } from "@/hooks/dashboard/useHomeData";

export interface HomeWidget {
  /** Whether this role has the card at all. */
  eligible: boolean;
  /** Loaded, and nothing to show: left out of the page, but still there while customizing. */
  empty: boolean;
  node: ReactNode;
}

const hasNone = (query: { isSuccess: boolean }, count: number) => query.isSuccess && count === 0;

/** Every card by id. Order and size come from the person's layout. */
export function homeWidgets(data: HomeData, today: Date): Record<HomeWidgetId, HomeWidget> {
  const { roles, approvals, learning, projects, whosOut, holidays, daysOff, attendance, celebrations, celebrationEntries, updates, news, handbook, week, timeSpent, comingUp } = data;
  return {
    week: { eligible: true, empty: false, node: <WeekCard query={week} /> },
    "coming-up": { eligible: true, empty: hasNone(comingUp, comingUp.items.length), node: <ComingUpCard query={comingUp} today={today} /> },
    approvals: {
      eligible: roles.isApprover,
      empty: approvals.count === 0,
      node: <ApprovalsCard status={approvals.status} items={approvals.items} canDecideException={roles.seesEveryone} />,
    },
    "leave-balance": { eligible: true, empty: false, node: <LeaveBalanceCard /> },
    attendance: { eligible: roles.seesEveryone, empty: false, node: <AttendanceCard query={attendance} /> },
    "whos-out": { eligible: roles.isApprover, empty: hasNone(whosOut, whosOut.days.reduce((sum, day) => sum + day.people.length, 0)), node: <WhosOutCard query={whosOut} /> },
    "time-spent": { eligible: true, empty: timeSpent.data?.rows.length === 0, node: <TimeSpentCard query={timeSpent} /> },
    news: { eligible: true, empty: hasNone(updates, news.length), node: <NewsCard query={updates} items={news} /> },
    projects: { eligible: true, empty: hasNone(projects, projects.projects.length), node: <ProjectsCard query={projects} /> },
    learning: { eligible: true, empty: hasNone(learning, learning.data?.enrolled_count ?? 0), node: <LearningCard query={learning} /> },
    holidays: { eligible: true, empty: hasNone(holidays, daysOff.items.length), node: <HolidaysCard query={holidays} daysOff={daysOff.items} today={today} /> },
    celebrations: { eligible: true, empty: hasNone(celebrations, celebrationEntries.length), node: <CelebrationsCard query={celebrations} entries={celebrationEntries} /> },
    handbook: { eligible: true, empty: handbook.data?.available === false && !roles.isAdmin, node: <HandbookCard query={handbook} canUpload={roles.isAdmin} /> },
  };
}
