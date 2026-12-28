"use client";

import { useState } from "react";
import { FileSpreadsheet, FileText } from "lucide-react";

import { Button } from "@/components/ui/button";
import { notifyError } from "@/lib/notify";
import { exportReportPdf, exportReportXlsx, type PulseReport } from "@/utils/pulse/pulseExport";

/** "PDF" and "Excel" side by side: both download the same branded report. The report is built on click. */
export function ExportButtons({ build, disabled = false }: { build: () => PulseReport; disabled?: boolean }) {
  const [busy, setBusy] = useState<"pdf" | "xlsx" | null>(null);
  const run = async (kind: "pdf" | "xlsx") => {
    setBusy(kind);
    try {
      const report = build();
      if (kind === "pdf") await exportReportPdf(report);
      else exportReportXlsx(report);
    } catch {
      notifyError("Couldn't create the export. Please try again.");
    } finally {
      setBusy(null);
    }
  };
  return (
    <div className="inline-flex gap-2" role="group" aria-label="Export">
      <Button type="button" variant="outline" disabled={disabled || busy !== null} onClick={() => void run("pdf")}>
        <FileText aria-hidden /> {busy === "pdf" ? "Preparing…" : "PDF"}
      </Button>
      <Button type="button" variant="outline" disabled={disabled || busy !== null} onClick={() => void run("xlsx")}>
        <FileSpreadsheet aria-hidden /> {busy === "xlsx" ? "Preparing…" : "Excel"}
      </Button>
    </div>
  );
}
