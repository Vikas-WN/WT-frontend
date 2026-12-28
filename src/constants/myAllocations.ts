import type { MyAllocationProject } from "@/hooks/allocation/useMyAllocationsDetail";

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

export const MY_ALLOCATIONS_COPY = {
  title: "My allocations",
  description: "Your projects, the people on them, and how long you are there.",
  refresh: "Refresh allocations",
  figures: "Your allocations in numbers",
  tabs: "Current or past allocations",
  current: (n: number) => `Current (${n})`,
  history: (n: number) => `History (${n})`,
  loading: "Loading your allocations",
  failed: "Your allocations could not be loaded",
  failedHint: "Check your connection, then try again.",
  retry: "Try again",
  none: "You're not on a project right now",
  noneHint: "When you are allocated to one, you'll see it here with your team and dates.",
  noHistory: "No past allocations yet",
  noHistoryHint: "Projects move here when your time on them ends.",
  managerOnly: "You manage this project; none of your own time is allocated to it.",
  managers: "Project managers",
  noManager: "No project manager assigned.",
  team: "Team",
  noTeam: "Nobody else is on this project yet.",
  people: (n: number) => plural(n, "person", "people"),
  peopleOn: (project: string) => `People on ${project}`,
  activeProjects: (n: number) => (n === 1 ? "Active project" : "Active projects"),
  total: "Of your time",
  billable: "Billable",
  managing: "As manager",
} as const;

export const COLLEAGUE_COPY = {
  title: "Colleague",
  back: "Back to my allocations",
  loading: "Loading the profile",
  failed: "This profile could not be opened",
  failedHint: "You can open the profile of people who share a project with you. If you do, try again.",
  retry: "Try again",
  empId: "Employee ID",
  role: "Role",
  department: "Department",
  phone: "Phone number",
  email: "Email",
} as const;

export const CAPACITY_LABELS: Record<MyAllocationProject["capacity"], string> = {
  both: "Team member and project manager",
  project_manager: "Project manager",
  team_member: "Team member",
};
