"use client";

import { useEffect, useState } from "react";

import { ReadinessList } from "@/components/employee-onboarding/ReadinessList";
import { AboutSection, DocumentsSection, ExperienceSection, PersonalSection } from "@/components/employee-onboarding/SelfOnboardingSections";
import { Knot } from "@/components/mascot/Knot";
import { Button } from "@/components/ui/button";
import { SELF_ONBOARDING_COPY as COPY } from "@/constants/onboarding";
import { useOnboardOptions } from "@/hooks/useOnboardOptions";
import { fireConfetti } from "@/lib/confetti";
import { hrmsService } from "@/services/hrms.service";
import { FALLBACK_ONBOARD_OPTIONS } from "@/utils/onboardFormOptions";
import { computeOnboardingChecklist } from "@/utils/onboardingChecklist";
import { isNonTechProfile } from "@/utils/roles";
import { clearOnboardFormDraft, createEmptySelfOnboardForm, loadSavedOnboardForm, saveOnboardFormDraft } from "@/utils/selfOnboardFormState";
import { buildSelfOnboardRequest, EMPTY_ONBOARD_FILES, hasEarlierJob, type OnboardFiles, type SelfOnboardForm } from "@/utils/selfOnboardRequest";

/** How long the confetti plays. Signing out replaces the page, so it waits for the end. */
const CELEBRATION_MS = 2200;

type SelfOnboardingPanelProps = {
  workEmail: string;
  initialPersonalEmail?: string;
  initialResumeShareLink?: string;
  /** From the profile, so a person who comes back is not asked again. */
  initialDateOfBirth?: string;
  actionLoading: boolean;
  runAction: (label: string, action: () => Promise<void>) => void;
  onSuccess: () => Promise<void>;
  department?: string;
  role?: string;
  userType?: string;
};

/** A new hire fills in their own details once, to open WebTrak. */
export function SelfOnboardingPanel({ workEmail, initialPersonalEmail = "", initialResumeShareLink = "", initialDateOfBirth = "", actionLoading, runAction, onSuccess, department, role, userType }: SelfOnboardingPanelProps) {
  // Raised after sending, so the file inputs start empty again.
  const [formKey, setFormKey] = useState(0);
  // The answers (also kept for this tab) and the files, which can't be kept.
  const [form, setForm] = useState<SelfOnboardForm>(() => loadSavedOnboardForm() ?? createEmptySelfOnboardForm());
  const [files, setFiles] = useState<OnboardFiles>(EMPTY_ONBOARD_FILES);
  const options = useOnboardOptions().data ?? FALLBACK_ONBOARD_OPTIONS;
  const email = workEmail.trim();
  const earlierJob = hasEarlierJob(form);
  const patch = (changes: Partial<SelfOnboardForm>) => setForm((prev) => ({ ...prev, ...changes }));

  // What HR or an earlier visit already recorded comes first.
  useEffect(() => {
    setForm((prev) => ({
      ...prev,
      personal_email: initialPersonalEmail.trim() || prev.personal_email,
      resume_share_link: initialResumeShareLink.trim() || prev.resume_share_link,
      date_of_birth: initialDateOfBirth.trim() || prev.date_of_birth,
    }));
  }, [initialPersonalEmail, initialResumeShareLink, initialDateOfBirth]);

  // Keeps the answers for this tab, so a reload loses nothing but the files.
  useEffect(() => {
    saveOnboardFormDraft(form);
  }, [form]);

  const submit = () =>
    runAction(COPY.action, async () => {
      // Skills are needed for technical roles only.
      const skillsRequired = !isNonTechProfile(department, role, userType);
      await hrmsService.completeMyOnboarding(buildSelfOnboardRequest({ email, form, files, options, skillsRequired }));
      fireConfetti();
      clearOnboardFormDraft();
      setForm(createEmptySelfOnboardForm());
      setFiles(EMPTY_ONBOARD_FILES);
      setFormKey((key) => key + 1);
      await new Promise((resolve) => setTimeout(resolve, CELEBRATION_MS));
      await onSuccess();
    });

  const checklist = computeOnboardingChecklist(form, files, earlierJob);
  const section = { form, patch, options };

  return (
    <div className="min-w-0 space-y-4">
      <header data-page-hero className="flex items-center gap-4">
        <Knot mood="hello" size={56} label={COPY.mascot} />
        <div>
          <h1 className="text-xl font-semibold text-wt-text">{COPY.title}</h1>
          <p className="mt-1 text-sm text-wt-text-muted">{COPY.description}</p>
        </div>
      </header>
      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_18rem]">
        <section key={formKey} aria-label={COPY.title} className="wt-content-panel px-4 py-5 sm:px-6">
          <div className="wt-form-split">
            <AboutSection {...section} email={email} />
            <ExperienceSection {...section} earlierJob={earlierJob} />
            <PersonalSection {...section} />
            <DocumentsSection {...section} earlierJob={earlierJob} pick={(key, file) => setFiles((prev) => ({ ...prev, [key]: file }))} />
          </div>
        </section>
        <aside className="wt-content-panel space-y-4 p-4 xl:sticky xl:top-4">
          <div>
            <h2 className="text-base font-semibold text-wt-text">{COPY.progress}</h2>
            <p role="status" className="text-xs tabular-nums text-wt-text-muted">{checklist.filter((item) => item.done).length} of {checklist.length} done</p>
          </div>
          <ReadinessList items={checklist} />
          <Button type="button" className="w-full" onClick={submit} disabled={actionLoading}>{COPY.submit}</Button>
        </aside>
      </div>
    </div>
  );
}
