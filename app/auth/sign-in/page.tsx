"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Gamepad2, LoaderCircle, ShieldCheck } from "lucide-react";
import { authClient } from "@/lib/auth/client";

export default function SignInPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  useEffect(() => { if (new URLSearchParams(window.location.search).get("passwordReset") === "1") setNotice("Your password has been updated. Sign in with your new password."); }, []);
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setPending(true);
    try {
      const result = await authClient.signIn.email({ email, password });
      if (result.error) setError(result.error.message ?? "Unable to sign in. Check your details and try again.");
      else {
        const target = new URL(window.location.href).searchParams.get("redirectTo") || "/profile";
        const destination = new URL(target, window.location.origin);
        const safePath = destination.origin === window.location.origin
          ? `${destination.pathname}${destination.search}${destination.hash}`
          : "/profile";
        router.replace(safePath);
      }
    } catch {
      setError("We couldn't complete sign-in. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="auth-page">
      <section className="auth-card">
        <Link href="/" className="auth-brand"><span><Gamepad2 size={21} /></span><strong>KTR<span>.</span></strong></Link>
        <div className="auth-kicker">PLAYER ACCESS / 01</div>
        <h1>Welcome back.</h1>
        <p className="auth-subtitle">Sign in to continue to your competitive home.</p>
        {notice && <p className="auth-notice" role="status">{notice}</p>}
        <form onSubmit={submit} className="auth-form">
          <label htmlFor="email">Email address</label>
          <input id="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
          <div className="auth-label-row"><label htmlFor="password">Password</label><Link href="/auth/forgot-password" className="auth-forgot-link">Forgot password?</Link></div>
          <input id="password" type="password" autoComplete="current-password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter your password" />
          {error && <p className="auth-error" role="alert">{error}</p>}
          <button className="auth-submit" disabled={pending}>{pending ? <LoaderCircle size={16} className="spin" /> : <>Sign in <ArrowRight size={16} /></>}</button>
        </form>
        <p className="auth-switch">New to KTR? <Link href="/auth/sign-up">Create an account</Link></p>
        <div className="auth-security"><ShieldCheck size={15} /><span>Your account is protected by managed authentication.</span></div>
      </section>
      <aside className="auth-aside"><div className="auth-aside-grid" /><div className="auth-aside-mark">KTR<span>.</span></div><div className="auth-aside-copy"><span>THE COMPETITIVE HOME</span><h2>Every match<br />has a story.</h2><p>Join the community. Build your record. Make every round count.</p></div><div className="auth-aside-foot">KANTHARI GAMING · ESPORTS PLATFORM</div></aside>
    </div>
  );
}