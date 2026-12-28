export const SKILLS_QUERY_KEYS = {
  search: (query: string) => ["skills-matrix", query] as const,
};

export const RATING_MAX = 5;

export const SKILLS_COPY = {
  title: "Skills matrix",
  subtitle: "Ask who has a skill and when they are free. Ratings are from 1 to 5; HR's rating wins over a person's own.",
  question: "Staffing question",
  placeholder: "e.g. who knows React and is free next month",
  search: "Search",
  tryLabel: "Try",
  examples: [
    "who knows React and is free next month",
    "python, aws at least 4 free now",
    "senior java fully free in november",
    "kubernetes",
  ],
  list: "People and their skills",
  understoodAs: "Showing",
  noSkills: "the most common skills, because no skill was named",
  rated: (n: number) => `rated ${n} or more`,
  free: (percent: number, when: string) => `at least ${percent}% free ${when}`,
  person: "Person",
  availability: "Availability",
  projects: "Projects",
  noProject: "Not on a client project",
  rating: (n: number) => `${n} of ${RATING_MAX}`,
  notListed: "Not listed",
  count: (n: number) => `${n} ${n === 1 ? "person" : "people"}`,
  loading: "Loading skills",
  emptyTitle: "No one matches",
  emptyBody: "Try fewer skills, a lower rating or a wider time window.",
  clear: "Clear search",
  errorTitle: "The skills could not be loaded",
  errorBody: "Check your connection, then try again.",
  retry: "Try again",
  deniedTitle: "Not available",
  denied: "The skills matrix is available to HR, admins and managers.",
  popular: "Popular skills",
  popularCount: (skill: string, people: number) => `${skill}, ${people} ${people === 1 ? "person" : "people"}`,
} as const;
