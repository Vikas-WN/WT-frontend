import { celebrationWhat, celebrationWhen, type Celebration } from "@/utils/home/celebrations";
import { CelebrationReactions } from "@/components/dashboard/home/celebrations/CelebrationReactions";
import { PersonInitials } from "@/components/dashboard/home/PersonInitials";
import { HOME_CELEBRATIONS_COPY as COPY } from "@/constants/homeCards";

/** Someone's day: who, what and when. On the day itself, you can react. */
export function CelebrationRow({ entry, mine = false }: { entry: Celebration; mine?: boolean }) {
  const today = entry.days_until === 0;
  const myWish = entry.kind === "birthday" ? COPY.myBirthday : COPY.myAnniversary(entry.years);
  const todayText = entry.kind === "birthday" ? COPY.birthdayToday : COPY.anniversaryToday(entry.years);
  return (
    <li className="flex flex-wrap items-center gap-x-2.5 gap-y-1 py-2">
      <PersonInitials name={entry.name} />
      <div className="min-w-[8rem] flex-1">
        <p className="truncate text-sm font-medium text-wt-text">{entry.name}</p>
        <p className="text-xs text-wt-text-muted">{today ? (mine ? myWish : todayText) : celebrationWhat(entry)}</p>
      </div>
      {today ? <CelebrationReactions entry={entry} /> : <span className="shrink-0 text-xs tabular-nums text-wt-text-muted">{celebrationWhen(entry)}</span>}
    </li>
  );
}
