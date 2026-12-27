/**
 * Branded Pulse reports: one report definition, downloaded as a PDF (Webknot logo and name on every page, a
 * "Confidential" footer with page numbers) or as an Excel workbook (a branded title block on each sheet).
 * SheetJS community edition can't embed images, so the logo is on the PDF; the workbook carries the company name.
 */
import { jsPDF } from "jspdf";
import * as XLSX from "xlsx";

import { BRAND_COMPANY, loadBrandLogo } from "@/utils/brandLogo";
import { neutraliseCell, safeReportFileName } from "@/utils/pulse/pulseExportText";

export { neutraliseCell, safeReportFileName };

export interface ReportSection {
  title: string;
  /** Key figures shown above the table, e.g. [["Average result", "3.42"]]. */
  summary?: [string, string][];
  columns: { label: string; /** relative width, default 1 */ width?: number; align?: "left" | "right" }[];
  rows: string[][];
  /** Shown when there are no rows. */
  empty?: string;
}

export interface PulseReport {
  title: string;
  subtitle?: string;
  /** File name without extension. */
  fileName: string;
  sections: ReportSection[];
}

const BRAND: [number, number, number] = [59, 91, 219];
const INK: [number, number, number] = [15, 23, 42];
const MUTED: [number, number, number] = [100, 116, 139];
const RULE: [number, number, number] = [226, 232, 240];
const HEAD_BG: [number, number, number] = [238, 242, 255];
const ZEBRA: [number, number, number] = [248, 250, 252];

export async function exportReportPdf(report: PulseReport): Promise<void> {
  const logo = await loadBrandLogo();
  const doc = new jsPDF({ unit: "pt", format: "a4", orientation: "landscape" });
  const W = doc.internal.pageSize.getWidth();
  const H = doc.internal.pageSize.getHeight();
  const M = 36;
  const contentW = W - M * 2;
  const generated = new Date().toLocaleString();
  let y = 0;

  const chrome = () => {
    const h = 30;
    if (logo) doc.addImage(logo.data, "PNG", M, M - 8, h * logo.ratio, h);
    const x = M + (logo ? h * logo.ratio + 10 : 0);
    doc.setFont("helvetica", "bold").setFontSize(13).setTextColor(...INK).text(BRAND_COMPANY, x, M + 5);
    doc.setFont("helvetica", "normal").setFontSize(8.5).setTextColor(...MUTED).text("WebTrak · Pulse", x, M + 17);
    doc.setFont("helvetica", "bold").setFontSize(11).setTextColor(...INK).text(report.title, W - M, M + 5, { align: "right" });
    if (report.subtitle) doc.setFont("helvetica", "normal").setFontSize(8.5).setTextColor(...MUTED).text(report.subtitle, W - M, M + 17, { align: "right" });
    doc.setDrawColor(...BRAND).setLineWidth(1.2).line(M, M + 28, W - M, M + 28);
    y = M + 50;
  };
  const ensure = (height: number, onNewPage?: () => void) => {
    if (y + height > H - M - 18) {
      doc.addPage();
      chrome();
      onNewPage?.();
    }
  };

  chrome();
  for (const section of report.sections) {
    ensure(70);
    doc.setFont("helvetica", "bold").setFontSize(12).setTextColor(...INK).text(section.title, M, y);
    y += 16;
    if (section.summary?.length) {
      const boxW = Math.min(160, contentW / section.summary.length - 8);
      section.summary.forEach(([label, value], i) => {
        const x = M + i * (boxW + 8);
        doc.setFillColor(...HEAD_BG).roundedRect(x, y, boxW, 38, 4, 4, "F");
        doc.setFont("helvetica", "normal").setFontSize(7.5).setTextColor(...MUTED).text(label.toUpperCase(), x + 8, y + 13);
        doc.setFont("helvetica", "bold").setFontSize(13).setTextColor(...INK).text(value, x + 8, y + 30);
      });
      y += 50;
    }
    const total = section.columns.reduce((n, c) => n + (c.width ?? 1), 0);
    const widths = section.columns.map((c) => (contentW * (c.width ?? 1)) / total);
    const xs = widths.map((_, i) => M + widths.slice(0, i).reduce((a, b) => a + b, 0));
    const head = () => {
      doc.setFillColor(...HEAD_BG).rect(M, y - 11, contentW, 18, "F");
      doc.setFont("helvetica", "bold").setFontSize(8).setTextColor(30, 58, 138);
      section.columns.forEach((c, i) => {
        const right = c.align === "right";
        doc.text(c.label, right ? xs[i] + widths[i] - 5 : xs[i] + 5, y + 1, right ? { align: "right" } : undefined);
      });
      y += 16;
    };
    ensure(40);
    head();
    if (section.rows.length === 0) {
      doc.setFont("helvetica", "italic").setFontSize(9).setTextColor(...MUTED).text(section.empty ?? "Nothing to show.", M + 5, y + 4);
      y += 22;
    }
    section.rows.forEach((row, r) => {
      doc.setFont("helvetica", "normal").setFontSize(8.5);
      const cells = row.map((cell, i) => doc.splitTextToSize(cell ?? "", widths[i] - 10) as string[]);
      const h = Math.max(...cells.map((c) => c.length)) * 11 + 6;
      ensure(h, head);
      if (r % 2 === 1) doc.setFillColor(...ZEBRA).rect(M, y - 9, contentW, h, "F");
      doc.setTextColor(...INK);
      cells.forEach((lines, i) => {
        const right = section.columns[i]?.align === "right";
        lines.forEach((line, l) => doc.text(line, right ? xs[i] + widths[i] - 5 : xs[i] + 5, y + l * 11, right ? { align: "right" } : undefined));
      });
      y += h;
      doc.setDrawColor(...RULE).setLineWidth(0.5).line(M, y - 9, W - M, y - 9);
    });
    y += 18;
  }

  const pages = doc.getNumberOfPages();
  for (let p = 1; p <= pages; p += 1) {
    doc.setPage(p);
    doc.setFont("helvetica", "normal").setFontSize(7.5).setTextColor(...MUTED);
    doc.text(`Confidential — ${BRAND_COMPANY} · Generated ${generated}`, M, H - M + 8);
    doc.text(`Page ${p} of ${pages}`, W - M, H - M + 8, { align: "right" });
  }
  doc.save(`${safeReportFileName(report.fileName)}.pdf`);
}

export function exportReportXlsx(report: PulseReport): void {
  const wb = XLSX.utils.book_new();
  const used = new Set<string>();
  for (const section of report.sections) {
    const aoa: (string | number)[][] = [
      [BRAND_COMPANY],
      [`${report.title} — ${section.title}`],
      [report.subtitle ? `${report.subtitle} · Generated ${new Date().toLocaleString()}` : `Generated ${new Date().toLocaleString()}`],
      ["Confidential"],
      [],
    ];
    if (section.summary?.length) {
      for (const [label, value] of section.summary) aoa.push([label, value]);
      aoa.push([]);
    }
    aoa.push(section.columns.map((c) => c.label));
    for (const row of section.rows) {
      aoa.push(
        row.map((cell, i) => {
          const numeric = section.columns[i]?.align === "right" && cell.trim() !== "" && !Number.isNaN(Number(cell));
          return numeric ? Number(cell) : neutraliseCell(cell);
        })
      );
    }
    const ws = XLSX.utils.aoa_to_sheet(aoa);
    ws["!cols"] = section.columns.map((c, i) => ({
      wch: Math.min(60, Math.max(c.label.length, ...section.rows.slice(0, 200).map((r) => (r[i] ?? "").length)) + 2),
    }));
    let name = section.title.replace(/[\\/?*[\]:]/g, " ").slice(0, 31) || "Sheet";
    for (let n = 2; used.has(name); n += 1) name = `${section.title.slice(0, 28)} ${n}`;
    used.add(name);
    XLSX.utils.book_append_sheet(wb, ws, name);
  }
  XLSX.writeFile(wb, `${safeReportFileName(report.fileName)}.xlsx`);
}
