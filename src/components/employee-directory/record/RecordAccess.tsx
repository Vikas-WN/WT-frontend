"use client";

import { EmployeePortalRoleSelect } from "@/components/employee-directory/EmployeePortalRoleSelect";
import { RecordSection } from "@/components/employee-directory/record/RecordSection";
import { RECORD_COPY as COPY } from "@/constants/employeeRecord";
import { pickPortalRoles } from "@/utils/roles";
import { normalizeEmployeeStatusKey } from "@/utils/userStatus";

export function RecordAccess({ profile, email, ownRecord }: { profile: Record<string, unknown>; email: string; ownRecord: boolean }) {
  const status = profile.status ?? profile.user_status ?? profile.userStatus;
  const hint = ownRecord ? COPY.accessOwn : normalizeEmployeeStatusKey(status) === "INVITED" ? COPY.accessInvited : COPY.accessHint;
  return (
    <div className="wt-content-panel">
      <RecordSection title={COPY.access} description={hint}>
        <EmployeePortalRoleSelect email={email} portalRoles={pickPortalRoles(profile)} employeeStatus={status} canEdit={!ownRecord} />
      </RecordSection>
    </div>
  );
}
