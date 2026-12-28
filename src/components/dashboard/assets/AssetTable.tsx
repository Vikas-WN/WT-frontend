"use client";

import { WithFace } from "@/components/dashboard/ui/person/WithFace";
import { personKey } from "@/utils/person";
import { AssetRowActions } from "@/components/dashboard/assets/AssetRowActions";
import { TableBody, TableCell, TableHead, TableHeader, TableRow, WtTable } from "@/components/dashboard/ui/wtTable";
import { WtStatusBadge } from "@/components/dashboard/ui/WtStatusBadge";
import { ASSET_COPY as COPY } from "@/constants/assets";
import type { AssetTask } from "@/hooks/assets/useAssetActions";
import { useCompactViewport } from "@/hooks/useCompactViewport";
import type { AssetItem } from "@/types/asset";
import { assetModel, statusLabel, statusTone } from "@/utils/assetStatus";

const TAG_CLASS = "max-w-full truncate text-left font-medium text-wt-text hover:text-wt-brand hover:underline";

interface AssetTableProps {
  assets: AssetItem[];
  onTask: (task: AssetTask) => void;
}

function AssetRows({ assets, onTask }: AssetTableProps) {
  return (
    <ul className="wt-flush divide-y divide-wt-border">
      {assets.map((asset) => (
        <li key={asset.id} className="flex items-center gap-2 py-2.5 pl-4 pr-2 text-sm">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <button type="button" className={TAG_CLASS} onClick={() => onTask({ kind: "details", asset })}>{asset.asset_tag}</button>
              <WtStatusBadge tone={statusTone(asset.status)}>{statusLabel(asset.status)}</WtStatusBadge>
            </div>
            <p className="mt-0.5 truncate text-xs text-wt-text-muted">{[assetModel(asset) || asset.category, asset.holder?.name].filter(Boolean).join(" · ")}</p>
          </div>
          <AssetRowActions asset={asset} onTask={onTask} />
        </li>
      ))}
    </ul>
  );
}

/** The register: one line per asset. The tag opens its details and history. */
export function AssetTable({ assets, onTask }: AssetTableProps) {
  const compact = useCompactViewport();
  if (compact) return <AssetRows assets={assets} onTask={onTask} />;
  return (
    <div className="wt-flush w-full overflow-x-auto">
      <WtTable>
        <TableHeader>
          <TableRow>
            <TableHead>{COPY.columns.tag}</TableHead>
            <TableHead>{COPY.columns.item}</TableHead>
            <TableHead>{COPY.columns.category}</TableHead>
            <TableHead>{COPY.columns.status}</TableHead>
            <TableHead>{COPY.columns.holder}</TableHead>
            <TableHead className="w-36"><span className="sr-only">{COPY.columns.actions}</span></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {assets.map((asset) => (
            <TableRow key={asset.id} className="cursor-pointer" onClick={() => onTask({ kind: "details", asset })}>
              <TableCell className="whitespace-nowrap"><button type="button" className={TAG_CLASS}>{asset.asset_tag}</button></TableCell>
              <TableCell className="max-w-[18rem] truncate" title={assetModel(asset)}>{assetModel(asset) || "—"}</TableCell>
              <TableCell className="text-wt-text-muted">{asset.category}</TableCell>
              <TableCell><WtStatusBadge tone={statusTone(asset.status)}>{statusLabel(asset.status)}</WtStatusBadge></TableCell>
              <TableCell className={asset.holder ? undefined : "text-wt-text-muted"}>{asset.holder ? <WithFace name={asset.holder.name} who={personKey({ email: asset.holder.email })} size="xs"><span className="block truncate">{asset.holder.name}</span></WithFace> : COPY.nobody}</TableCell>
              <TableCell className="py-1"><AssetRowActions asset={asset} onTask={onTask} /></TableCell>
            </TableRow>
          ))}
        </TableBody>
      </WtTable>
    </div>
  );
}
