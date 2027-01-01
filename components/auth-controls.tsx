"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronDown, LogOut, UserRound } from "lucide-react";
import { authClient } from "@/lib/auth/client";

export function AuthControls() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  if (isPending) return <span className="auth-control-name">Loading account…</span>;
  if (!session?.user) return <Link href="/auth/sign-in" className="auth-control-link">Player sign in</Link>;

  async function signOut() {
    await authClient.signOut();
    router.replace("/");
    router.refresh();
  }

  return (
    <div className="auth-controls">
      <Link href="/profile" className="auth-control-link"><UserRound size={13} /> <span className="auth-control-name">{session.user.name || "My profile"}</span></Link>
      <button type="button" className="auth-control-button" onClick={signOut} aria-label="Sign out"><LogOut size={15} /></button>
      <ChevronDown size={13} color="#718092" />
    </div>
  );
}