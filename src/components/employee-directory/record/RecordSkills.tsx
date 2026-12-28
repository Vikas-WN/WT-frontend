import { TableBody, TableCell, TableHead, TableHeader, TableRow, WtTable } from "@/components/dashboard/ui/wtTable";
import { RECORD_COPY } from "@/constants/employeeRecord";

interface SkillRow {
  skill: string;
  kind: string;
  self: string;
  webknot: string;
}

const rating = (value: unknown) => {
  const text = String(value ?? "").trim();
  return text ? `${text}/5` : "—";
};

function toRows(raw: unknown, kind: string): SkillRow[] {
  if (!Array.isArray(raw)) return [];
  return raw.flatMap((item: unknown) => {
    if (!item || typeof item !== "object") return [];
    const row = item as Record<string, unknown>;
    const skill = String(row.skill ?? row.name ?? "").trim();
    if (!skill) return [];
    return [{ skill, kind, self: rating(row.self_rating ?? row.selfRating ?? row.rating ?? row.level), webknot: rating(row.webknot_rating ?? row.webknotRating) }];
  });
}

/** Primary and secondary skills in one table, with the person's own rating next to WebKnot's. */
export function RecordSkills({ primary, secondary }: { primary: unknown; secondary: unknown }) {
  const rows = [...toRows(primary, "Primary"), ...toRows(secondary, "Secondary")];
  if (!rows.length) return <p className="text-sm text-wt-text-muted">{RECORD_COPY.noSkills}</p>;
  return (
    <div role="region" aria-label={RECORD_COPY.skills} tabIndex={0} className="max-w-2xl overflow-x-auto max-sm:[&_td]:px-1.5 max-sm:[&_th]:px-1.5 sm:-ml-3">
      <WtTable className="wt-profile-table">
        <TableHeader>
          <TableRow>
            <TableHead>Skill</TableHead>
            <TableHead>Type</TableHead>
            <TableHead className="text-right">Self<span className="max-sm:sr-only"> rating</span></TableHead>
            <TableHead className="text-right">WebKnot<span className="max-sm:sr-only"> rating</span></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map(({ skill, kind, self, webknot }, index) => (
            <TableRow key={`${kind}-${skill}-${index}`}>
              <TableCell className="font-medium">{skill}</TableCell>
              <TableCell className="text-wt-text-muted">{kind}</TableCell>
              <TableCell className="text-right tabular-nums">{self}</TableCell>
              <TableCell className="text-right tabular-nums">{webknot}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </WtTable>
    </div>
  );
}
