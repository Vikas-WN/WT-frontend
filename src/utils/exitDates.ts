import { compareApiDates } from "@/utils/apiDate";
import { normalizeDirectoryUserType } from "@/utils/userTypeTransition";

/** Interns and consultants exit on a last working day only: they have no resignation date. */
export function exitsOnLastDayOnly(userType: unknown): boolean {
  const type = normalizeDirectoryUserType(userType);
  return type === "CONSULTANT" || type === "INTERN";
}

/** Validate exit dates when HR moves an employee onto an exit status. */
export function exitDateError(
  resignationDate: string,
  lastWorkingDay: string,
  userType: string,
  targetLabel: string
): string | null {
  const resignation = resignationDate.trim();
  const lwd = lastWorkingDay.trim();

  if (exitsOnLastDayOnly(userType)) {
    if (!lwd) return `Last Working Day is required before changing status to ${targetLabel}.`;
    return null;
  }
  if (!resignation && !lwd) {
    return `Resignation Date and Last Working Day are required before changing status to ${targetLabel}.`;
  }
  if (!resignation) return "Resignation Date is required.";
  if (!lwd) return "Last Working Day is required.";
  if (compareApiDates(resignation, lwd) > 0) {
    return "Resignation Date must be on or before Last Working Day.";
  }
  return null;
}
