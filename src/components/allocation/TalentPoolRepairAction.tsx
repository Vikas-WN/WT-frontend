"use client";

import { useState } from "react";
import { ScanSearch } from "lucide-react";

import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { useTalentPoolRepair } from "@/hooks/allocation/useTalentPoolRepair";
import { notifySuccess } from "@/lib/notify";
import { TALENT_POOL_REPAIR_COPY as COPY } from "@/constants/talentPoolRepair";
import type { TalentPoolRepairResult } from "@/types/talentPool";


/** HR: find people the old talent-pool rule left at 100% + 100%, and fix them after a look at who they are. */
export function TalentPoolRepairAction({ onFixed }: { onFixed: () => void }) {
  const repair = useTalentPoolRepair();
  // The dry-run result shown in the dialog. Kept while the dialog closes, so its content doesn't change mid-animation.
  const [preview, setPreview] = useState<TalentPoolRepairResult | null>(null);
  // Whether the confirm dialog is open.
  const [open, setOpen] = useState(false);

  const check = () =>
    repair.mutate(true, {
      onSuccess: (result) => {
        if (result.affected === 0) return notifySuccess(COPY.none);
        setPreview(result);
        setOpen(true);
      },
    });
  const fix = () =>
    repair.mutate(false, {
      onSuccess: (result) => {
        setOpen(false);
        notifySuccess(COPY.fixed(result.fixed));
        onFixed();
      },
    });

  return (
    <>
      <Button type="button" variant="outline" className="h-11" onClick={check} disabled={repair.isPending}>
        <ScanSearch className="size-4" aria-hidden /> {repair.isPending && !open ? COPY.checking : COPY.check}
      </Button>
      <ConfirmDialog
        open={open}
        title={COPY.title(preview?.affected ?? 0)}
        description={COPY.body}
        confirmLabel={COPY.confirm}
        loading={repair.isPending}
        onConfirm={fix}
        onCancel={() => setOpen(false)}
      >
        <ul className="mt-4 max-h-56 space-y-1.5 overflow-y-auto rounded-xl border border-wt-border bg-wt-surface-2/60 p-3 text-sm">
          {(preview?.people ?? []).map((p) => (
            <li key={p.id} className="flex flex-wrap justify-between gap-x-3">
              <span className="font-medium text-wt-text [overflow-wrap:anywhere]">{p.name}</span>
              <span className="text-xs text-wt-text-muted">{p.emp_id ?? p.email}</span>
            </li>
          ))}
        </ul>
      </ConfirmDialog>
    </>
  );
}
