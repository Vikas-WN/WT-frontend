"use client";

import { AssetFormDialog } from "@/components/dashboard/assets/AssetFormDialog";
import { AssetPanel } from "@/components/dashboard/assets/AssetPanel";
import { AssetQrDialog } from "@/components/dashboard/assets/AssetQrDialog";
import { AssignAssetDialog } from "@/components/dashboard/assets/AssignAssetDialog";
import { ReturnAssetDialog } from "@/components/dashboard/assets/ReturnAssetDialog";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { ASSET_COPY as COPY } from "@/constants/assets";
import type { useAssetActions } from "@/hooks/assets/useAssetActions";

/** Whatever is open on top of the register: details, a form, the QR code or the question before deleting. */
export function AssetTasks({ actions, categories }: { actions: ReturnType<typeof useAssetActions>; categories: string[] }) {
  const { task, open, close, done, remove, busy } = actions;
  if (!task) return null;
  switch (task.kind) {
    case "add":
      return <AssetFormDialog asset={null} categories={categories} onClose={close} onSaved={(created) => { done(); if (created) open({ kind: "qr", asset: created }); }} />;
    case "edit":
      return <AssetFormDialog asset={task.asset} categories={categories} onClose={close} onSaved={done} />;
    case "assign":
      return <AssignAssetDialog asset={task.asset} onClose={close} onDone={done} />;
    case "return":
      return <ReturnAssetDialog asset={task.asset} onClose={close} onDone={done} />;
    case "qr":
      return <AssetQrDialog asset={task.asset} onClose={close} />;
    case "delete":
      return <ConfirmDialog open title={COPY.deleteTitle} description={COPY.deleteText(task.asset.asset_tag)} confirmLabel={COPY.delete} tone="danger" loading={busy === "delete"} onConfirm={() => void remove(task.asset)} onCancel={close} />;
    case "details":
      return <AssetPanel asset={task.asset} onClose={close} onTask={open} />;
  }
}
