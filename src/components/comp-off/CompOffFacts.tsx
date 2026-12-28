import { DetailList } from "@/components/dashboard/ui/DetailList";
import { Skeleton } from "@/components/ui/skeleton";
import { COMP_OFF_EARN_COPY as COPY } from "@/constants/compOffEarn";
import type { CompOffEarn } from "@/hooks/comp-off/useCompOffEarn";
import { formatApiDateDisplay, parseApiDate } from "@/utils/apiDate";
import { formatBalanceDays } from "@/utils/leaveRequestDisplay";

const TITLE_CLASS = "mb-1 text-sm font-semibold text-wt-text";

/** Beside the claim: what it earns, the credits a person has, and how to use them. */
export function CompOffFacts({ workedDate, credits }: { workedDate: string; credits: CompOffEarn["credits"] }) {
  const worked = parseApiDate(workedDate);
  const { amount, unit } = formatBalanceDays(Math.max(0, credits.units));
  return (
    <div className="divide-y divide-wt-border [&>section]:py-4 [&>section:first-child]:pt-0 [&>section:last-child]:pb-0">
      <section>
        <h3 className={TITLE_CLASS}>{COPY.earnsTitle}</h3>
        <p className="text-sm text-wt-text-muted">{worked ? COPY.earns(worked.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })) : COPY.earnsEmpty}</p>
      </section>
      <section>
        <h3 className={TITLE_CLASS}>{COPY.creditsTitle}</h3>
        {credits.loading ? <Skeleton className="h-10 w-full" /> : <DetailList items={[{ label: COPY.available, value: `${amount} ${unit}` }, { label: COPY.nextExpiry, value: credits.nextExpiry ? formatApiDateDisplay(credits.nextExpiry) : "" }]} />}
      </section>
      <section>
        <h3 className={TITLE_CLASS}>{COPY.useTitle}</h3>
        <p className="text-sm text-wt-text-muted">{COPY.useHint}</p>
      </section>
    </div>
  );
}
