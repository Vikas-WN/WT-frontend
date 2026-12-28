"use client";

import { WtFormDialog } from "@/components/allocation/WtFormDialog";
import { InputField, SelectField, TextAreaField } from "@/components/dashboard/ui/forms";
import { ASSET_COPY, ASSET_DETAIL_COPY, ASSET_HANDOVER_COPY as COPY, ASSET_RETURN_STATUS_OPTIONS } from "@/constants/assets";
import { useReturnAsset } from "@/hooks/assets/useAssetHandover";
import type { AssetItem } from "@/types/asset";

export function ReturnAssetDialog({ asset, onClose, onDone }: { asset: AssetItem; onClose: () => void; onDone: () => void }) {
  const form = useReturnAsset(asset, onDone);
  return (
    <WtFormDialog
      open
      maxWidthClass="max-w-lg"
      title={ASSET_COPY.returnTag(asset.asset_tag)}
      description={asset.holder ? COPY.currentlyWith(asset.holder.name) : ASSET_DETAIL_COPY.holderUnknown}
      submitLabel={ASSET_COPY.return}
      submittingLabel={COPY.returning}
      loading={form.saving}
      onClose={() => { if (!form.saving) onClose(); }}
      onSubmit={() => void form.submit()}
    >
      <div className="space-y-4">
        <InputField label={COPY.conditionBack} value={form.condition} onChange={form.setCondition} placeholder={COPY.conditionBackExample} />
        <SelectField label={COPY.nextStatus} value={form.nextStatus} onChange={form.setNextStatus} options={ASSET_RETURN_STATUS_OPTIONS} />
        <TextAreaField label={COPY.notes} value={form.notes} onChange={form.setNotes} rows={2} />
      </div>
    </WtFormDialog>
  );
}
