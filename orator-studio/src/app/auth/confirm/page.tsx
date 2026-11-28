"use client";
/**
 * A sign-in link an administrator sent (from the People page). Signing in
 * waits for a click, so an email scanner that opens the link first doesn't
 * use it up.
 */
import { useEffect, useState } from "react";
import Link from "next/link";
import type { EmailOtpType } from "@supabase/supabase-js";
import { browserSupabase } from "@/lib/supabase/client";
import { BrandHero } from "@/components/BrandHero";

export default function ConfirmPage() {
  const [params, setParams] = useState<{ token: string; type: EmailOtpType } | null>(null);
  const [state, setState] = useState<"loading" | "idle" | "working" | "error">("loading");
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const token = q.get("token_hash");
    if (token) setParams({ token, type: (q.get("type") as EmailOtpType) || "email" });
    setState(token ? "idle" : "error");
  }, []);

  async function signIn() {
    const supabase = browserSupabase();
    if (!supabase || !params) return;
    setState("working");
    const { error } = await supabase.auth.verifyOtp({ token_hash: params.token, type: params.type });
    if (error) setState("error");
    else window.location.assign("/");
  }

  return (
    <main className="narrow">
      <BrandHero />
      <h1>Sign in</h1>
      {state === "error" ? (
        <div className="stack">
          <p role="alert">This sign-in link has expired or was already used. Each link works once.</p>
          <p>
            <Link href="/login">Sign in with your email</Link>, or ask the person who invited you for a new link.
          </p>
        </div>
      ) : (
        <div className="stack">
          <p>Welcome to OratorStudio.</p>
          <button className="primary" disabled={!params || state !== "idle"} onClick={signIn}>
            {state === "working" ? "Signing in…" : "Sign in to OratorStudio"}
          </button>
        </div>
      )}
    </main>
  );
}
