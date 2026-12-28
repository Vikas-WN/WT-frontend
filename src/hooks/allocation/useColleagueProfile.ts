"use client";

import { useQuery } from "@tanstack/react-query";

import { hrmsService } from "@/services/hrms.service";

export interface ColleagueProfile {
  empId: string;
  employeeName: string;
  employeeEmail: string;
  role: string | null;
  department: string | null;
  phoneNumber: string | null;
}

function parseColleagueProfile(data: unknown): ColleagueProfile | null {
  const payload = (data as { data?: unknown })?.data ?? data;
  if (!payload || typeof payload !== "object") return null;
  const row = payload as Record<string, unknown>;
  const empId = String(row.emp_id ?? row.empId ?? "").trim();
  const employeeEmail = String(row.employee_email ?? row.employeeEmail ?? "").trim();
  const employeeName = String(row.employee_name ?? row.employeeName ?? employeeEmail).trim();
  if (!empId || !employeeEmail) return null;
  return {
    empId,
    employeeName,
    employeeEmail,
    role: String(row.role ?? "").trim() || null,
    department: String(row.department ?? "").trim() || null,
    phoneNumber: String(row.phone_number ?? row.phoneNumber ?? "").trim() || null,
  };
}

/** The short profile of someone who shares a project with me; the backend refuses anyone else. */
export function useColleagueProfile(empId: string) {
  const id = empId.trim();
  return useQuery({
    queryKey: ["colleague-profile", id],
    enabled: Boolean(id),
    staleTime: 0,
    refetchOnMount: "always",
    refetchOnWindowFocus: true,
    queryFn: async () => {
      const parsed = parseColleagueProfile(await hrmsService.getColleagueProfile(id));
      if (!parsed) throw new Error("Could not load colleague profile.");
      return parsed;
    },
  });
}
