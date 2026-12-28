import { ActivityTimeline } from "@/components/dashboard/ui/ActivityTimeline";
import { DetailList, type DetailItem } from "@/components/dashboard/ui/DetailList";
import { RecordSection } from "@/components/employee-directory/record/RecordSection";
import { RecordSkills } from "@/components/employee-directory/record/RecordSkills";
import { RECORD_COPY as COPY, RECORD_FIELD_LABELS } from "@/constants/employeeRecord";
import {
  buildProfileViewSections,
  formatProfileDisplayValue,
  type ProfileDisplayEntry,
  type UserTypeTransitionDisplayRow,
} from "@/utils/employeeDirectory";

const EXPERIENCE = /experience/i;

function toItem(entry: ProfileDisplayEntry): DetailItem {
  const text = formatProfileDisplayValue(entry.value);
  return {
    label: RECORD_FIELD_LABELS[entry.label] ?? entry.label,
    value: text === "—" ? undefined : entry.asScrollableText ? <span className="whitespace-pre-wrap">{text}</span> : text,
    wide: entry.asScrollableText,
  };
}

function UserTypeHistory({ rows }: { rows: UserTypeTransitionDisplayRow[] }) {
  if (!rows.length) return <p className="text-sm text-wt-text-muted">{COPY.noHistory}</p>;
  return (
    <ActivityTimeline
      label={COPY.history}
      className="max-w-xl"
      entries={rows.map((row, index) => ({
        id: `${row.effectiveDate}-${index}`,
        title: `${row.previousUserType} to ${row.newUserType}`,
        detail: row.status,
        when: row.isScheduled ? `Scheduled for ${row.effectiveDate}` : row.effectiveDate,
        tone: row.isScheduled ? "info" : "default",
      }))}
    />
  );
}

/** The facts of one person. Date of birth is only for the person's own profile. */
export function RecordOverview({ profile, resumeShareHref, includeDateOfBirth = false }: { profile: Record<string, unknown>; resumeShareHref?: string | null; includeDateOfBirth?: boolean }) {
  const [work, personal] = buildProfileViewSections(profile, resumeShareHref, { includeDateOfBirth });
  const facts = work.entries.filter((entry) => !entry.asSkillsTable && !entry.asUserTypeHistoryTable);
  const history = work.entries.find((entry) => entry.asUserTypeHistoryTable)?.value;
  const skills = (label: string) => work.entries.find((entry) => entry.label === label)?.value;

  return (
    <div className="wt-content-panel">
      <RecordSection title={COPY.work}>
        <DetailList columns={3} items={facts.filter((entry) => !EXPERIENCE.test(entry.label)).map(toItem)} />
      </RecordSection>
      <RecordSection title={COPY.experience}>
        <DetailList columns={3} items={facts.filter((entry) => EXPERIENCE.test(entry.label)).map(toItem)} />
      </RecordSection>
      <RecordSection title={COPY.skills}>
        <RecordSkills primary={skills("Primary Skills")} secondary={skills("Secondary Skills")} />
      </RecordSection>
      <RecordSection title={COPY.personal}>
        <DetailList columns={3} items={personal.entries.map(toItem)} />
      </RecordSection>
      <RecordSection title={COPY.history}>
        <UserTypeHistory rows={Array.isArray(history) ? (history as UserTypeTransitionDisplayRow[]) : []} />
      </RecordSection>
    </div>
  );
}
