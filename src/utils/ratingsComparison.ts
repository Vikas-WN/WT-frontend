/**
 * The employee-vs-manager comparison HR reads before approving: KPIs grouped by parameter, Webknot values grouped by
 * theme (one line per theme, since both sides answer a theme once). Pure and import-free, so it is unit-testable.
 */

export interface ComparisonKpi {
  id: number;
  kpi_name: string;
  parameter: string | null;
  weightage: number;
}

export interface ComparisonValue {
  id: number;
  name: string;
  evaluation_criteria?: string | null;
}

export interface ComparisonInput {
  kpis: readonly ComparisonKpi[];
  values: readonly ComparisonValue[];
  employeeKpi: ReadonlyMap<number, { rating: number; comment: string }>;
  employeeValue: ReadonlyMap<number, { rating: number; comment: string }>;
  managerKpi: Readonly<Record<string, number>>;
  managerKpiWhy: Readonly<Record<string, string>>;
  managerValue: Readonly<Record<string, number>>;
  managerValueWhy: Readonly<Record<string, string>>;
}

export interface ComparisonRow {
  key: string;
  label: string;
  /** For a value theme: the values it covers. */
  covers: string[];
  employee: number | null;
  employeeWhy: string;
  manager: number | null;
  managerWhy: string;
  /** manager − employee, when both rated. */
  gap: number | null;
}

export interface ComparisonSection {
  key: string;
  kind: "kpi" | "value";
  title: string;
  /** Summed KPI weight of the parameter (null for values). */
  weight: number | null;
  rows: ComparisonRow[];
  employeeAverage: number | null;
  managerAverage: number | null;
  /** Rows where both rated and the levels differ. */
  differences: number;
}

const OTHER = "Other";

function average(values: (number | null)[]): number | null {
  const rated = values.filter((v): v is number => v != null);
  return rated.length ? rated.reduce((a, b) => a + b, 0) / rated.length : null;
}

function row(key: string, label: string, covers: string[], employee: number | null, employeeWhy: string, manager: number | null, managerWhy: string): ComparisonRow {
  return {
    key,
    label,
    covers,
    employee,
    employeeWhy,
    manager,
    managerWhy,
    gap: employee != null && manager != null ? manager - employee : null,
  };
}

function section(key: string, kind: "kpi" | "value", title: string, weight: number | null, rows: ComparisonRow[]): ComparisonSection {
  return {
    key,
    kind,
    title,
    weight,
    rows,
    employeeAverage: average(rows.map((r) => r.employee)),
    managerAverage: average(rows.map((r) => r.manager)),
    differences: rows.filter((r) => r.gap != null && r.gap !== 0).length,
  };
}

const positive = (n: number | undefined | null): number | null => (n != null && n >= 1 ? n : null);

export function buildComparison(input: ComparisonInput): ComparisonSection[] {
  const sections: ComparisonSection[] = [];

  const byParameter = new Map<string, ComparisonKpi[]>();
  for (const kpi of input.kpis) {
    const title = kpi.parameter?.trim() || OTHER;
    byParameter.set(title, [...(byParameter.get(title) ?? []), kpi]);
  }
  for (const [title, kpis] of byParameter) {
    sections.push(
      section(
        `kpi:${title.toLowerCase()}`,
        "kpi",
        title,
        kpis.reduce((sum, k) => sum + (Number(k.weightage) || 0), 0),
        kpis.map((k) => {
          const self = input.employeeKpi.get(k.id);
          return row(
            `kpi:${k.id}`,
            k.kpi_name,
            [],
            positive(self?.rating),
            self?.comment ?? "",
            positive(input.managerKpi[String(k.id)]),
            input.managerKpiWhy[String(k.id)] ?? ""
          );
        })
      )
    );
  }

  const byTheme = new Map<string, ComparisonValue[]>();
  for (const value of input.values) {
    const title = value.evaluation_criteria?.trim() || OTHER;
    byTheme.set(title, [...(byTheme.get(title) ?? []), value]);
  }
  if (byTheme.size > 0) {
    // A theme is answered once and saved onto each of its values, so its first rated value speaks for it.
    const answer = (values: ComparisonValue[], read: (id: number) => { rating: number | null; comment: string }) =>
      values.map((v) => read(v.id)).find((a) => a.rating != null) ?? { rating: null, comment: "" };
    sections.push(
      section(
        "values",
        "value",
        "Webknot values",
        null,
        [...byTheme].map(([title, values]) => {
          const self = answer(values, (id) => ({ rating: positive(input.employeeValue.get(id)?.rating), comment: input.employeeValue.get(id)?.comment ?? "" }));
          const mgr = answer(values, (id) => ({ rating: positive(input.managerValue[String(id)]), comment: input.managerValueWhy[String(id)] ?? "" }));
          return row(`value:${title.toLowerCase()}`, title, values.map((v) => v.name), self.rating, self.comment, mgr.rating, mgr.comment);
        })
      )
    );
  }
  return sections.filter((s) => s.rows.length > 0);
}

/** Totals across every section: how many lines differ and by how much on average (manager − employee). */
export function comparisonSummary(sections: readonly ComparisonSection[]): { rows: number; differences: number; averageGap: number | null } {
  const rows = sections.flatMap((s) => s.rows);
  const gaps = rows.map((r) => r.gap).filter((g): g is number => g != null);
  return {
    rows: rows.length,
    differences: gaps.filter((g) => g !== 0).length,
    averageGap: gaps.length ? gaps.reduce((a, b) => a + b, 0) / gaps.length : null,
  };
}

/** Only http(s) links are rendered as links (a proof is user-typed text). */
export function safeHttpUrl(text: string): string | null {
  const trimmed = text.trim();
  if (!/^https?:\/\//i.test(trimmed)) return null;
  try {
    const url = new URL(trimmed);
    return url.protocol === "http:" || url.protocol === "https:" ? url.toString() : null;
  } catch {
    return null;
  }
}
