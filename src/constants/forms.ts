import type { QuestionType } from "@/types/form";

export const FORM_QUERY_KEYS = {
  mine: ["forms", "mine"] as const,
  minePage: (params: object) => ["forms", "mine", params] as const,
  managed: ["forms", "managed"] as const,
  managedPage: (params: object) => ["forms", "managed", params] as const,
  detail: (id: number) => ["forms", "detail", id] as const,
  responses: (id: number) => ["forms", "responses", id] as const,
  all: ["forms"] as const,
};

export const FORM_REFRESH_MS = 60_000;
export const FORM_HOME_LIMIT = 3;
export const FORM_MAX_QUESTIONS = 50;
export const FORM_MIN_CHOICES = 2;
export const FORM_TEXT_PREVIEW_LIMIT = 5;

export const QUESTION_TYPE_OPTIONS: ReadonlyArray<{ value: QuestionType; label: string }> = [
  { value: "SHORT_TEXT", label: "Short answer" },
  { value: "LONG_TEXT", label: "Long answer" },
  { value: "SINGLE_CHOICE", label: "Choose one" },
  { value: "MULTI_CHOICE", label: "Choose several" },
  { value: "RATING", label: "Rating (1–5)" },
  { value: "YES_NO", label: "Yes / No" },
  { value: "DATE", label: "Date" },
];

export const CHOICE_TYPES: ReadonlyArray<QuestionType> = ["SINGLE_CHOICE", "MULTI_CHOICE"];

export const RATING_LABELS = ["Poor", "Below", "Meets", "Above", "Exceptional"] as const;

export type FormStatusFilter = "all" | "todo" | "done";

export const FORM_STATUS_OPTIONS: ReadonlyArray<{ value: FormStatusFilter; label: string }> = [
  { value: "all", label: "All statuses" },
  { value: "todo", label: "To do" },
  { value: "done", label: "Done" },
];

export const FORM_COPY = {
  searchPlaceholder: "Search forms",
  linkGone: "That form is no longer available.",
  allCategories: "All categories",
  statusLabel: "Status",
  count: (n: number) => `${n} ${n === 1 ? "form" : "forms"}`,
  from: (name: string) => `From ${name}`,
  dueOn: (date: string) => `Due ${date}`,
  sentAnswers: (date: string) => `Answered ${date}`,
  questions: (n: number) => `${n} ${n === 1 ? "question" : "questions"}`,
  toDo: "To do",
  collecting: "Open",
  view: "View",
  openForm: (action: string, title: string) => `${action}: ${title}`,
  columns: { form: "Form", due: "Due", status: "Status", answered: "Answered", action: "Action" },
  noDue: "No date",
  loading: "Loading…",
  loadFailed: "Couldn't load this form",
  responsesFailed: "Couldn't load the responses",
  retry: "Try again",
  cancel: "Cancel",
  close: "Close",
  answeredOf: (n: number, total: number) => `${n} of ${total} answered`,
  answeredTab: (n: number) => `Answered (${n})`,
  pendingTab: (n: number) => `Not yet (${n})`,
  everyoneAnswered: "Everyone has answered.",
  average: "Average",
  answeredCount: (n: number) => `${n} answered`,
  moreAnswers: (n: number) => `${n} more. Export the CSV to see them all.`,
  yes: "Yes",
  no: "No",
  question: (n: number) => `Question ${n}`,
  questionLabel: "Question",
  questionExample: "What do you want to ask?",
  answerType: "Answer type",
  options: "Options (one per line)",
  moveUp: "Move up",
  moveDown: "Move down",
  deleteQuestion: "Delete question",
  categoryLabel: "Category",
  pageTitle: "Forms",
  pageDescription: "Surveys, requests and sign-ups sent to you, and the ones you send.",
  tabToFill: "To fill",
  tabSent: "Sent by me",
  create: "New form",
  emptyToFillTitle: "Nothing to fill in",
  emptyToFillDescription: "Forms sent to you will show up here.",
  emptySentTitle: "No forms yet",
  emptySentDescription: "Build a form, choose who gets it, and watch the responses come in.",
  due: "Due",
  overdue: "Overdue",
  closed: "Closed",
  done: "Answered",
  fill: "Fill in",
  edit: "Edit answers",
  results: "Results",
  composerTitle: "New form",
  composerDescription: "Add your questions and choose who should answer.",
  titleLabel: "Form title",
  titlePlaceholder: "Annual day t-shirt sizes",
  descriptionLabel: "Description (optional)",
  dueLabel: "Due date (optional)",
  addQuestion: "Add question",
  send: "Send form",
  sending: "Sending…",
  submit: "Submit",
  submitting: "Saving…",
  update: "Update answers",
  required: "Required",
  closedNotice: "This form is closed, so answers can't be changed.",
  exportCsv: "Export CSV",
  remind: "Remind",
  closeForm: "Close form",
  reopenForm: "Reopen form",
  noAnswers: "No answers yet.",
  homeTitle: "Forms to fill",
  homeEmpty: "You're all caught up.",
  homeCta: "See all",
} as const;
