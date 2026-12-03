/**
 * The figures in HR/Admin's Pulse header. Pure and import-free (unit-tested in scripts/tests/pulseAdminGlance.test.mjs).
 */

export interface GlanceInput {
  /** Every review waiting for final approval, from any month. */
  awaitingApproval: readonly { month: string }[];
  /** Where everyone stands on the month shown. */
  followUp: { expected: number; approved: number; counts: Partial<Record<string, number>> };
  month: string;
}

export interface Glance {
  awaiting: number;
  awaitingEarlierMonths: number;
  withManagers: number;
  /** Not started, still in draft, or sent back to redo. */
  yetToSubmit: number;
  sentBack: number;
  approved: number;
  expected: number;
  approvedShare: number;
}

export function buildGlance({ awaitingApproval, followUp, month }: GlanceInput): Glance {
  const count = (stage: string) => followUp.counts[stage] ?? 0;
  return {
    awaiting: awaitingApproval.length,
    awaitingEarlierMonths: awaitingApproval.filter((row) => row.month < month).length,
    withManagers: count("WITH_MANAGER"),
    yetToSubmit: count("NOT_STARTED") + count("DRAFT") + count("SENT_BACK"),
    sentBack: count("SENT_BACK"),
    approved: followUp.approved,
    expected: followUp.expected,
    approvedShare: followUp.expected > 0 ? Math.min(1, followUp.approved / followUp.expected) : 0,
  };
}
