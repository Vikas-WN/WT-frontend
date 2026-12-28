"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

import { ApiError } from "@/api/error";
import type { AssetQrScanCloseReason } from "@/components/dashboard/assets/AssetQrScanDialog";
import { ASSET_COPY } from "@/constants/assets";
import { DASHBOARD_ROUTES } from "@/constants/routes";
import { notifyError } from "@/lib/notify";
import { hrmsService } from "@/services/hrms.service";
import type { AssetItem } from "@/types/asset";
import { toUserFriendlyApiErrorMessage } from "@/utils/userFriendlyApiError";

const lookupError = (error: unknown) =>
  toUserFriendlyApiErrorMessage(error, error instanceof ApiError ? error.message : ASSET_COPY.notFound);

const tagInUrl = () => (typeof window === "undefined" ? "" : new URLSearchParams(window.location.search).get("tag")?.trim() ?? "");

/**
 * Finding an asset by its sticker: with the camera, or by opening the sticker's link (?tag=…). Anyone may look an asset up
 * that way. Without a tag, a person who can't manage assets is sent home.
 */
export function useAssetScan({ signedIn, canManage, onFound }: { signedIn: boolean; canManage: boolean; onFound: (asset: AssetItem) => void }) {
  const router = useRouter();
  const [scanning, setScanning] = useState(false);
  const denied = useRef(false);
  const urlTagUsed = useRef(false);
  const pending = useRef<AssetItem | null>(null);
  const session = useRef(0);
  const onFoundRef = useRef(onFound);
  // Keep the latest callback readable from the lookup; a ref must not be written while rendering.
  useEffect(() => {
    onFoundRef.current = onFound;
  });

  // Send people without access home, unless they came from a sticker.
  useEffect(() => {
    if (!signedIn || canManage || urlTagUsed.current || tagInUrl() || denied.current) return;
    denied.current = true;
    notifyError(ASSET_COPY.noAccessNotice);
    router.replace(DASHBOARD_ROUTES.home);
  }, [signedIn, canManage, router]);

  // The tag from a sticker's link is used once and then taken out of the address.
  useEffect(() => {
    if (urlTagUsed.current) return;
    const tag = tagInUrl();
    if (!tag) return;
    urlTagUsed.current = true;
    const url = new URL(window.location.href);
    url.searchParams.delete("tag");
    window.history.replaceState(null, "", `${url.pathname}${url.search}${url.hash}`);
    void (async () => {
      try {
        const res = await hrmsService.getAssetByTag(tag);
        if (res.data) onFoundRef.current(res.data);
        else notifyError(ASSET_COPY.notFound);
      } catch (error) {
        notifyError(lookupError(error));
      }
    })();
  }, []);

  const start = () => {
    pending.current = null;
    session.current += 1;
    setScanning(true);
  };

  /** Returns a message to keep scanning, or null when the asset was found. */
  const lookUp = useCallback(async (tag: string): Promise<string | null> => {
    const mine = session.current;
    try {
      const res = await hrmsService.getAssetByTag(tag);
      if (mine !== session.current) return null;
      if (!res.data) return ASSET_COPY.notFound;
      pending.current = res.data;
      return null;
    } catch (error) {
      return mine === session.current ? lookupError(error) : null;
    }
  }, []);

  const finish = (reason: AssetQrScanCloseReason) => {
    session.current += 1;
    const found = pending.current;
    pending.current = null;
    setScanning(false);
    if (reason === "commit" && found) onFoundRef.current(found);
  };

  return { scanning, start, lookUp, finish };
}
