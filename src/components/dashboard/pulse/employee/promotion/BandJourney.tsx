import { DetailList } from "@/components/dashboard/ui/DetailList";
import { NEXT_BAND_KPIS_COPY as COPY } from "@/constants/nextBandKpis";
import type { NextBandKpisData } from "@/types/nextBandKpis";

function orNotSet(value: string | null | undefined): string {
  return value?.trim() || COPY.notSet;
}

/** Current band, next band, and the department and designation that decide which KPIs apply. */
export function BandJourney({ data }: { data: NextBandKpisData }) {
  return (
    <DetailList
      columns={2}
      items={[
        { label: COPY.currentLabel, value: orNotSet(data.current_band) },
        // No higher band (top of the ladder, or none defined yet): a dash, the reason is shown below.
        { label: COPY.nextLabel, value: data.next_band?.trim() || "—" },
        { label: COPY.departmentLabel, value: orNotSet(data.department) },
        { label: COPY.designationLabel, value: orNotSet(data.current_designation) },
      ]}
    />
  );
}
