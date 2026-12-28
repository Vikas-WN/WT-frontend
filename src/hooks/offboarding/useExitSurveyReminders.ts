"use client";

import { useState } from "react";

import { OFFBOARDING_COPY as COPY } from "@/constants/offboarding";
import { showErrorToast, showSuccessToast } from "@/lib/toast";
import { exitInterviewService } from "@/services/exitInterview.service";
import type { ExitSurveyBulkResendItemResult } from "@/types/exit-interview";

const messageOf = (error: unknown, fallback: string) => (error instanceof Error ? error.message : fallback);

/** Sends the exit survey again, to one person or to the people selected in the list. */
export function useExitSurveyReminders() {
  // Who is being sent to, whether a batch is running, who is selected, and what the last batch did.
  const [sendingTo, setSendingTo] = useState<string | null>(null);
  const [batch, setBatch] = useState(false);
  const [selected, setSelected] = useState<string[]>([]);
  const [results, setResults] = useState<ExitSurveyBulkResendItemResult[]>([]);

  const send = async (empId: string, address?: string) => {
    if (!empId.trim()) return;
    setSendingTo(empId.trim());
    try {
      const { data } = await exitInterviewService.resendSurvey(empId.trim());
      const email = address?.trim() || data?.email?.trim();
      showSuccessToast(data?.message?.trim() || (email ? `Exit survey reminder sent to ${email}.` : "Exit survey reminder sent successfully."));
    } catch (error) {
      showErrorToast(messageOf(error, COPY.resendFailed));
    } finally {
      setSendingTo(null);
    }
  };

  const sendSelected = async () => {
    if (!selected.length || batch) return;
    setBatch(true);
    try {
      const { data, message } = await exitInterviewService.resendSurveyBulk(selected);
      const failed = data?.failed_count ?? 0;
      const summary = message?.trim() || `Exit survey reminders processed: ${data?.sent_count ?? 0} sent, ${data?.skipped_count ?? 0} skipped${failed ? `, ${failed} failed` : ""}.`;
      setSelected([]);
      setResults(data?.results ?? []);
      if (failed > 0 || !data?.sent_count) showErrorToast(summary);
      else showSuccessToast(summary);
    } catch (error) {
      showErrorToast(messageOf(error, COPY.resendManyFailed));
    } finally {
      setBatch(false);
    }
  };

  return { sendingTo, batch, busy: batch || Boolean(sendingTo), selected, setSelected, results, clearResults: () => setResults([]), send, sendSelected };
}

export type ExitSurveyReminders = ReturnType<typeof useExitSurveyReminders>;
