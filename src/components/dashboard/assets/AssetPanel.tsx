"use client";

import { WithFace } from "@/components/dashboard/ui/person/WithFace";
import { personKey } from "@/utils/person";
import { AssetHistory } from "@/components/dashboard/assets/AssetHistory";
import { DetailList } from "@/components/dashboard/ui/DetailList";
import { SidePanel } from "@/components/dashboard/ui/SidePanel";
import { WtStatusBadge } from "@/components/dashboard/ui/WtStatusBadge";
import { Button } from "@/components/ui/button";
import { ASSET_COPY, ASSET_DETAIL_COPY as COPY, ASSET_STATUS_HINT } from "@/constants/assets";
import type { AssetTask } from "@/hooks/assets/useAssetActions";
import type { AssetItem } from "@/types/asset";
import { assetModel, isAssetStatus, statusLabel, statusTone } from "@/utils/assetStatus";

function Holder({ asset }: { asset: AssetItem }) {
  if (!asset.holder) return asset.status === "ASSIGNED" ? COPY.holderUnknown : ASSET_COPY.nobody;
  return (
    <WithFace name={asset.holder.name} who={personKey({ email: asset.holder.email })}>
      {asset.holder.name}
      <span className="block font-normal text-wt-text-muted">{[asset.holder.email, asset.holder.emp_id].filter(Boolean).join(" · ")}</span>
    </WithFace>
  );
}

/**
 * One asset beside the register, also what a scanned sticker opens. Without `onTask` it is read-only and has no history:
 * that is what someone sees who only scanned the sticker.
 */
export function AssetPanel({ asset, onClose, onTask }: { asset: AssetItem; onClose: () => void; onTask?: (task: AssetTask) => void }) {
  return (
    <SidePanel
      open
      width="lg"
      title={asset.asset_tag}
      description={onTask && isAssetStatus(asset.status) ? ASSET_STATUS_HINT[asset.status] : undefined}
      onClose={onClose}
      footer={
        onTask ? (
          <>
            {asset.status === "AVAILABLE" ? <Button variant="brand" onClick={() => onTask({ kind: "assign", asset })}>{ASSET_COPY.assign}</Button> : null}
            {asset.status === "ASSIGNED" ? <Button variant="brand" onClick={() => onTask({ kind: "return", asset })}>{ASSET_COPY.return}</Button> : null}
            <Button variant="outline" onClick={() => onTask({ kind: "edit", asset })}>{ASSET_COPY.edit}</Button>
            <Button variant="outline" onClick={() => onTask({ kind: "qr", asset })}>{ASSET_COPY.qr}</Button>
          </>
        ) : undefined
      }
    >
      <DetailList
        items={[
          { label: ASSET_COPY.columns.status, value: <WtStatusBadge tone={statusTone(asset.status)}>{statusLabel(asset.status)}</WtStatusBadge> },
          { label: ASSET_COPY.columns.category, value: asset.category },
          { label: COPY.brandModel, value: assetModel(asset) },
          { label: COPY.serial, value: asset.serial_number?.trim() },
          { label: COPY.holder, value: <Holder asset={asset} />, wide: true },
          ...(asset.notes?.trim() ? [{ label: COPY.notes, value: <span className="whitespace-pre-wrap font-normal">{asset.notes.trim()}</span>, wide: true }] : []),
        ]}
      />
      {onTask ? <AssetHistory assetId={asset.id} /> : null}
    </SidePanel>
  );
}
