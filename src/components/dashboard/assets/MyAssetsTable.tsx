"use client";

import { TableBody, TableCell, TableHead, TableHeader, TableRow, WtTable } from "@/components/dashboard/ui/wtTable";
import { WtStatusBadge } from "@/components/dashboard/ui/WtStatusBadge";
import { MY_ASSETS_COPY as COPY } from "@/constants/assets";
import { useCompactViewport } from "@/hooks/useCompactViewport";
import type { AssetItem } from "@/types/asset";
import { assetModel, statusLabel, statusTone } from "@/utils/assetStatus";

const name = (asset: AssetItem) => assetModel(asset) || asset.category || COPY.unnamed;

function Status({ asset }: { asset: AssetItem }) {
  return <WtStatusBadge tone={statusTone(asset.status)}>{asset.status === "ASSIGNED" ? COPY.withYou : statusLabel(asset.status)}</WtStatusBadge>;
}

export function MyAssetsTable({ assets }: { assets: AssetItem[] }) {
  const compact = useCompactViewport();
  if (compact) {
    return (
      <ul aria-label={COPY.list} className="wt-flush divide-y divide-wt-border">
        {assets.map((asset, index) => (
          <li key={asset.id ?? index} className="px-4 py-3 text-sm">
            <div className="flex items-baseline justify-between gap-3"><span className="min-w-0 break-words font-medium text-wt-text">{name(asset)}</span><Status asset={asset} /></div>
            <p className="mt-0.5 break-all text-xs text-wt-text-muted">{[asset.asset_tag, asset.serial_number].filter(Boolean).join(" · ")}</p>
            {asset.notes ? <p className="mt-1 text-xs text-wt-text-muted">{asset.notes}</p> : null}
          </li>
        ))}
      </ul>
    );
  }
  return (
    <div className="wt-flush w-full overflow-x-auto">
      <WtTable aria-label={COPY.list}>
        <TableHeader>
          <TableRow>
            <TableHead>{COPY.columns.item}</TableHead>
            <TableHead>{COPY.columns.tag}</TableHead>
            <TableHead>{COPY.columns.serial}</TableHead>
            <TableHead>{COPY.columns.status}</TableHead>
            <TableHead>{COPY.columns.notes}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {assets.map((asset, index) => (
            <TableRow key={asset.id ?? index}>
              <TableCell>
                <span className="font-medium text-wt-text">{name(asset)}</span>
                {assetModel(asset) && asset.category ? <span className="block text-xs text-wt-text-muted">{asset.category}</span> : null}
              </TableCell>
              <TableCell className="whitespace-nowrap tabular-nums">{asset.asset_tag ?? "—"}</TableCell>
              <TableCell className="break-all">{asset.serial_number || <span className="text-wt-text-muted">{COPY.noSerial}</span>}</TableCell>
              <TableCell><Status asset={asset} /></TableCell>
              <TableCell className="max-w-[20rem] whitespace-normal text-wt-text-muted">{asset.notes || "—"}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </WtTable>
    </div>
  );
}
