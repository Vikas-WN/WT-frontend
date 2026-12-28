"use client";

import { useCallback, useRef } from "react";

import { ApiError } from "@/api/error";
import { useAuth } from "@/context/AuthContext";

const isInsufficientRole = (error: unknown) => error instanceof ApiError && error.status === 403 && /insufficient role/i.test(error.message ?? "");

/**
 * Runs an HR call. A role given during the session is only known after a refresh, so on "Insufficient role"
 * the session is refreshed and the call is tried once more.
 */
export function useHrAction() {
  const { refresh } = useAuth();
  const retrying = useRef(false);

  return useCallback(
    async <T,>(call: () => Promise<T>): Promise<T> => {
      try {
        return await call();
      } catch (error) {
        if (!isInsufficientRole(error) || retrying.current) throw error;
        retrying.current = true;
        try {
          if (await refresh()) return await call();
        } finally {
          retrying.current = false;
        }
        throw error;
      }
    },
    [refresh]
  );
}
