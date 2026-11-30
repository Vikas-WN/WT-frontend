export type NextBandKpi = {
  kpi_name: string;
  /** Returned by the API but intentionally not shown in the UI. */
  weightage: number;
  /** KPI parameter group (e.g. "Technical Excellence"); null/absent for KPIs defined without one. */
  parameter?: string | null;
  /** What good looks like at the next band; null/absent when HR did not write any. */
  evaluation_criteria?: string | null;
};

export type NextBandDesignationKpis = {
  designation: string;
  kpis: NextBandKpi[];
};

export type NextBandKpisData = {
  emp_id: string | null;
  name: string;
  department: string | null;
  current_band: string | null;
  current_designation: string | null;
  next_band: string | null;
  next_band_designations: NextBandDesignationKpis[];
  /** Set by the API when there is nothing to show (band/department missing, top band, no KPIs defined). */
  message: string | null;
};
