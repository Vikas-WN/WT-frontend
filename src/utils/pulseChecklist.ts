/**
 * The "what have I missed?" checklist for a Pulse self-review or a manager's review. Pure: given
 * what has been filled in so far it says, item by item, what is still missing and why — so the
 * screen can show it and the Submit button can rely on it. No React, no app imports.
 */

export interface ChecklistItem {
  key: string;
  label: string;
  done: boolean;
  /** What is still needed for this item, e.g. "rating and comment". Empty when done. */
  missing: string;
}

export interface ChecklistGroup {
  key: string;
  title: string;
  items: ChecklistItem[];
  /** The wizard step this group is filled in on, so a missing item can link straight to it. */
  step?: number;
}

export interface NamedItem {
  id: number;
  name: string;
}

export interface ChecklistInput {
  kpis: readonly NamedItem[];
  kpiRatings: Readonly<Record<number, number>>;
  kpiComments: Readonly<Record<number, string>>;
  /** Managers only: a KPI rated at or below this level needs no reason (see MANAGER_KPI_COMMENT_REQUIRED_ABOVE). */
  kpiCommentRequiredAbove?: number;
  /** Employee self-review: a reason is asked for at every level except Meets Expectations (KPIs and values alike), and an
   *  unrated item is missing just its rating, because there is no comment box until a level is chosen. */
  selfReview?: boolean;
  /** Webknot values to be rated — for a manager, only those the employee rated. */
  values: readonly NamedItem[];
  valueRatings: Readonly<Record<number, number>>;
  valueComments: Readonly<Record<number, string>>;
  /** Employee self-review only: the parts that aren't KPIs or values. */
  projects?: { required: boolean; selected: number; max: number };
  /** One overall comment per KPI parameter (employee and manager): each needs MIN_PARAMETER_COMMENT characters. */
  parameters?: readonly { name: string; comment: string }[];
  /** Employee self-review only: which of the chosen projects' managers review it (at least one). */
  managers?: { required: boolean; selected: number };
  /** Employee self-review only: each claimed certification needs proof (a link or note) to submit. */
  certifications?: readonly { id: number; name: string; proof: string }[];
  reviewer?: { required: boolean; chosen: boolean };
}

export interface ChecklistSteps {
  parameters: number;
  projects: number;
  managers: number;
  certifications: number;
  kpis: number;
  values: number;
  reviewer: number;
}

/** A rating's reason must be at least this long to submit (matches the backend's MIN_ITEM_COMMENT_LENGTH). */
export const MIN_ITEM_COMMENT = 50;

/** An overall parameter comment must be at least this long to submit (matches MIN_PARAMETER_COMMENT_LENGTH). */
export const MIN_PARAMETER_COMMENT = 20;

/** Whether an overall parameter comment is long enough to submit. */
export function isParameterCommentDone(comment: string | undefined): boolean {
  return reasonLength(comment) >= MIN_PARAMETER_COMMENT;
}

/** Characters that count towards the minimum: surrounding spaces don't. */
export function reasonLength(value: string | undefined): number {
  return (value ?? "").trim().length;
}

/** A manager's KPI rating needs its reason only above this level (3 = Meets Expectations), matching the backend's
 *  MANAGER_KPI_COMMENT_REQUIRED_ABOVE: Above Expectations and Exceptional must be explained. */
export const MANAGER_KPI_COMMENT_REQUIRED_ABOVE = 3;

/** The one level a self-review needs no reason for (3 = Meets Expectations), matching the backend's
 *  SELF_COMMENT_EXEMPT_LEVEL. Poor, Below, Above and Exceptional must each be explained. */
export const SELF_COMMENT_EXEMPT_LEVEL = 3;

/** Whether the self-review requires a comment: any level but Meets Expectations. At Meets one can still be added
 *  (optional, behind a + button). */
export function selfCommentRequired(rating: number | undefined | null): boolean {
  return rating != null && rating >= 1 && rating !== SELF_COMMENT_EXEMPT_LEVEL;
}

/** A self-review KPI or value is done once it is rated and, unless it is Meets Expectations, explained at length. */
export function isSelfExplained(rating: number | undefined | null, comment: string | undefined): boolean {
  if (rating == null || rating < 1) return false;
  return !selfCommentRequired(rating) || reasonLength(comment) >= MIN_ITEM_COMMENT;
}

/** Whether a reason is required for this rating: always, unless `commentRequiredAbove` is set and the rating is at or
 *  below it. */
export function reasonRequired(rating: number | undefined | null, commentRequiredAbove?: number): boolean {
  return commentRequiredAbove == null || rating == null || rating < 1 || rating > commentRequiredAbove;
}

/** A KPI or value is done once it has a real rating and, where one is required, a reason of at least MIN_ITEM_COMMENT
 *  characters. */
export function isExplained(rating: number | undefined | null, comment: string | undefined, commentRequiredAbove?: number): boolean {
  if (rating == null || rating < 1) return false;
  return !reasonRequired(rating, commentRequiredAbove) || reasonLength(comment) >= MIN_ITEM_COMMENT;
}

/** A rating is a real one only from 1 up; a 0 is the form's "not chosen yet". */
function isRated(rating: number | undefined): boolean {
  return rating != null && rating >= 1;
}

function missingParts(rated: boolean, comment: string | undefined, required = true): string {
  const length = reasonLength(comment);
  const commented = !required || length >= MIN_ITEM_COMMENT;
  if (rated && commented) return "";
  // A started but short reason says how much is left; an empty one asks for the comment.
  const left = MIN_ITEM_COMMENT - length;
  const reason = length === 0 ? "comment" : `${left} more character${left === 1 ? "" : "s"}`;
  if (!rated && !commented) return `rating and ${reason}`;
  return rated ? reason : "rating";
}

function explainedItems(
  prefix: string,
  items: readonly NamedItem[],
  ratings: Readonly<Record<number, number>>,
  comments: Readonly<Record<number, string>>,
  commentRequiredAbove?: number,
  selfReview = false
): ChecklistItem[] {
  return items.map((item) => {
    const rated = isRated(ratings[item.id]);
    const required = selfReview ? selfCommentRequired(ratings[item.id]) : reasonRequired(ratings[item.id], commentRequiredAbove);
    return {
      key: `${prefix}:${item.id}`,
      label: item.name,
      done: selfReview ? isSelfExplained(ratings[item.id], comments[item.id]) : isExplained(ratings[item.id], comments[item.id], commentRequiredAbove),
      missing: missingParts(rated, comments[item.id], required),
    };
  });
}

export function buildChecklist(input: ChecklistInput, steps?: Partial<ChecklistSteps>): ChecklistGroup[] {
  const groups: ChecklistGroup[] = [];

  if (input.projects?.required) {
    const { selected, max } = input.projects;
    const ok = selected >= 1 && selected <= max;
    groups.push({
      key: "projects",
      title: "Projects",
      step: steps?.projects,
      items: [
        {
          key: "projects",
          label: `Pick 1 to ${max} projects`,
          done: ok,
          missing: ok ? "" : selected === 0 ? "pick at least one" : `pick no more than ${max}`,
        },
      ],
    });
  }

  if (input.managers?.required) {
    const ok = input.managers.selected >= 1;
    groups.push({
      key: "managers",
      title: "Reviewers",
      step: steps?.managers,
      items: [{ key: "managers", label: "Choose who reviews you", done: ok, missing: ok ? "" : "pick at least one manager" }],
    });
  }

  if (input.certifications && input.certifications.length > 0) {
    groups.push({
      key: "certifications",
      title: "Certifications",
      step: steps?.certifications,
      items: input.certifications.map((c) => {
        const done = c.proof.trim().length > 0;
        return { key: `certification-${c.id}`, label: c.name, done, missing: done ? "" : "needs proof" };
      }),
    });
  }

  if (input.kpis.length > 0) {
    groups.push({
      key: "kpis",
      title: "KPIs",
      step: steps?.kpis,
      items: explainedItems(
        "kpi",
        input.kpis,
        input.kpiRatings,
        input.kpiComments,
        input.kpiCommentRequiredAbove,
        input.selfReview
      ),
    });
  }
  if (input.parameters && input.parameters.length > 0) {
    groups.push({
      key: "parameters",
      title: "Overall comments",
      step: steps?.parameters ?? steps?.kpis,
      items: input.parameters.map((p) => {
        const done = isParameterCommentDone(p.comment);
        const typed = reasonLength(p.comment);
        return {
          key: `parameter:${p.name}`,
          label: p.name,
          done,
          missing: done ? "" : typed === 0 ? "needs an overall comment" : `${MIN_PARAMETER_COMMENT - typed} more characters`,
        };
      }),
    });
  }
  if (input.values.length > 0) {
    groups.push({
      key: "values",
      title: "Webknot values",
      step: steps?.values,
      items: explainedItems(
        "value",
        input.values,
        input.valueRatings,
        input.valueComments,
        undefined,
        input.selfReview
      ),
    });
  }

  if (input.reviewer?.required) {
    groups.push({
      key: "reviewer",
      title: "Reviewer",
      step: steps?.reviewer,
      items: [
        {
          key: "reviewer",
          label: "Choose an HR or Admin reviewer",
          done: input.reviewer.chosen,
          missing: input.reviewer.chosen ? "" : "choose one",
        },
      ],
    });
  }

  return groups;
}

export interface ChecklistSummary {
  done: number;
  total: number;
  remaining: number;
  complete: boolean;
}

export function summarizeChecklist(groups: readonly ChecklistGroup[]): ChecklistSummary {
  const items = groups.flatMap((group) => group.items);
  const done = items.filter((item) => item.done).length;
  return { done, total: items.length, remaining: items.length - done, complete: done === items.length };
}

/** Per-group "3/5" for a step header or badge. */
export function summarizeGroup(group: ChecklistGroup): { done: number; total: number } {
  return { done: group.items.filter((item) => item.done).length, total: group.items.length };
}
