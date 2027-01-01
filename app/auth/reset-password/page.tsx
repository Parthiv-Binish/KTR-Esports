"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Gamepad2, LoaderCircle, ShieldCheck } from "lucide-react";
import { authClient } from "@/lib/auth/client";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [token, setToken] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  useEffect(() => {
    setToken(new URLSearchParams(window.location.search).get("token") ?? "");
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (!token) { setError("This reset link is missing its token. Request a new link."); return; }
    if (password !== confirm) { setError("Your passwords don't match."); return; }
    setPending(true);
    try {
      const result = await authClient.resetPassword({ newPassword: password, token });
      if (result.error) setError(result.error.message ?? "This reset link may have expired. Request a new one.");
      else router.replace("/auth/sign-in?passwordReset=1");
    } catch {
      setError("We couldn't reset your password. Request a fresh link and try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="auth-page">
      <section className="auth-card">
        <Link href="/" className="auth-brand"><span><Gamepad2 size={21} /></span><strong>KTR<span>.</span></strong></Link>
        <div className="auth-kicker">SECURE PASSWORD UPDATE / 04</div>
        <h1>Create a new password.</h1>
        <p className="auth-subtitle">Choose a strong password with at least 8 characters.</p>
        <form onSubmit={submit} className="auth-form">
          <label htmlFor="password">New password</label>
          <input id="password" type="password" autoComplete="new-password" required minLength={8} maxLength={128} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 8 characters" />
          <label htmlFor="confirm">Confirm password</label>
          <input id="confirm" type="password" autoComplete="new-password" required minLength={8} maxLength={128} value={confirm} onChange={(e) => setConfirm(e.target.value)} placeholder="Enter it again" />
          {error && <p className="auth-error" role="alert">{error}</p>}
          <button className="auth-submit" disabled={pending || !token}>{pending ? <LoaderCircle size={16} className="spin" /> : <>Update password <ArrowRight size={16} /></>}</button>
        </form>
        {!token && <p className="auth-error">No reset token found. <Link href="/auth/forgot-password">Request a new link</Link>.</p>}
        <div className="auth-security"><ShieldCheck size={15} /><span>Your password is securely managed by Neon Auth.</span></div>
      </section>
      <aside className="auth-aside"><div className="auth-aside-grid" /><div className="auth-aside-mark">KTR<span>.</span></div><div className="auth-aside-copy"><span>PLAYER ACCESS / PROTECTED</span><h2>Keep your<br />account safe.</h2><p>Use a unique password and never share your sign-in details.</p></div><div className="auth-aside-foot">KANTHARI GAMING · ESPORTS PLATFORM</div></aside>
    </div>
  );
}
