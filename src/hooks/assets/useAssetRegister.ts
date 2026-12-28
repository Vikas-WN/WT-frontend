"use client";

import { useCallback, useState } from "react";

import { useLoad } from "@/components/dashboard/pulse/admin/useLoad";
import { ASSET_COPY, ASSET_LIST_SIZE, ASSET_SUMMARY } from "@/constants/assets";
import { useSearchTerm } from "@/hooks/useSearchTerm";
import { hrmsService } from "@/services/hrms.service";
import type { AssetStatus } from "@/types/asset";

/** The register's list, its figures and its filters. */
export function useAssetRegister(canManage: boolean) {
  // The filters belong to this visit only; the server does the filtering.
  const [searchInput, setSearchInput] = useState("");
  const [category, setCategory] = useState("");
  const [status, setStatus] = useState<AssetStatus | "">("");
  // Counts up after a change, so all three requests run again.
  const [tick, setTick] = useState(0);
  const refresh = useCallback(() => setTick((t) => t + 1), []);
  const search = useSearchTerm(searchInput);

  const list = useLoad(
    (signal) =>
      canManage
        ? hrmsService.listAssets({ size: ASSET_LIST_SIZE, category: category || undefined, status: status || undefined, search: search || undefined }, signal)
        : Promise.resolve(null),
    [canManage, category, status, search, tick],
  );
  const categoriesLoad = useLoad(() => (canManage ? hrmsService.listAssetCategories() : Promise.resolve(null)), [canManage, tick]);
  const statsLoad = useLoad(() => (canManage ? hrmsService.getAssetStats() : Promise.resolve(null)), [canManage, tick]);

  const page = list.data?.data ?? null;
  const stats = statsLoad.data?.data ?? null;
  const categories = categoriesLoad.data?.data ?? [];

  return {
    searchInput,
    setSearchInput,
    category,
    setCategory,
    categories,
    categoryOptions: [{ value: "", label: ASSET_COPY.allCategories }, ...categories.map((name) => ({ value: name, label: name }))],
    filtered: Boolean(search || category || status),
    clearFilters: () => {
      setSearchInput("");
      setCategory("");
      setStatus("");
    },
    summary: ASSET_SUMMARY.map(({ value, label, tone, count }) => {
      const amount = stats ? count(stats) : null;
      return {
        id: value || "all",
        label,
        value: amount ?? "—",
        tone: amount ? tone : ("default" as const),
        selected: status === value,
        onSelect: () => setStatus(status === value ? "" : value),
      };
    }),
    summaryLoading: !stats && statsLoad.status === "loading",
    assets: page?.data ?? [],
    total: page?.total_element ?? 0,
    loaded: Boolean(page),
    failed: list.status === "error",
    refresh,
  };
}
