export function timeChoices(current = ""): { value: string; label: string }[] {
  const values = Array.from({ length: 96 }, (_, index) => {
    const hour = Math.floor(index / 4);
    const minute = (index % 4) * 15;
    return `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
  });
  if (/^([01]\d|2[0-3]):[0-5]\d$/.test(current) && !values.includes(current)) {
    values.push(current);
    values.sort();
  }
  return values.map((value) => {
    const [hour, minute] = value.split(":").map(Number);
    return { value, label: `${hour % 12 || 12}:${String(minute).padStart(2, "0")}${hour < 12 ? "am" : "pm"}` };
  });
}

export function defaultEntryTimes(now = new Date()): { start_time: string; end_time: string } {
  const rounded = Math.ceil((now.getHours() * 60 + now.getMinutes()) / 15) * 15;
  const start = Math.min(rounded, 22 * 60 + 45);
  const format = (minutes: number) =>
    `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
  return { start_time: format(start), end_time: format(start + 60) };
}
