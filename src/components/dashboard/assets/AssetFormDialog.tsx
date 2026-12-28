"use client";

import { WtFormDialog } from "@/components/allocation/WtFormDialog";
import { InputField, SelectField, TextAreaField } from "@/components/dashboard/ui/forms";
import { ASSET_COPY, ASSET_FORM_COPY as COPY, ASSET_FREE_STATUS_OPTIONS } from "@/constants/assets";
import { useAssetForm } from "@/hooks/assets/useAssetForm";
import type { AssetItem } from "@/types/asset";

const CATEGORY_LIST_ID = "asset-category-suggestions";

export function AssetFormDialog({ asset, categories, onClose, onSaved }: {
  /** The asset to change, or null for a new one. */
  asset: AssetItem | null;
  categories: string[];
  onClose: () => void;
  onSaved: (created: AssetItem | null) => void;
}) {
  const { values, set, error, saving, submit } = useAssetForm(asset, onSaved);
  return (
    <WtFormDialog
      open
      title={asset ? COPY.editTitle(asset.asset_tag) : COPY.addTitle}
      submitLabel={asset ? COPY.save : ASSET_COPY.add}
      loading={saving}
      onClose={() => { if (!saving) onClose(); }}
      onSubmit={() => void submit()}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <InputField label={COPY.tag} value={values.assetTag} onChange={set("assetTag")} required disabled={Boolean(asset)} placeholder={COPY.tagExample} />
        <InputField label={COPY.category} value={values.category} onChange={set("category")} required placeholder={COPY.categoryExample} list={CATEGORY_LIST_ID} />
        <datalist id={CATEGORY_LIST_ID}>{categories.map((name) => <option key={name} value={name} />)}</datalist>
        <InputField label={COPY.brand} value={values.brand} onChange={set("brand")} />
        <InputField label={COPY.model} value={values.model} onChange={set("model")} />
        <InputField label={COPY.serial} value={values.serialNumber} onChange={set("serialNumber")} />
        {asset && asset.status !== "ASSIGNED" ? <SelectField label={COPY.status} value={values.status} onChange={set("status")} options={ASSET_FREE_STATUS_OPTIONS} /> : null}
        <TextAreaField label={COPY.notes} value={values.notes} onChange={set("notes")} rows={3} className="sm:col-span-2" />
      </div>
      {error ? <p className="mt-3 text-sm text-wt-danger" role="alert">{error}</p> : null}
    </WtFormDialog>
  );
}
