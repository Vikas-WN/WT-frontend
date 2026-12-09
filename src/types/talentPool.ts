/** POST /allocation/talent-pool/repair-double-allocation — people whose talent pool share overlapped their projects by
 *  more than a full day, and how many were fixed (none on a dry run). */
export interface TalentPoolRepairResult {
  dry_run: boolean;
  affected: number;
  fixed: number;
  people: { id: number; name: string; email: string; emp_id: string | null }[];
}
