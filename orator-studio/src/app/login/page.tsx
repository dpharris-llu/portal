"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { browserSupabase } from "@/lib/supabase/client";
import { BrandHero } from "@/components/BrandHero";

export default function LoginPage() {
  const supabase = browserSupabase();
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [message, setMessage] = useState("");
  const [asking, setAsking] = useState(false);
  // An invitation links here with the invited address filled in.
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const e = q.get("email");
    if (e) setEmail(e);
    // From About's "Ask for an invitation".
    if (q.get("ask")) setAsking(true);
  }, []);

  if (!supabase) {
    return (
      <main className="narrow">
        <BrandHero />
        <p>Supabase is not configured, so OratorStudio is running in local mode with no login. Decks are saved in this browser.</p>
        <Link href="/">Go to your decks</Link>
      </main>
    );
  }

  async function send(e: React.FormEvent) {
    e.preventDefault();
    setState("sending");
    const { error } = await supabase!.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: `${window.location.origin}/auth/callback`, shouldCreateUser: false },
    });
    if (error) {
      setState("error");
      // Sign-ups are off: an address nobody invited can't get a link.
      const uninvited = /signups? not allowed|not allowed for otp|user not found/i.test(error.message);
      setMessage(uninvited ? "This email hasn't been invited to OratorStudio yet. Check the address, or request a login link below." : error.message);
      if (uninvited) setAsking(true);
    } else {
      setState("sent");
    }
  }

  return (
    <main className="narrow">
      <BrandHero />
      <h1>Sign in</h1>
      {state === "sent" ? (
        <p role="status">Check {email} for a sign-in link.</p>
      ) : (
        <form onSubmit={send} className="stack">
          <label>
            Email
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
          </label>
          <button className="primary" disabled={state === "sending"}>
            {state === "sending" ? "Sending…" : "Email me a sign-in link"}
          </button>
          {state === "error" && <p role="alert" className="error">{message}</p>}
        </form>
      )}
      {asking ? (
        <RequestInvitation email={email} />
      ) : (
        <p className="small">
          Want to preview the alpha version? <button type="button" className="link-button" onClick={() => setAsking(true)}>Request a login link</button>
        </p>
      )}
      <p className="small"><Link href="/about">What is OratorStudio?</Link></p>
    </main>
  );
}

/**
 * Request a login link (0024): name, email and a line about why. The request
 * waits on People for an administrator, who invites or declines it.
 */
function RequestInvitation({ email: initial }: { email: string }) {
  // Sent from the About page's "Request a login link".
  const [source] = useState(() => (typeof window !== "undefined" && new URLSearchParams(window.location.search).get("from") === "about" ? "about" : undefined));
  const [email, setEmail] = useState(initial);
  const [first, setFirst] = useState("");
  const [last, setLast] = useState("");
  const [note, setNote] = useState("");
  const [website, setWebsite] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [message, setMessage] = useState("");
  async function send(e: React.FormEvent) {
    e.preventDefault();
    setState("sending");
    const res = await fetch("/api/access-requests", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email, firstName: first, lastName: last, note, website, ...(source ? { source } : {}) }) }).catch(() => null);
    const json = await res?.json().catch(() => ({}));
    if (res?.ok) setState("sent");
    else {
      setState("error");
      setMessage(json?.error ?? "Your request couldn't be sent. Try again in a moment.");
    }
  }
  if (state === "sent") return <p role="status" className="notice">Thank you. Your request has been sent. You&apos;ll receive a login link at {email}.</p>;
  return (
    <form onSubmit={send} className="stack card" aria-labelledby="ask-head">
      <h2 id="ask-head" style={{ margin: 0, fontSize: 18 }}>Want to preview the alpha version?</h2>
      <p className="small muted" style={{ margin: 0 }}>Full login integration is not yet available. But I can send you a login link.</p>
      <div className="row" style={{ gap: 12 }}>
        <label style={{ flex: "1 1 140px" }}>First name<input required value={first} onChange={(e) => setFirst(e.target.value)} autoComplete="given-name" maxLength={80} /></label>
        <label style={{ flex: "1 1 140px" }}>Last name<input required value={last} onChange={(e) => setLast(e.target.value)} autoComplete="family-name" maxLength={80} /></label>
      </div>
      <label>Email<input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" /></label>
      <label>What would you use it for? <span className="small muted">(optional)</span><textarea rows={3} value={note} onChange={(e) => setNote(e.target.value)} maxLength={600} placeholder="For example: lectures for second-year nursing students" /></label>
      {/* Left empty by people; bots fill it in. */}
      <label className="sr-only" aria-hidden="true">Website<input tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} /></label>
      <button className="primary" disabled={state === "sending"}>{state === "sending" ? "Sending…" : "Request a login link"}</button>
      {state === "error" && <p role="alert" className="error">{message}</p>}
    </form>
  );
}
