"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

import { sessionLogoutReasonFromErrorCode, type SessionLogoutReason } from "@/constants/sessionPolicy";
import { useAuth } from "@/context/AuthContext";
import { describeOAuthError, fetchMe, getGoogleSignInUrl } from "@/lib/auth";

/** Same-origin app path only — blocks open-redirect / protocol-relative values. */
function safeInternalPath(value: string | null | undefined): string | null {
  if (!value) return null;
  if (!value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) {
    return null;
  }
  return /^\/(dashboard|onboarding|developers)(\/|$|\?)/.test(value) ? value : null;
}

function readPostLoginRedirectCookie(): string | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie.match(/(?:^|;\s*)postLoginRedirect=([^;]+)/);
  return match ? safeInternalPath(decodeURIComponent(match[1] ?? "")) : null;
}

/**
 * How long the "Checking session…" cover may stay up before the sign-in form is
 * shown regardless.
 *
 * The session check is bounded (the HTTP client aborts a stalled request), but
 * "bounded" is not the same as "never looks stuck": a slow or cold backend left
 * this page showing nothing but a spinner, with no way to sign in and no error
 * (BUG_ID_314). Past this point the form is rendered even while the check is
 * still running — if it later reports an authenticated session the redirect
 * effect below still fires, so nothing is lost by showing the button early.
 */
const SESSION_CHECK_COVER_MS = 2_500;

/** Everything behind the sign-in page: an existing session, where to go afterwards, and why the last one ended. */
export function useLogin() {
  const router = useRouter();
  const { status } = useAuth();
  // Read the query string directly instead of via `useSearchParams()`. That
  // hook suspends the component during prerender/hydration, so the page's
  // Suspense fallback — a bare loader — was the whole login screen until the
  // client bundle hydrated. Any hydration hiccup (a stale HTML shell after a
  // deploy, a chunk that fails to load) then left the page permanently showing
  // "Loading" with no sign-in button and no error (BUG_ID_314). Reading
  // location.search in an effect keeps the form on screen from the first paint.
  const [params, setParams] = useState<URLSearchParams | null>(null);
  const [postLoginTarget, setPostLoginTarget] = useState("/dashboard");
  const [error, setError] = useState<string | null>(null);
  const [sessionLogoutReason, setSessionLogoutReason] = useState<SessionLogoutReason | null>(null);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [sessionCheckCoverExpired, setSessionCheckCoverExpired] = useState(false);
  // Guards so a re-render never redirects or checks twice.
  const didRedirect = useRef(false);
  const didPostLoginRefresh = useRef(false);

  useEffect(() => {
    const timer = setTimeout(() => setSessionCheckCoverExpired(true), SESSION_CHECK_COVER_MS);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    setParams(new URLSearchParams(window.location.search));
  }, []);

  useEffect(() => {
    if (!params) return;
    setPostLoginTarget(
      safeInternalPath(params.get("redirect")) ?? readPostLoginRedirectCookie() ?? "/dashboard"
    );
  }, [params]);

  useEffect(() => {
    if (!params) return;
    const rawError = params.get("error");
    if (!rawError) {
      setError(null);
      setSessionLogoutReason(null);
      return;
    }
    const sessionReason = sessionLogoutReasonFromErrorCode(rawError);
    if (sessionReason) {
      setSessionLogoutReason(sessionReason);
      setError(null);
      return;
    }
    setSessionLogoutReason(null);
    setError(describeOAuthError(rawError, params.get("email")));
  }, [params]);

  useEffect(() => {
    if (status === "authenticated" && !didRedirect.current) {
      didRedirect.current = true;
      window.location.replace(postLoginTarget);
    }
  }, [status, postLoginTarget]);

  useEffect(() => {
    if (status !== "unauthenticated" || didPostLoginRefresh.current) return;
    didPostLoginRefresh.current = true;
    void (async () => {
      try {
        const fresh = await fetchMe();
        if (fresh && !didRedirect.current) {
          didRedirect.current = true;
          window.location.replace(postLoginTarget);
        }
      } catch {
        /* Backend may be down; stay on login. */
      }
    })();
  }, [status, postLoginTarget]);

  function handleGoogleSignIn() {
    setGoogleLoading(true);
    setError(null);
    window.location.href = getGoogleSignInUrl();
  }

  function dismissSessionLogoutDialog() {
    setSessionLogoutReason(null);
    router.replace("/login");
  }

  return {
    checking: status === "loading" && !sessionCheckCoverExpired,
    error,
    sessionLogoutReason,
    googleLoading,
    signIn: handleGoogleSignIn,
    dismissSessionLogoutDialog,
  };
}
