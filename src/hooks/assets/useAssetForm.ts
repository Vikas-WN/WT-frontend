"use client";

import { useState } from "react";

import { ApiError } from "@/api/error";
import { ASSET_FORM_COPY as COPY, type AssetFreeStatus } from "@/constants/assets";
import { notifySuccess } from "@/lib/notify";
import { hrmsService } from "@/services/hrms.service";
import type { AssetItem } from "@/types/asset";
import { toUserFriendlyApiErrorMessage } from "@/utils/userFriendlyApiError";

/** Adding an asset, or changing one. The tag can't change, and "Assigned" is only set by assigning. */
export function useAssetForm(asset: AssetItem | null, onSaved: (created: AssetItem | null) => void) {
  // What is typed in the dialog, kept until it closes.
  const [values, setValues] = useState({
    assetTag: asset?.asset_tag ?? "",
    category: asset?.category ?? "",
    brand: asset?.brand ?? "",
    model: asset?.model ?? "",
    serialNumber: asset?.serial_number ?? "",
    notes: asset?.notes ?? "",
    status: (asset?.status ?? "AVAILABLE") as string,
  });
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const set = (field: keyof typeof values) => (value: string) => setValues((current) => ({ ...current, [field]: value }));

  const submit = async () => {
    if (!values.assetTag.trim() || !values.category.trim()) {
      setError(COPY.required);
      return;
    }
    setError(null);
    setSaving(true);
    const details = {
      category: values.category.trim(),
      brand: values.brand.trim() || null,
      model: values.model.trim() || null,
      serial_number: values.serialNumber.trim() || null,
      notes: values.notes.trim() || null,
    };
    try {
      if (asset) {
        await hrmsService.updateAsset(asset.id, { ...details, ...(asset.status === "ASSIGNED" ? {} : { status: values.status as AssetFreeStatus }) });
        notifySuccess(COPY.updated);
        onSaved(null);
      } else {
        const created = await hrmsService.createAsset({ asset_tag: values.assetTag.trim(), ...details });
        notifySuccess(COPY.added);
        onSaved(created.data ?? null);
      }
    } catch (cause) {
      const fallback = asset ? COPY.updateFailed : COPY.addFailed;
      setError(toUserFriendlyApiErrorMessage(cause, cause instanceof ApiError ? cause.message : fallback));
    } finally {
      setSaving(false);
    }
  };

  return { values, set, error, saving, submit };
}
