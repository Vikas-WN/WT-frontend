"use client";

import { useQuery } from "@tanstack/react-query";

import { HARDCODED_DEPARTMENT_OPTIONS } from "@/constants/dashboard";
import { hrmsService } from "@/services/hrms.service";
import { toPagedRows, toRows } from "@/utils/apiRows";

type Row = Record<string, unknown>;
const NO_BANDS: Row[] = [];
const FALLBACK_DEPARTMENTS: string[] = [...HARDCODED_DEPARTMENT_OPTIONS];

const uniqueNames = (values: unknown[]) => Array.from(new Set(values.map((value) => String(value ?? "").trim()).filter(Boolean))).sort();
const payload = (response: unknown) => (response as { data?: unknown }).data ?? response;

/** Bands and departments HR can choose from while editing a record. The fixed departments stay available if the request fails. */
export function useProfileEditMasters(enabled: boolean) {
  const query = useQuery({
    queryKey: ["employee-profile-edit", "bands-departments"],
    enabled,
    queryFn: async () => {
      const [bandsRes, departmentsRes] = await Promise.all([hrmsService.getBands(), hrmsService.getDepartments()]);
      const bands = toRows(payload(bandsRes));
      const listed = uniqueNames(
        toPagedRows(payload(departmentsRes)).map((row) => row.department ?? row.department_name ?? row.departmentName ?? row.name ?? row.value)
      );
      const departments = listed.length ? listed : uniqueNames(bands.map((row) => row.stream ?? row.department));
      return { bands, departments: uniqueNames([...HARDCODED_DEPARTMENT_OPTIONS, ...departments]) };
    },
  });
  return { bands: query.data?.bands ?? NO_BANDS, departments: query.data?.departments ?? FALLBACK_DEPARTMENTS };
}
