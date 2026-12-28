"use client";

import { PersonFace } from "@/components/dashboard/ui/person/PersonFace";
import { personKey } from "@/utils/person";
import { BUCKET_META, type BucketKey } from "@/components/dashboard/home/attendance/attendanceMeta";
import { CardList } from "@/components/dashboard/home/HomeCard";
import { SidePanel } from "@/components/dashboard/ui/SidePanel";
import { HOME_ATTENDANCE_COPY as COPY } from "@/constants/homeCards";
import type { AttendanceBucket } from "@/services/hrms.service";

/** Everyone in one group (office, home or leave) today. */
export function AttendanceBucketDialog({ bucketKey, bucket, onClose }: { bucketKey: BucketKey; bucket: AttendanceBucket; onClose: () => void }) {
  const { label } = BUCKET_META[bucketKey];
  return (
    <SidePanel open onClose={onClose} title={label} description={COPY.people(bucket.count)}>
      <CardList label={label}>
        {bucket.employees.map((person) => (
          <li key={person.email || person.emp_id} className="flex items-center gap-2.5 py-2">
            <PersonFace name={person.name} who={personKey({ email: person.email, empId: person.emp_id })} />
            <span className="min-w-0 flex-1 truncate text-sm font-medium text-wt-text">{person.name}</span>
            {person.department ? <span className="max-w-[45%] truncate text-sm text-wt-text-muted">{person.department}</span> : null}
          </li>
        ))}
      </CardList>
    </SidePanel>
  );
}
