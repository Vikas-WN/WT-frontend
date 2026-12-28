import { PersonFace } from "@/components/dashboard/ui/person/PersonFace";
import { personKey } from "@/utils/person";
import Link from "next/link";

import { RecordTable } from "@/components/dashboard/allocation/RecordTable";
import { buttonVariants } from "@/components/ui/button";
import { TALENT_POOL_COPY as COPY } from "@/constants/talentPool";
import type { RecordColumn } from "@/types/recordTable";
import { buildAllocateHref, formatTalentPoolPreviousProject, type UnallocatedTalentPoolItem } from "@/utils/talentPool";

const nameOf = (row: UnallocatedTalentPoolItem) => row.employee_name || row.employee_email;

export function TalentPoolTable({ label, rows, daysLabel }: { label: string; rows: readonly UnallocatedTalentPoolItem[]; daysLabel: string }) {
  const columns: RecordColumn<UnallocatedTalentPoolItem>[] = [
    { key: "name", label: COPY.person, cell: (row) => <span className="flex min-w-0 items-center gap-2.5"><PersonFace name={nameOf(row)} who={personKey({ email: row.employee_email })} /><span className="truncate font-medium">{nameOf(row)}</span></span> },
    { key: "days", label: daysLabel, cell: (row) => <span className="tabular-nums">{COPY.days(row.days_without_project_allocation)}</span> },
    { key: "previous", label: COPY.previous, cell: (row) => formatTalentPoolPreviousProject(row.previous_project_code, row.previous_project_name) },
  ];
  return (
    <RecordTable
      label={label}
      columns={columns}
      rows={rows}
      rowKey={(row) => `${row.user_id}-${row.employee_email}`}
      actionsLabel={COPY.actions}
      actions={(row) => <Link href={buildAllocateHref(row)} aria-label={COPY.allocateName(nameOf(row))} className={buttonVariants({ variant: "outline", size: "sm" })}>{COPY.allocate}</Link>}
    />
  );
}
