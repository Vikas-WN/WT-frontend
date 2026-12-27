export function defaultEntryTimes(now = new Date()): { start_time: string; end_time: string } {
  const rounded = Math.ceil((now.getHours() * 60 + now.getMinutes()) / 15) * 15;
  const start = Math.min(rounded, 22 * 60 + 45);
  const format = (minutes: number) =>
    `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
  return { start_time: format(start), end_time: format(start + 60) };
}
