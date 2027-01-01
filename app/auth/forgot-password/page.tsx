"use client";

import Link from "next/link";
import { useState } from "react";
import type { FormEvent } from "react";
import { ArrowLeft, ArrowRight, Gamepad2, LoaderCircle, MailCheck } from "lucide-react";
import { authClient } from "@/lib/auth/client";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setPending(true);
    try {
      const result = await authClient.requestPasswordReset({
        email: email.trim(),
        redirectTo: `${window.location.origin}/auth/reset-password`,
      });
      if (result.error) setError(result.error.message ?? "We couldn't send the reset email. Please try again.");
      else setSent(true);
    } catch {
      setError("We couldn't send the reset email. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="auth-page">
      <section className="auth-card">
        <Link href="/" className="auth-brand"><span><Gamepad2 size={21} /></span><strong>KTR<span>.</span></strong></Link>
        <div className="auth-kicker">ACCOUNT RECOVERY / 03</div>
        {sent ? <>
          <span className="auth-success-icon"><MailCheck size={24} /></span>
          <h1>Check your inbox.</h1>
          <p className="auth-subtitle">If an account exists for <strong>{email}</strong>, a password reset link has been sent. Check spam too.</p>
          <Link href="/auth/sign-in" className="auth-submit auth-submit-link">Back to sign in <ArrowRight size={16} /></Link>
        </> : <>
          <h1>Reset your password.</h1>
          <p className="auth-subtitle">Enter the email linked to your KTR account. We&apos;ll send a secure reset link.</p>
          <form onSubmit={submit} className="auth-form">
            <label htmlFor="email">Email address</label>
            <input id="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
            {error && <p className="auth-error" role="alert">{error}</p>}
            <button className="auth-submit" disabled={pending}>{pending ? <LoaderCircle size={16} className="spin" /> : <>Send reset link <ArrowRight size={16} /></>}</button>
          </form>
          <p className="auth-switch"><Link href="/auth/sign-in"><ArrowLeft size={13} /> Back to sign in</Link></p>
        </>}
      </section>
      <aside className="auth-aside"><div className="auth-aside-grid" /><div className="auth-aside-mark">KTR<span>.</span></div><div className="auth-aside-copy"><span>YOUR ACCOUNT. YOUR GAME.</span><h2>Back in the<br />arena soon.</h2><p>Secure account recovery for your KTR Esports profile.</p></div><div className="auth-aside-foot">KANTHARI GAMING · ESPORTS PLATFORM</div></aside>
    </div>
  );
}
