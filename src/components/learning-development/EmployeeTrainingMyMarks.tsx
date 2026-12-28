"use client";

import { useState } from "react";
import { Award } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CertificateModal } from "@/components/learning-development/CertificateModal";
import { SummaryStrip } from "@/components/dashboard/ui/SummaryStrip";
import { TableRowsSkeleton } from "@/components/dashboard/ui/SectionSkeleton";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useMyTrainingMarks } from "@/hooks/learning/useLearningTrainings";
import { ApiError } from "@/api/error";
import { hrmsService } from "@/services/hrms.service";
import { notifyError } from "@/lib/notify";

function myMarksErrorMessage(error: unknown): {
  message: string;
  showEnroll: boolean;
} {
  if (!(error instanceof ApiError)) {
    return {
      message: error instanceof Error ? error.message : "Could not load scores.",
      showEnroll: false,
    };
  }

  const detail = error.message.trim();
  const lower = detail.toLowerCase();

  if (error.status === 403 && lower.includes("not enrolled")) {
    return {
      message:
        detail ||
        "You are not enrolled in this training. Enroll below or ask HR to add you as a trainee.",
      showEnroll: true,
    };
  }

  if (error.status === 403 && (lower.includes("not published") || lower.includes("publish"))) {
    return {
      message:
        detail.includes("Publish") || detail.includes("publish")
          ? detail
          : "Scores are saved but not published yet. You will see them here once HR publishes each assessment.",
      showEnroll: false,
    };
  }

  if (error.status === 404) {
    return {
      message: detail || "No scores found for your account on this training yet.",
      showEnroll: false,
    };
  }

  return { message: detail || "Could not load scores.", showEnroll: false };
}

export function EmployeeTrainingMyMarks({
  trainingId,
  enabled = true,
}: {
  trainingId: string;
  enabled?: boolean;
}) {
  const qc = useQueryClient();
  const marksQ = useMyTrainingMarks(trainingId, Boolean(enabled && trainingId.trim()));
  // The certificate dialog.
  const [showCertificate, setShowCertificate] = useState(false);

  const enrollMut = useMutation({
    mutationFn: () => hrmsService.selfEnrollTraining(trainingId),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["learning", "my-marks", trainingId] });
      await qc.invalidateQueries({ queryKey: ["learning", "trainings", "open"] });
    },
  });

  if (marksQ.isLoading) return <TableRowsSkeleton rows={4} columns={4} />;

  if (marksQ.isError) {
    const { message, showEnroll } = myMarksErrorMessage(marksQ.error);
    return (
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
        <p className="text-sm text-wt-text-muted">{message}</p>
        {showEnroll ? (
          <Button type="button" disabled={enrollMut.isPending} onClick={() => enrollMut.mutate(undefined, { onError: (e) => notifyError(e instanceof Error ? e.message : String(e)) })}>
            {enrollMut.isPending ? "Enrolling…" : "Enroll in this training"}
          </Button>
        ) : null}
      </div>
    );
  }

  const marks = marksQ.data;
  if (!marks?.assessments.length) return <p className="px-4 py-3 text-sm text-wt-text-muted">No published scores yet for this training.</p>;

  const totalWeight = marks.assessments.reduce((sum, a) => sum + (a.weightPercent > 0 ? a.weightPercent : 0), 0);
  return (
    <>
      <SummaryStrip
        label="My scores"
        className="rounded-none border-0 border-b"
        items={[
          { id: "overall", label: "Overall score", value: marks.finalScorePercent != null ? `${marks.finalScorePercent}%` : "—", hint: marks.allAssessmentsPublished ? "Every assessment is published" : "Shown once every assessment is published" },
          { id: "scored", label: "Assessments scored", value: marks.assessments.length },
          { id: "published", label: "Published", value: marks.allAssessmentsPublished ? "All" : "Some", hint: totalWeight > 0 ? `Total weight ${totalWeight}%` : undefined },
        ]}
      />
      <table aria-label="My assessment scores" className="wt-stack-table w-full text-sm">
        <thead>
          <tr className="border-b border-wt-border">{["Assessment", "Weight", "Score", "Status"].map((heading) => <th key={heading} scope="col" className="px-4 py-2 text-left">{heading}</th>)}</tr>
        </thead>
        <tbody className="divide-y divide-wt-border">
          {marks.assessments.map((a) => (
            <tr key={a.assessmentId}>
              <td data-wide className="px-4 py-2 font-medium text-wt-text">{a.name}</td>
              <td data-label="Weight" className="px-4 py-2 tabular-nums text-wt-text-muted">{a.weightPercent > 0 ? `${a.weightPercent}%` : "—"}</td>
              <td data-label="Score" className="px-4 py-2 tabular-nums text-wt-text">{a.score}%</td>
              <td data-label="Status" className="px-4 py-2 text-wt-text-muted">Published</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="border-t border-wt-border px-4 py-3">
        <Button type="button" variant="outline" onClick={() => setShowCertificate(true)}><Award aria-hidden />View certificate</Button>
      </div>
      {showCertificate ? <CertificateModal trainingId={trainingId} onClose={() => setShowCertificate(false)} /> : null}
    </>
  );
}
