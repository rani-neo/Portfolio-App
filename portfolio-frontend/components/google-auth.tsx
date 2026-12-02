"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { getProviders, signIn } from "next-auth/react";
import { Button } from "@/components/ui/button";

const messages = {
  GoogleAccountExists: "This email already has an account. Sign in using the original method.",
  GoogleVerification: "Google could not verify this account. Try another Google account or sign in with email.",
  GoogleUnavailable: "Google sign-in is temporarily unavailable. Try again or sign in with email.",
  OAuthCallback: "Google sign-in did not finish. Try again from this page.",
  OAuthSignin: "Could not start Google sign-in. Try again.",
  AccessDenied: "Sign-in was denied. Check that you granted access to your Google account.",
} as const;

function AuthError() {
  const code = useSearchParams().get("error");
  if (!code) return null;
  const message = Object.prototype.hasOwnProperty.call(messages, code)
    ? messages[code as keyof typeof messages]
    : "Sign-in could not finish. Please try again.";
  return <p role="alert" className="text-sm text-destructive">{message}</p>;
}

export default function GoogleAuth({ label, showError = false }: { label: string; showError?: boolean }) {
  const [enabled, setEnabled] = useState(false);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    void getProviders().then(providers => setEnabled(Boolean(providers?.google))).catch(() => setFailed(true));
  }, []);

  async function continueWithGoogle() {
    setFailed(false);
    setLoading(true);
    try {
      await signIn("google", { callbackUrl: "/dashboard" });
    } catch {
      setFailed(true);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      {showError && <Suspense fallback={null}><AuthError /></Suspense>}
      {failed && <p role="alert" className="text-sm text-destructive">Could not start Google sign-in. Please try again.</p>}
      {enabled && (
        <div className="space-y-3">
          <Button type="button" variant="outline" className="w-full" disabled={loading} onClick={continueWithGoogle}>
            {loading ? "Redirecting to Google?" : label}
          </Button>
          <div className="flex items-center gap-3">
            <div className="h-px flex-1 bg-border" />
            <span className="text-xs text-muted-foreground">or</span>
            <div className="h-px flex-1 bg-border" />
          </div>
        </div>
      )}
    </>
  );
}
