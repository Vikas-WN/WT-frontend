"use client";

import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";

import { DASHBOARD_ROUTES } from "@/constants/routes";
import { useAuth } from "@/context/AuthContext";
import { isClientAccount } from "@/utils/clientAccount";

/** Pages outside the dashboard that are for colleagues: someone from a client goes to their space instead. */
export function StaffOnly({ children }: { children: ReactNode }) {
  const client = isClientAccount(useAuth().user?.roles);
  const router = useRouter();
  // Leaving a page is the router's work, outside React.
  useEffect(() => { if (client) router.replace(DASHBOARD_ROUTES.spaces); }, [client, router]);
  return client ? null : children;
}
