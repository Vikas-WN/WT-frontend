import {
  Circle, CircleCheck, Flag, Flame, FlaskConical, Hammer, Hourglass, Lightbulb,
  Lock, NotebookPen, Rocket, Search, Snowflake, Target, TriangleAlert, Zap, type LucideIcon,
} from "lucide-react";

// Keep the saved symbol keys compatible with existing boards.
export const marks: [string, string, LucideIcon, string][] = [
  ["🔴", "Red", Circle, "text-red-500"], ["🟠", "Orange", Circle, "text-orange-500"],
  ["🟡", "Yellow", Circle, "text-yellow-500"], ["🔵", "Blue", Circle, "text-blue-500"],
  ["🟢", "Green", Circle, "text-emerald-500"], ["🟣", "Purple", Circle, "text-violet-500"],
  ["⚪", "Open", Circle, "text-slate-400"], ["⚫", "Dark", Circle, "text-slate-500"],
  ["🔥", "Urgent", Flame, "text-red-500"], ["⚡", "Lightning", Zap, "text-amber-500"],
  ["🚩", "Flag", Flag, "text-rose-500"], ["🧊", "Frozen", Snowflake, "text-sky-500"],
  ["🔍", "Review", Search, "text-wt-info"], ["🧪", "Testing", FlaskConical, "text-violet-500"],
  ["✅", "Done", CircleCheck, "text-wt-success"], ["🚀", "Launch", Rocket, "text-wt-brand"],
  ["🎯", "Target", Target, "text-rose-500"], ["🛠️", "Building", Hammer, "text-wt-text"],
  ["⏳", "Waiting", Hourglass, "text-amber-500"], ["💡", "Idea", Lightbulb, "text-yellow-500"],
  ["📝", "Draft", NotebookPen, "text-wt-info"], ["🏁", "Closed", Flag, "text-emerald-500"],
  ["⚠️", "Warning", TriangleAlert, "text-wt-warning"], ["🔒", "Locked", Lock, "text-wt-text-muted"],
];

export function SpaceIcon({ value }: { value?: string }) {
  const mark = marks.find(([key]) => key === value);
  if (!mark) return null;
  const [, , Icon, color] = mark;
  return <Icon aria-hidden size={16} fill={Icon === Circle ? "currentColor" : "none"} className={"inline-block shrink-0 align-text-bottom " + color} />;
}
