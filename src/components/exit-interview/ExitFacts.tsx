import { DetailList } from "@/components/dashboard/ui/DetailList";
import { EXIT_SURVEY_COPY as COPY } from "@/constants/exitSurvey";
import type { ExitInterviewFormDefinition } from "@/types/exit-interview";
import { formatApiDateDisplay } from "@/utils/apiDate";
import { isReadonlyField } from "@/utils/exitInterview";

interface ExitFactsProps {
  form: ExitInterviewFormDefinition;
  /** What HR already knows, by question. Shown here so it isn't asked again. */
  autofill: Record<string, string>;
  resignation?: string | null;
  lastDay?: string | null;
  daysLeft?: number | null;
}

/** Who is leaving and when. People who leave on a last working day only have no resignation date. */
export function ExitFacts({ form, autofill, resignation, lastDay, daysLeft }: ExitFactsProps) {
  const known = form.fields.filter(isReadonlyField).map((field) => ({
    label: field.label,
    value: (field.widget === "readonly_date" ? formatApiDateDisplay(autofill[field.key]) : autofill[field.key]) || "—",
  }));
  const resignedOn = formatApiDateDisplay(resignation);
  const showResigned = resignedOn && resignedOn !== "—" && !known.some(({ label }) => label.toLowerCase() === COPY.resignation.toLowerCase());
  return (
    <DetailList
      columns={3}
      items={[
        ...known,
        ...(showResigned ? [{ label: COPY.resignation, value: resignedOn }] : []),
        { label: COPY.lastDay, value: formatApiDateDisplay(lastDay) },
        ...(daysLeft == null ? [] : [{ label: COPY.daysLeft, value: daysLeft }]),
      ]}
    />
  );
}
