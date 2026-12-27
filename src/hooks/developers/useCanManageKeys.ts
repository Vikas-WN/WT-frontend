"use client";

import { useAuth } from "@/context/AuthContext";

const KEY_ADMIN_ROLE = "ROLE_ADMIN";

/** Whether to link to Apps & keys. The page and the backend check the role themselves. */
export function useCanManageKeys(): boolean {
  const { user } = useAuth();
  return user?.roles.includes(KEY_ADMIN_ROLE) ?? false;
}
