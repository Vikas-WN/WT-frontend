"use client";

import { ApiDateField, InputField, SelectField } from "@/components/dashboard/ui/forms";
import { SkillsMultiSelectField } from "@/components/dashboard/ui/SkillsMultiSelectField";
import { Button } from "@/components/ui/button";
import { EXTENSION_COPY as COPY } from "@/constants/allocationExtension";
import { useExtensionForm } from "@/hooks/dashboard/useExtensionForm";
import { formatApiDateDisplay } from "@/utils/apiDate";

/** Mount it only while it is open: it starts empty each time. */
export function ExtensionForm({ onClose }: { onClose: () => void }) {
  const { form, set, setProject, projects, people, loadingProjects, context, loadingContext, blocked, sending, send } = useExtensionForm(onClose);
  const picked = form.userEmails.length;
  const ready = picked > 0 && form.projectCode.trim() !== "";
  const firstName = people.find(({ email }) => email === form.userEmails[0])?.name;
  const currentEnd = !ready ? COPY.pickFirst : loadingContext ? COPY.loading : context?.current_end_date ? formatApiDateDisplay(context.current_end_date) : "—";

  return (
    <section aria-labelledby="extension-form" className="wt-list-workspace">
      <header className="wt-list-heading">
        <div>
          <h2 id="extension-form" className="text-base font-semibold text-wt-text">{COPY.formTitle}</h2>
          <p className="text-sm text-wt-text-muted">{COPY.formHint}</p>
        </div>
      </header>
      <div className="space-y-4 p-4">
        <div className="grid gap-4 md:grid-cols-2">
          <SelectField label={COPY.project} required value={form.projectCode} onChange={setProject} disabled={loadingProjects || !projects.length} placeholder={loadingProjects ? COPY.loadingProjects : projects.length ? COPY.selectProject : COPY.noProjects} options={projects.map(({ code, name }) => ({ value: code, label: name }))} />
          <SkillsMultiSelectField label={COPY.people} required value={form.userEmails} onChange={(userEmails) => set({ userEmails })} disabled={!people.length} loading={loadingProjects} loadingLabel={COPY.loadingPeople} placeholder={!form.projectCode.trim() ? COPY.projectFirst : people.length ? COPY.selectPeople : COPY.noPeople} options={people.map(({ email, name }) => ({ value: email, label: name }))} />
          <div className="text-sm" aria-live="polite">
            <p className="font-medium text-wt-text">{COPY.currentEnd}</p>
            <p className="mt-2 tabular-nums text-wt-text-muted">{currentEnd}</p>
            {picked > 1 && firstName ? <p className="text-xs text-wt-text-muted">{COPY.currentEndFor(firstName)}</p> : null}
            {blocked ? <p className="text-wt-warning">{COPY.noEndDate}</p> : null}
          </div>
          <ApiDateField label={COPY.requestedEnd} required min={context?.minimum_requested_end_date ?? undefined} disabled={!ready || blocked} value={form.requestedEndDate} onChange={(requestedEndDate) => set({ requestedEndDate })} />
          <div className="md:col-span-2"><InputField label={COPY.reason} required value={form.reason} onChange={(reason) => set({ reason })} placeholder={COPY.reasonPlaceholder} /></div>
        </div>
        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" disabled={sending} onClick={onClose}>{COPY.cancel}</Button>
          <Button type="button" variant="brand" disabled={sending || loadingContext || !picked || blocked} onClick={send}>{sending ? COPY.submitting : COPY.submit(picked)}</Button>
        </div>
      </div>
    </section>
  );
}
