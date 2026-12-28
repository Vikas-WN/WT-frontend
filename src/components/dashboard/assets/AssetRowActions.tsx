"use client";

import { FileText, MoreHorizontal, Pencil, QrCode, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Menu, MenuContent, MenuItem, MenuSeparator, MenuTrigger } from "@/components/ui/menu";
import { ASSET_COPY as COPY } from "@/constants/assets";
import type { AssetTask } from "@/hooks/assets/useAssetActions";
import type { AssetItem } from "@/types/asset";

/** The one likely action for this asset, and a menu with the rest. */
export function AssetRowActions({ asset, onTask }: { asset: AssetItem; onTask: (task: AssetTask) => void }) {
  const tag = asset.asset_tag;
  return (
    <div className="flex items-center justify-end gap-1" onClick={(event) => event.stopPropagation()}>
      {asset.status === "AVAILABLE" ? (
        <Button variant="ghost" size="sm" aria-label={COPY.assignTag(tag)} onClick={() => onTask({ kind: "assign", asset })}>{COPY.assign}</Button>
      ) : asset.status === "ASSIGNED" ? (
        <Button variant="ghost" size="sm" aria-label={COPY.returnTag(tag)} onClick={() => onTask({ kind: "return", asset })}>{COPY.return}</Button>
      ) : null}
      <Menu>
        <MenuTrigger render={<Button variant="ghost" size="icon-sm" aria-label={COPY.more(tag)} />}><MoreHorizontal aria-hidden /></MenuTrigger>
        <MenuContent>
          <MenuItem onClick={() => onTask({ kind: "details", asset })}><FileText aria-hidden />{COPY.open}</MenuItem>
          <MenuItem onClick={() => onTask({ kind: "qr", asset })}><QrCode aria-hidden />{COPY.qr}</MenuItem>
          <MenuItem onClick={() => onTask({ kind: "edit", asset })}><Pencil aria-hidden />{COPY.edit}</MenuItem>
          {asset.status === "ASSIGNED" ? null : (
            <>
              <MenuSeparator />
              <MenuItem danger onClick={() => onTask({ kind: "delete", asset })}><Trash2 aria-hidden />{COPY.delete}</MenuItem>
            </>
          )}
        </MenuContent>
      </Menu>
    </div>
  );
}
