"use client";

import { useEffect, useState } from "react";

import { ApiError } from "@/api/error";
import { ASSET_HANDOVER_COPY as COPY, type AssetFreeStatus } from "@/constants/assets";
import { useSearchTerm } from "@/hooks/useSearchTerm";
import { notifyError, notifySuccess } from "@/lib/notify";
import { hrmsService } from "@/services/hrms.service";
import type { AssetItem, AssetRosterEmployee } from "@/types/asset";
import { toUserFriendlyApiErrorMessage } from "@/utils/userFriendlyApiError";

const message = (error: unknown, fallback: string) =>
  toUserFriendlyApiErrorMessage(error, error instanceof ApiError ? error.message : fallback);

/** Giving an asset to someone: find the person, note its condition, save. */
export function useAssignAsset(asset: AssetItem, onDone: () => void) {
  // What is typed in the dialog, kept until it closes.
  const [search, setSearch] = useState("");
  const [results, setResults] = useState<AssetRosterEmployee[]>([]);
  const [person, setPerson] = useState<AssetRosterEmployee | null>(null);
  const [condition, setCondition] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const term = useSearchTerm(search);

  // Look people up as the name is typed. A newer search, or closing the dialog, cancels the one before it.
  useEffect(() => {
    const controller = new AbortController();
    void (async () => {
      try {
        const res = await hrmsService.searchAssetRoster(term, controller.signal);
        if (!controller.signal.aborted) setResults(res.data ?? []);
      } catch {
        if (!controller.signal.aborted) setResults([]);
      }
    })();
    return () => controller.abort();
  }, [term]);

  const submit = async () => {
    if (!person) {
      setError(COPY.pickSomeone);
      return;
    }
    setError(null);
    setSaving(true);
    try {
      await hrmsService.assignAsset(asset.id, { emp_id: person.emp_id, condition: condition.trim() || null, notes: notes.trim() || null });
      notifySuccess(COPY.assigned(person.name));
      onDone();
    } catch (cause) {
      setError(message(cause, COPY.assignFailed));
    } finally {
      setSaving(false);
    }
  };

  return { search, setSearch, results, person, setPerson, condition, setCondition, notes, setNotes, error, saving, submit };
}

/** Taking an asset back: its condition and where it goes next. */
export function useReturnAsset(asset: AssetItem, onDone: () => void) {
  // What is typed in the dialog, kept until it closes.
  const [condition, setCondition] = useState("");
  const [notes, setNotes] = useState("");
  const [nextStatus, setNextStatus] = useState<string>("AVAILABLE");
  const [saving, setSaving] = useState(false);

  const submit = async () => {
    setSaving(true);
    try {
      await hrmsService.returnAsset(asset.id, {
        condition: condition.trim() || null,
        notes: notes.trim() || null,
        next_status: nextStatus as AssetFreeStatus,
      });
      notifySuccess(COPY.returned);
      onDone();
    } catch (cause) {
      notifyError(message(cause, COPY.returnFailed));
    } finally {
      setSaving(false);
    }
  };

  return { condition, setCondition, notes, setNotes, nextStatus, setNextStatus, saving, submit };
}
