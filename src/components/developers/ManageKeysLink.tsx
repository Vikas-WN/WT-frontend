"use client";

import Link from "next/link";
import { KeyRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { KEY_ACCESS_COPY } from "@/constants/developerPortal/copy";
import { dashboardHref } from "@/constants/routes";
import { useCanManageKeys } from "@/hooks/developers/useCanManageKeys";

export function ManageKeysLink() {
  const canManage = useCanManageKeys();
  if (!canManage) return <p className="text-sm text-wt-text-muted">{KEY_ACCESS_COPY.others}</p>;
  return (
    <Button variant="brand" nativeButton={false} render={<Link href={dashboardHref("apps")} />}>
      <KeyRound aria-hidden />
      {KEY_ACCESS_COPY.admin}
    </Button>
  );
}
