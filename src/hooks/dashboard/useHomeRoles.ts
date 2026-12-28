"use client";

import { useMemo } from "react";

import { useAuth } from "@/context/AuthContext";
import { normalizeRoles } from "@/utils/roles";

const APPROVER_ROLES = ["ROLE_MANAGER", "ROLE_DM", "ROLE_HR", "ROLE_ADMIN"];
const EVERYONE_ROLES = ["ROLE_HR", "ROLE_ADMIN"];

/** Which cards make sense for this person. The API decides what they may read. */
export function useHomeRoles() {
  const { user } = useAuth();
  return useMemo(() => {
    const roles: readonly string[] = normalizeRoles(user?.roles ?? []);
    return {
      isApprover: roles.some((role) => APPROVER_ROLES.includes(role)),
      seesEveryone: roles.some((role) => EVERYONE_ROLES.includes(role)),
      isAdmin: roles.includes("ROLE_ADMIN"),
    };
  }, [user?.roles]);
}
