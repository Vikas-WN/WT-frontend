"use client";

import { ExternalLink } from "lucide-react";
import { resolveProfilePhotoSrc } from "@/components/dashboard/ui/profile";
import { documentHref } from "@/utils/documentLinks";
import { WtStatusBadge } from "@/components/dashboard/ui/WtStatusBadge";
import { RECORD_COPY } from "@/constants/employeeRecord";

type DocumentItem = {
  label: string;
  href: string | null;
  /** True when the record shows this as captured even without a direct link
   *  (e.g. relieving letter/payslip "on file" flags from older submissions). */
  onFile?: boolean;
  note?: string;
  /** An old upload recorded as `local://…` whose file was never kept: there is nothing to open, so ask for it again. */
  lost?: boolean;
};

/** A stored value as something a browser can open (our download URL for `s3://…`, a web link as is). */
function linkFor(raw: string): Pick<DocumentItem, "href" | "lost"> {
  const href = documentHref(raw);
  if (href) return { href };
  return { href: null, lost: Boolean(raw) && !/^https?:\/\//i.test(raw) };
}

function readString(profile: Record<string, unknown>, ...keys: string[]): string {
  for (const key of keys) {
    const value = profile[key];
    if (typeof value === "string" && value.trim()) return value.trim();
  }
  return "";
}

function readBool(profile: Record<string, unknown>, ...keys: string[]): boolean {
  for (const key of keys) {
    const value = profile[key];
    if (typeof value === "boolean") return value;
  }
  return false;
}

function readStringArray(profile: Record<string, unknown>, ...keys: string[]): string[] {
  for (const key of keys) {
    const value = profile[key];
    if (Array.isArray(value)) {
      return value.filter((v): v is string => typeof v === "string" && v.trim().length > 0);
    }
  }
  return [];
}

function buildDocumentItems(profile: Record<string, unknown>): DocumentItem[] {
  const items: DocumentItem[] = [];

  items.push({
    label: "Profile photo",
    href: resolveProfilePhotoSrc(profile) || null,
  });
  items.push({
    label: "Resume",
    ...linkFor(readString(profile, "resume_share_link", "resumeShareLink")),
  });
  items.push({
    label: "Aadhaar",
    ...linkFor(readString(profile, "aadhaar", "aadhar_card", "aadharCard")),
    onFile: readBool(profile, "aadhaar_on_file", "aadhaarOnFile"),
  });
  items.push({
    label: "PAN card",
    ...linkFor(readString(profile, "pan_card", "panCard")),
    onFile: readBool(profile, "pan_card_on_file", "panCardOnFile"),
  });

  const relievingLetter = readString(
    profile,
    "relieving_letter_url",
    "relievingLetterUrl",
    "reliving_letter_url"
  );
  const relievingOnFile = readBool(
    profile,
    "relieving_letter_on_file",
    "relievingLetterOnFile",
    "reliving_letter_on_file"
  );
  if (relievingLetter || relievingOnFile) {
    items.push({ label: "Relieving letter", ...linkFor(relievingLetter), onFile: relievingOnFile && !relievingLetter });
  }

  const salarySlips = readStringArray(profile, "salary_slip_urls", "salarySlipUrls");
  const salarySlipsOnFile = readBool(profile, "salary_slips_on_file", "salarySlipsOnFile");
  if (salarySlips.length) {
    salarySlips.forEach((url, index) => {
      items.push({
        label: salarySlips.length > 1 ? `Payslip ${index + 1}` : "Payslip",
        ...linkFor(url),
      });
    });
  } else if (salarySlipsOnFile) {
    items.push({ label: "Payslip", href: null, onFile: true });
  }

  const exitSurveySubmitted = readBool(profile, "exit_interview_submitted", "exitInterviewSubmitted");
  if (exitSurveySubmitted) {
    items.push({
      label: "Exit survey",
      href: null,
      onFile: true,
      note: "Submitted. View it under Me → Exit survey.",
    });
  }

  return items;
}

function DocumentState({ item }: { item: DocumentItem }) {
  if (item.href) {
    return (
      <a href={item.href} target="_blank" rel="noopener noreferrer" aria-label={`View ${item.label}`} className="inline-flex min-h-6 items-center gap-1 font-medium text-wt-brand hover:underline">
        View
        <ExternalLink className="size-3.5" aria-hidden />
      </a>
    );
  }
  if (item.lost) {
    return <span className="text-wt-warning" title="This file was not saved when it was uploaded. Please upload it again.">Upload again</span>;
  }
  return item.onFile ? <WtStatusBadge tone="success">On file</WtStatusBadge> : <span className="text-wt-text-muted">Not uploaded</span>;
}

/** What an employee has already submitted, from their own profile response. */
export function MyDocumentsSection({ profile }: { profile: Record<string, unknown> }) {
  return (
    <section className="wt-list-workspace" aria-label={RECORD_COPY.documents}>
      <p className="border-b border-wt-border px-4 py-3 text-sm text-wt-text-muted sm:px-6">{RECORD_COPY.documentsHint}</p>
      <ul className="divide-y divide-wt-border text-sm">
        {buildDocumentItems(profile).map((item) => (
          <li key={item.label} className="flex min-h-[var(--wt-row)] items-center justify-between gap-4 px-4 py-2 sm:px-6">
            <div className="min-w-0">
              <p className="font-medium text-wt-text">{item.label}</p>
              {item.note ? <p className="text-xs text-wt-text-muted">{item.note}</p> : null}
            </div>
            <DocumentState item={item} />
          </li>
        ))}
      </ul>
    </section>
  );
}
