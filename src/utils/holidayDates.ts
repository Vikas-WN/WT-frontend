/**
 * Holiday dates for leave day counts, as ISO yyyy-mm-dd keys (what countLeaveWorkingDays looks up).
 *
 * The API sends holiday_date as dd/mm/yyyy (see DATE_API_CONTRACT.md); ISO and datetimes are accepted too.
 * Optional holidays are skipped: they only count when the employee chooses them, so they are still leave days.
 */

const SLASH_DMY = /^(\d{2})\/(\d{2})\/(\d{4})$/;
const ISO_YMD = /^(\d{4})-(\d{2})-(\d{2})$/;

export function holidayDateToIso(value: unknown): string | null {
  const raw = String(value ?? "").trim();
  const datePart = raw.split(/[\sT]/)[0] ?? "";
  let year: number;
  let month: number;
  let day: number;
  let match = SLASH_DMY.exec(datePart);
  if (match) {
    [day, month, year] = [Number(match[1]), Number(match[2]), Number(match[3])];
  } else if ((match = ISO_YMD.exec(datePart))) {
    [year, month, day] = [Number(match[1]), Number(match[2]), Number(match[3])];
  } else {
    return null;
  }
  const check = new Date(Date.UTC(year, month - 1, day));
  if (check.getUTCFullYear() !== year || check.getUTCMonth() !== month - 1 || check.getUTCDate() !== day) return null;
  return `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export function nonOptionalHolidayIsoDates(holidays: ReadonlyArray<Record<string, unknown>>): Set<string> {
  const dates = new Set<string>();
  for (const holiday of holidays) {
    if (Boolean(holiday.is_optional ?? holiday.isOptional)) continue;
    const iso = holidayDateToIso(holiday.holiday_date ?? holiday.holidayDate);
    if (iso) dates.add(iso);
  }
  return dates;
}
