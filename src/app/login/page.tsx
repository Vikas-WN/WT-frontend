"use client";

import { GoogleIcon } from "@/components/auth/GoogleIcon";
import { LoginShell } from "@/components/auth/LoginShell";
import { SessionLogoutDialog } from "@/components/auth/SessionLogoutDialog";
import { WtLoaderCentered } from "@/components/dashboard/ui/WtLoader";
import { Button } from "@/components/ui/button";
import { LOGIN_COPY as COPY } from "@/constants/login";
import { useLogin } from "@/hooks/auth/useLogin";

export default function LoginPage() {
  const login = useLogin();

  if (login.checking) {
    return (
      <LoginShell>
        <WtLoaderCentered label={COPY.checking} />
      </LoginShell>
    );
  }

  return (
    <LoginShell>
      <SessionLogoutDialog
        open={login.sessionLogoutReason != null}
        reason={login.sessionLogoutReason ?? "server"}
        onConfirm={login.dismissSessionLogoutDialog}
      />
      <h1 className="text-3xl font-semibold tracking-[-0.02em] text-balance">{COPY.title}</h1>
      <p className="mt-2 text-base text-wt-text-muted text-pretty">{COPY.description}</p>
      {login.error ? (
        <p role="alert" className="mt-5 rounded-lg border border-wt-danger-line bg-wt-danger-soft px-3 py-2.5 text-sm text-wt-danger">{login.error}</p>
      ) : null}
      <Button id="google-signin-btn" type="button" variant="brand" onClick={login.signIn} disabled={login.googleLoading} className="mt-8 h-12 w-full gap-3 rounded-xl text-base">
        {login.googleLoading ? <span className="wt-loader wt-loader--sm" aria-hidden /> : <span className="grid size-7 place-items-center rounded-full bg-white"><GoogleIcon size={18} /></span>}
        {login.googleLoading ? COPY.redirecting : COPY.google}
      </Button>
      <p className="mt-6 border-t border-wt-border pt-6 text-sm text-wt-text-muted">
        {COPY.helpBefore} <span className="font-medium text-wt-text">{COPY.domain}</span> {COPY.helpAfter}
      </p>
    </LoginShell>
  );
}
