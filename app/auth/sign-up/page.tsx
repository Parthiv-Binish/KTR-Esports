"use client";

import Link from "next/link";
import { useState } from "react";
import type { FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Gamepad2, LoaderCircle, ShieldCheck } from "lucide-react";
import { authClient } from "@/lib/auth/client";

export default function SignUpPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setPending(true);
    try {
      const result = await authClient.signUp.email({ name: name.trim(), email, password });
      if (result.error) setError(result.error.message ?? "Unable to create your account. Please review your details.");
      else router.replace("/profile");
    } catch {
      setError("We couldn't create your account. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card">
        <Link href="/" className="auth-brand"><span><Gamepad2 size={21} /></span><strong>KTR<span>.</span></strong></Link>
        <div className="auth-kicker">PLAYER REGISTRATION / 02</div>
        <h1>Claim your place.</h1>
        <p className="auth-subtitle">Create your player account. Your competitive profile comes next.</p>
        <form onSubmit={submit} className="auth-form">
          <label htmlFor="name">Player name</label>
          <input id="name" autoComplete="name" required minLength={2} maxLength={60} value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" />
          <label htmlFor="email">Email address</label>
          <input id="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
          <div className="auth-label-row"><label htmlFor="password">Password</label><span>MIN. 8 CHARACTERS</span></div>
          <input id="password" type="password" autoComplete="new-password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Create a password" />
          {error && <p className="auth-error" role="alert">{error}</p>}
          <button className="auth-submit" disabled={pending}>{pending ? <LoaderCircle size={16} className="spin" /> : <>Create player account <ArrowRight size={16} /></>}</button>
        </form>
        <p className="auth-switch">Already registered? <Link href="/auth/sign-in">Sign in</Link></p>
        <div className="auth-security"><ShieldCheck size={15} /><span>Every new account starts with player-level access.</span></div>
      </section>
      <aside className="auth-aside"><div className="auth-aside-grid" /><div className="auth-aside-mark">KTR<span>.</span></div><div className="auth-aside-copy"><span>YOUR GAME. YOUR LEGACY.</span><h2>Start your<br />next chapter.</h2><p>One account for tournaments, teams, match history and custom rooms.</p></div><div className="auth-aside-foot">KANTHARI GAMING · ESPORTS PLATFORM</div></aside>
    </main>
  );
}