"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowUpRight, Gamepad2, Heart, Menu, X } from "lucide-react";
import { AuthControls } from "@/components/auth-controls";
import { authClient } from "@/lib/auth/client";

const publicNavigation = [
  { label: "Home", href: "/" },
  { label: "Tournaments", href: "/tournaments" },
  { label: "Matches", href: "/matches" },
  { label: "Leaderboards", href: "/leaderboards" },
  { label: "Players", href: "/players" },
  { label: "Teams", href: "/teams" },
  { label: "Announcements", href: "/announcements" },
];

const playerNavigation = [
  { label: "Custom rooms", href: "/bookings" },
  { label: "My profile", href: "/profile" },
  { label: "Notifications", href: "/notifications" },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { data: session } = authClient.useSession();
  const [roleState, setRoleState] = useState<{ userId: string; role: string } | null>(null);
  const signedIn = Boolean(session?.user);
  const userId = session?.user?.id;

  useEffect(() => {
    let active = true;
    if (!signedIn || !userId) {
      return () => { active = false; };
    }
    fetch("/api/me", { cache: "no-store" })
      .then((response) => response.ok ? response.json() : null)
       .then((payload) => { if (active) setRoleState({ userId, role: payload?.actor?.role ?? "player" }); })
      .catch(() => { if (active) setRoleState({ userId, role: "player" }); });
    return () => { active = false; };
  }, [signedIn, userId]);

  const visibleRole = roleState && roleState.userId === userId ? roleState.role : null;
  const navigation = [
    ...publicNavigation,
    ...(signedIn ? playerNavigation : []),
    ...(visibleRole === "moderator" || visibleRole === "admin" || visibleRole === "super_admin"
      ? [{ label: "Admin", href: "/admin" }]
      : []),
  ];
  const isAdmin = pathname.startsWith("/admin");
  const isAuth = pathname.startsWith("/auth");

  return (
    <div className="site-frame">
      <header className="site-header">
        <Link href="/" className="site-brand" onClick={() => setMobileOpen(false)}>
          <span className="brand-symbol"><Gamepad2 size={20} /></span>
          <span className="brand-wordmark">KTR<span>.</span><small>ESPORTS</small></span>
        </Link>
        <nav className="desktop-nav" aria-label="Main navigation">
          {navigation.map(({ label, href }) => {
            const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
            return <Link key={href} href={href} className={active ? "site-nav-link active" : "site-nav-link"}>{label}{active && <i />}</Link>;
          })}
        </nav>
        <div className="header-actions">
          <AuthControls />
          <Link href={signedIn ? "/bookings" : "/auth/sign-in"} className="header-cta">
            {signedIn ? "Request a room" : "Join KTR"} <ArrowUpRight size={14} />
          </Link>
        </div>
        <button className="mobile-nav-toggle" aria-label={mobileOpen ? "Close menu" : "Open menu"} onClick={() => setMobileOpen(!mobileOpen)}>{mobileOpen ? <X size={21} /> : <Menu size={21} />}</button>
      </header>
      {mobileOpen && <div className="mobile-nav-panel">
        {navigation.map(({ label, href }) => <Link key={href} href={href} onClick={() => setMobileOpen(false)} className={pathname === href ? "mobile-nav-link active" : "mobile-nav-link"}>{label}<ArrowUpRight size={14} /></Link>)}
        {!signedIn && <Link href="/auth/sign-in" onClick={() => setMobileOpen(false)} className="mobile-nav-link">Player sign in <ArrowUpRight size={14} /></Link>}
      </div>}
      <main className={"site-main " + (isAuth ? "auth-main" : "") + (isAdmin ? "admin-main" : "")}>{children}</main>
      <footer className="site-footer">
        <Link href="/" className="footer-brand"><span className="footer-mark"><Gamepad2 size={16} /></span>KTR<span>.</span></Link>
        <p>Made with <Heart size={11} fill="currentColor" /> for the Free Fire community.</p>
        <div className="footer-links">
          {signedIn && <><Link href="/profile">My profile</Link><Link href="/notifications">Notifications</Link></>}
          {(visibleRole === "admin" || visibleRole === "super_admin" || visibleRole === "moderator") && <Link href="/admin">Admin</Link>}
          <span>© 2027 KTR Esports</span>
        </div>
      </footer>
    </div>
  );
}