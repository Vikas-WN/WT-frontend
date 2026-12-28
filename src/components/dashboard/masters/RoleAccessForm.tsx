"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useQuery, useQueryClient } from "@tanstack/react-query";

import { InputField, NativeSelectField } from "@/components/dashboard/ui/forms";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Button } from "@/components/ui/button";
import { DASHBOARD_ROUTES } from "@/constants/routes";
import { hrmsService } from "@/services/hrms.service";
import { toPagedRows } from "@/utils/apiRows";
import { formatRoleLabel } from "@/utils/roles";
import { toUserFriendlyApiErrorMessage } from "@/utils/userFriendlyApiError";

const ADDITIONAL_ROLES = ["ROLE_HR", "ROLE_DM", "ROLE_AM", "ROLE_ADMIN", "ROLE_FINANCE", "ROLE_OFFICE_ADMIN"];
const PEOPLE_KEY = ["role-assignment-people"] as const;
const ROLE_OPTIONS = [{ value: "", label: "Choose a role" }, ...ADDITIONAL_ROLES.map((role) => ({ value: role, label: formatRoleLabel(role) }))];

/** Gives an employee one more role on top of what they have. */
export function RoleAccessForm() {
  const queryClient = useQueryClient();
  // The form, then the question, then what became of it.
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("");
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const people = useQuery({
    queryKey: PEOPLE_KEY,
    queryFn: async () => {
      const response = await hrmsService.getOnboardList({ page: "0", size: "200" });
      return toPagedRows((response as { data?: unknown }).data ?? response);
    },
  });

  const review = (event: FormEvent) => {
    event.preventDefault();
    setError("");
    setSuccess("");
    setConfirm(true);
  };

  const assign = async () => {
    if (busy || !ADDITIONAL_ROLES.includes(role) || !email.trim()) return;
    setBusy(true);
    setError("");
    setSuccess("");
    try {
      await hrmsService.assignRole({ target_email: email.trim(), role });
      setSuccess(`${formatRoleLabel(role)} access granted to ${email.trim()}.`);
      setEmail("");
      setRole("");
      setConfirm(false);
      await queryClient.invalidateQueries({ queryKey: PEOPLE_KEY });
    } catch (cause) {
      setError(toUserFriendlyApiErrorMessage(cause, "Access could not be updated."));
      setConfirm(false);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="max-w-2xl">
      <h2 className="text-base font-semibold text-wt-text">Give additional access</h2>
      <p className="mt-0.5 text-sm text-wt-text-muted">
        Adds a role to what someone already has. To replace a role or go back to Employee, use the <Link href={DASHBOARD_ROUTES["employee-directory"]} className="font-medium text-wt-brand hover:underline">employee directory</Link>.
      </p>
      <form onSubmit={review} className="mt-4 space-y-4">
        <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_14rem]">
          <InputField label="Work email" type="email" required list="access-employees" autoComplete="off" value={email} onChange={setEmail} placeholder="name@company.com" description={people.isError ? "Suggestions are unavailable. Type the full work email." : undefined} />
          <NativeSelectField label="Role to add" required value={role} onChange={setRole}>
            {ROLE_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
          </NativeSelectField>
        </div>
        <datalist id="access-employees">
          {people.data?.map((person, index) => person.email ? <option key={String(person.email) + index} value={String(person.email)}>{String(person.name ?? person.email)}</option> : null)}
        </datalist>
        <p className="text-xs text-wt-text-muted">Which roles you may give depends on your own access; the server checks it.</p>
        {error ? <p role="alert" className="text-sm text-wt-danger">{error}</p> : null}
        {success ? <p role="status" className="text-sm text-wt-success">{success}</p> : null}
        <Button type="submit" disabled={busy || !email.trim() || !role}>Review access change</Button>
      </form>
      <ConfirmDialog open={confirm} title="Grant additional access?" description={`${email.trim()} will receive ${formatRoleLabel(role)} permissions in addition to existing access.`} confirmLabel="Grant access" loading={busy} onCancel={() => setConfirm(false)} onConfirm={() => void assign()} />
    </section>
  );
}
