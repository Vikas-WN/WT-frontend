import type { filledBadgeClass } from "@/components/dashboard/ui/badgeTones";
import type { AssetItem, AssetStatus } from "@/types/asset";

type BadgeTone = Parameters<typeof filledBadgeClass>[0];

const ASSET_STATUS_LABELS: Record<AssetStatus, string> = {
  AVAILABLE: "Available",
  ASSIGNED: "Assigned",
  IN_REPAIR: "In repair",
  RETIRED: "Retired",
  LOST: "Lost",
};

const ASSET_STATUS_TONE: Record<AssetStatus, BadgeTone> = {
  AVAILABLE: "success",
  ASSIGNED: "info",
  IN_REPAIR: "warning",
  RETIRED: "neutral",
  LOST: "danger",
};

export function isAssetStatus(value: string): value is AssetStatus {
  return Object.prototype.hasOwnProperty.call(ASSET_STATUS_LABELS, value);
}

export function statusLabel(status: string): string {
  return isAssetStatus(status) ? ASSET_STATUS_LABELS[status] : status;
}

export function statusTone(status: string): BadgeTone {
  return isAssetStatus(status) ? ASSET_STATUS_TONE[status] : "neutral";
}

/** "Dell Latitude 5440", or an empty text when neither was recorded. */
export function assetModel(asset: Pick<AssetItem, "brand" | "model">): string {
  return [asset.brand, asset.model].filter(Boolean).join(" ");
}
