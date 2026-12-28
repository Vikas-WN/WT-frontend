import { RecordTable } from "@/components/dashboard/allocation/RecordTable";
import { EmployeeResumeLink } from "@/components/resumes/EmployeeResumeLink";
import { RESUMES_COPY as COPY } from "@/constants/resumes";
import type { RecordColumn } from "@/types/recordTable";
import { formatResumeCellValue, pickResumeShareLink, resumeRowDisplayName, resumeRowEmpId } from "@/utils/employeeResume";
import { activeSortDirectionForColumn, sortOptionsForColumn, type ListSortOption } from "@/utils/listSort";
import { formatTableColumnHeader } from "@/utils/tableDisplay";

type Row = Record<string, unknown>;

/** The columns are the ones the API sends; the link comes last. */
export function ResumesTable({ rows, fields, sortId, sortOptions, onSort }: { rows: readonly Row[]; fields: readonly string[]; sortId: string; sortOptions: ListSortOption<Row>[]; onSort: (field: string) => void }) {
  const columns: RecordColumn<Row>[] = [
    ...fields.map((field) => ({
      key: field,
      label: formatTableColumnHeader(field),
      wide: /email/i.test(field),
      sortable: sortOptionsForColumn(field, sortOptions).length > 0,
      cell: (row: Row) => <span className="[overflow-wrap:anywhere]">{formatResumeCellValue(row[field])}</span>,
    })),
    { key: "resume-link", label: COPY.column, cell: (row) => <EmployeeResumeLink href={pickResumeShareLink(row)} name={resumeRowDisplayName(row)} /> },
  ];
  const sorted = fields.find((field) => activeSortDirectionForColumn(field, sortId, sortOptions));
  const direction = sorted ? activeSortDirectionForColumn(sorted, sortId, sortOptions) : null;
  return <RecordTable label={COPY.list} columns={columns} rows={rows} rowKey={(row, index) => resumeRowEmpId(row) || `resume-${index}`} sort={sorted && direction ? { key: sorted, direction } : undefined} onSort={onSort} />;
}
