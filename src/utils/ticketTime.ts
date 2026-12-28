import { formatApiDateDisplay } from "@/utils/apiDate";

const API_TIME = /^(\d{2})\/(\d{2})\/(\d{4}) (\d{2}):(\d{2}):(\d{2})$/;
const CLOCK = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });

/** A moment of a ticket (the API sends UTC) as the office's date and clock. */
export function ticketWhen(value: string | null): string {
  const parts = API_TIME.exec(value ?? "");
  if (!parts) return value ?? "";
  const [day, month, year, hour, minute, second] = parts.slice(1).map(Number);
  const [date, clock] = CLOCK.format(new Date(Date.UTC(year, month - 1, day, hour, minute, second))).split(", ");
  return `${formatApiDateDisplay(date)}, ${clock}`;
}
