export const PERSON_QUERY_KEYS = { one: (key: string) => ["person", key] as const };

/** After the name of someone from a client. */
export const FROM_CLIENT = "(Client)";
/** After my own name in a list of people. */
export const YOU = "(You)";

export const PERSON_COPY = {
  open: (name: string) => `Who is ${name}?`,
  loading: "Loading",
  noDetails: "No job title yet",
  unknown: "This person has no active WebTrak account.",
  failed: "The details couldn't be loaded. Close this and try again.",
  message: "Message",
  record: "Open record",
} as const;
