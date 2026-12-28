"use client";

import { useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";

import { endpoints } from "@/api/endpoints";
import type { ImportDefinition } from "@/constants/bulkImports";
import { hrmsService } from "@/services/hrms.service";
import { apiRecord } from "@/utils/apiCollection";
import { csvCell, importCsv, validateImport, type ImportPreview } from "@/utils/bulkImportValidation";
import { toUserFriendlyApiErrorMessage } from "@/utils/userFriendlyApiError";

const TARGETS: Record<string, string> = {
  people: endpoints.upload.userData,
  users: endpoints.user.batch,
  leave: endpoints.upload.leave,
  allocation: endpoints.upload.allocation,
  assets: endpoints.assets.importCsv,
  kpis: endpoints.masters.kpiDefinitionsImportCsv,
  ratings: endpoints.monthlySubmissions.importCsv,
  holidays: endpoints.holidayCalendar.importCsv,
  holidayAssignments: endpoints.holidayCalendar.importAssignmentsCsv,
};
const MAX_BYTES = 5 * 1024 * 1024;
const MAX_ROWS = 5000;
const XLSX_TYPE = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

function download(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

async function readRows(definition: ImportDefinition, file: File): Promise<ImportPreview> {
  const XLSX = await import("xlsx");
  const workbook = XLSX.read(await file.arrayBuffer(), { type: "array", cellDates: true, raw: true, sheetRows: MAX_ROWS + 2 });
  const sheet = workbook.Sheets[workbook.SheetNames[0]];
  if (!sheet) throw new Error("The file has no worksheet.");
  if (XLSX.utils.decode_range(sheet["!fullref"] || sheet["!ref"] || "A1").e.r > MAX_ROWS) throw new Error("Import at most 5,000 rows at a time. Split this file before continuing.");
  if (Object.values(sheet).some((cell) => cell && typeof cell === "object" && "f" in cell)) throw new Error("Replace spreadsheet formulas with plain values before importing.");
  const matrix = XLSX.utils.sheet_to_json<unknown[]>(sheet, { header: 1, defval: "", raw: true });
  return validateImport(definition, (matrix[0] ?? []).map(String), matrix.slice(1));
}

async function buildFile(definition: ImportDefinition, preview: ImportPreview): Promise<File> {
  if (definition.format !== "xlsx") return new File([importCsv(definition, preview.rows)], `webtrak-${definition.id}.csv`, { type: "text/csv" });
  const XLSX = await import("xlsx");
  const matrix: unknown[][] = [
    definition.columns.map((column) => column.key),
    ...preview.rows.map((row) => definition.columns.map((column) => {
      const value = row[column.key] ?? "";
      if (value && column.type === "number") return Number(value);
      if (value && column.type === "date") return new Date(`${value}T12:00:00`);
      return value;
    })),
  ];
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, XLSX.utils.aoa_to_sheet(matrix, { cellDates: true }), "Import");
  return new File([XLSX.write(workbook, { type: "array", bookType: "xlsx", cellDates: true })], `webtrak-${definition.id}.xlsx`, { type: XLSX_TYPE });
}

/** One import from file to result. Mount it with a `key` per import type, so changing the type starts over. */
export function useBulkImport(definition: ImportDefinition, allowed: boolean) {
  const queryClient = useQueryClient();
  // The checked file, until it is imported.
  const [preview, setPreview] = useState<ImportPreview | null>(null);
  const [fileName, setFileName] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [reading, setReading] = useState(false);
  const [acknowledged, setAcknowledged] = useState(false);
  // What the server answered to the last import.
  const [result, setResult] = useState<Record<string, unknown> | null>(null);
  const [resultMessage, setResultMessage] = useState("");
  // Only the newest file counts when two are read at once.
  const readRevision = useRef(0);

  const read = async (file: File) => {
    const revision = ++readRevision.current;
    setError(""); setPreview(null); setResult(null); setResultMessage(""); setAcknowledged(false); setFileName(file.name);
    if (!/\.(csv|xlsx)$/i.test(file.name)) { setError("Choose a CSV or XLSX file."); return; }
    if (file.size === 0 || file.size > MAX_BYTES) { setError("Choose a non-empty file up to 5 MB."); return; }
    setReading(true);
    try {
      const checked = await readRows(definition, file);
      if (revision === readRevision.current) setPreview(checked);
    } catch (cause) {
      if (revision === readRevision.current) setError(cause instanceof Error ? cause.message : "We couldn't read this file. Try a fresh template.");
    } finally {
      if (revision === readRevision.current) setReading(false);
    }
  };

  const canImport = allowed && !!preview && !preview.issues.length && !!preview.rows.length && acknowledged && !busy;

  const upload = async () => {
    if (!canImport || !preview) return;
    setBusy(true); setError("");
    try {
      const response = await hrmsService.uploadFile(TARGETS[definition.id], await buildFile(definition, preview));
      setResult(apiRecord<Record<string, unknown>>(response) ?? {});
      setResultMessage(response.message || "Import completed. Review the server result below.");
      setPreview(null); setAcknowledged(false);
      await queryClient.invalidateQueries();
    } catch (cause) {
      setError(toUserFriendlyApiErrorMessage(cause, "The import failed. Review the file and try again."));
    } finally {
      setBusy(false);
    }
  };

  return {
    preview, fileName, error, busy, reading, acknowledged, setAcknowledged, result, resultMessage, canImport, read, upload,
    downloadTemplate: () => download(new Blob(["\uFEFF" + importCsv(definition, [])], { type: "text/csv;charset=utf-8" }), `webtrak-${definition.id}-template.csv`),
    downloadIssues: () => {
      const rows = (preview?.issues ?? []).map((issue) => [issue.row, issue.field, issue.message].map((value) => csvCell(value)).join(","));
      download(new Blob([["row,field,message", ...rows].join("\r\n")], { type: "text/csv" }), "webtrak-import-errors.csv");
    },
  };
}

export type BulkImport = ReturnType<typeof useBulkImport>;
