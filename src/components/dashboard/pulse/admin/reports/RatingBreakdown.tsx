import { LevelPill } from "@/components/dashboard/pulse/insights/InsightsParts";
import { SectionHeading } from "@/components/dashboard/pulse/shared/SectionHeading";
import { ScrollableTable } from "@/components/dashboard/ui/ScrollableTable";
import { TableBody, TableCell, TableHead, TableHeader, TableRow, WT_STICKY_TABLE_HEAD_CLASS, WtTable } from "@/components/dashboard/ui/wtTable";
import { cn } from "@/lib/utils";
import type { BreakdownItem } from "@/utils/pulse/employeeReport";

/** Each KPI and value with the average the employee and the manager gave it, biggest disagreements first. */
export function RatingBreakdown({ breakdown }: { breakdown: readonly BreakdownItem[] }) {
  return (
    <section aria-label="Rating by KPI and value" className="space-y-3">
      <SectionHeading title="Rating by KPI and value" description="Each item's average across every submitted month, as the employee and the manager rated it. Biggest disagreements first." />
      <ScrollableTable tabIndex={0} role="region" aria-label="Ratings per item" maxHeightClass="max-h-[min(55vh,480px)]">
        <WtTable>
          <TableHeader className={WT_STICKY_TABLE_HEAD_CLASS}>
            <TableRow className="hover:bg-transparent">
              <TableHead>Item</TableHead>
              <TableHead>Employee</TableHead>
              <TableHead>Manager</TableHead>
              <TableHead>Manager vs employee</TableHead>
              <TableHead className="text-right">Months</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {breakdown.map((item) => {
              const gap = item.self != null && item.manager != null ? item.manager - item.self : null;
              return (
                <TableRow key={item.key}>
                  <TableCell className="whitespace-normal">
                    <p className="text-wt-text">{item.label}</p>
                    <p className="text-xs text-wt-text-muted">{item.meta}</p>
                  </TableCell>
                  <TableCell>
                    <LevelPill score={item.self} short exact />
                  </TableCell>
                  <TableCell>
                    <LevelPill score={item.manager} short exact />
                  </TableCell>
                  <TableCell
                    className={cn(
                      "text-sm",
                      gap == null || Math.abs(gap) < 0.25
                        ? "text-wt-text-muted"
                        : gap > 0
                          ? "text-wt-success"
                          : "text-wt-warning"
                    )}
                  >
                    {gap == null
                      ? "—"
                      : Math.abs(gap) < 0.25
                        ? "In line"
                        : `${gap > 0 ? "Higher" : "Lower"} by ${Math.abs(gap) >= 0.75 ? "about a level" : Math.abs(gap) >= 0.5 ? "half a level" : "a little"} (${gap > 0 ? "+" : "−"}${Math.abs(gap).toFixed(2)})`}
                  </TableCell>
                  <TableCell className="text-right tabular-nums text-wt-text-muted">{item.count}</TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </WtTable>
      </ScrollableTable>
    </section>
  );
}
