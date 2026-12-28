"use client";

import { useState } from "react";

import { ApiError } from "@/api/error";
import { ASSET_COPY } from "@/constants/assets";
import { notifyError, notifySuccess } from "@/lib/notify";
import { hrmsService } from "@/services/hrms.service";
import type { AssetItem } from "@/types/asset";
import { toUserFriendlyApiErrorMessage } from "@/utils/userFriendlyApiError";

/** What is open on top of the register. One thing at a time. */
export type AssetTask =
  | { kind: "add" }
  | { kind: "details" | "edit" | "assign" | "return" | "qr" | "delete"; asset: AssetItem };

export function useAssetActions(refresh: () => void) {
  const [task, setTask] = useState<AssetTask | null>(null);
  // Which slow action runs, to lock its button.
  const [busy, setBusy] = useState<"delete" | "import" | null>(null);

  const close = () => setTask(null);
  const done = () => {
    setTask(null);
    refresh();
  };

  const remove = async (asset: AssetItem) => {
    setBusy("delete");
    try {
      await hrmsService.deleteAsset(asset.id);
      notifySuccess(ASSET_COPY.deleted);
      done();
    } catch (error) {
      notifyError(toUserFriendlyApiErrorMessage(error, error instanceof ApiError ? error.message : ASSET_COPY.deleteFailed));
    } finally {
      setBusy(null);
    }
  };

  const importCsv = async (file: File) => {
    setBusy("import");
    try {
      const res = await hrmsService.importAssetsCsv(file);
      notifySuccess(res.message ?? ASSET_COPY.imported);
      refresh();
    } catch (error) {
      notifyError(toUserFriendlyApiErrorMessage(error, error instanceof ApiError ? error.message : ASSET_COPY.importFailed));
    } finally {
      setBusy(null);
    }
  };

  return { task, open: setTask, close, done, remove, importCsv, busy };
}
