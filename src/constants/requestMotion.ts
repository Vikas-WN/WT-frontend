export const REQUEST_SCENE_COPY = {
  leaveEmpty: "Pick your dates",
  days: (count: number) => `${count} ${count === 1 ? "day" : "days"} off`,
  /** For dates that are all weekends or holidays. */
  noDays: "No working days in these dates",
  more: (count: number) => `+${count}`,
  wfhEmpty: "Pick the day you'll work from home",
  compOffEmpty: "Pick the day you worked",
  compOffWorked: (day: string) => `Worked ${day}`,
  compOffEarns: "Earns 1 day off once it's approved",
  compOffCoin: "+1",
} as const;
