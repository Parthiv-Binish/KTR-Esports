"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ArrowUpRight, Gamepad2, Heart, Menu, X } from "lucide-react";
import { AuthControls } from "@/components/auth-controls";

const navigation = [
  { label: "Home", href: "/" },
  { label: "Tournaments", href: "/tournaments" },
  { label: "Matches", href: "/matches" },
  { label: "Leaderboards", href: "/leaderboards" },
  { label: "Custom rooms", href: "/bookings" },
  { label: "Players", href: "/players" },
  { label: "Teams", href: "/teams" },
  { label: "Announcements", href: "/announcements" },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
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
          <Link href="/tournaments" className="header-cta">Enter the arena <ArrowUpRight size={14} /></Link>
        </div>
        <button className="mobile-nav-toggle" aria-label={mobileOpen ? "Close menu" : "Open menu"} onClick={() => setMobileOpen(!mobileOpen)}>{mobileOpen ? <X size={21} /> : <Menu size={21} />}</button>
      </header>
      {mobileOpen && <div className="mobile-nav-panel">
        {navigation.map(({ label, href }) => <Link key={href} href={href} onClick={() => setMobileOpen(false)} className={pathname === href ? "mobile-nav-link active" : "mobile-nav-link"}>{label}<ArrowUpRight size={14} /></Link>)}
        <Link href="/notifications" onClick={() => setMobileOpen(false)} className="mobile-nav-link">Notifications <ArrowUpRight size={14} /></Link>
        <Link href="/profile" onClick={() => setMobileOpen(false)} className="mobile-nav-link">My player profile <ArrowUpRight size={14} /></Link>
        <Link href="/admin" onClick={() => setMobileOpen(false)} className="mobile-nav-link">Admin control centre <ArrowUpRight size={14} /></Link>
      </div>}
      <main className={"site-main " + (isAuth ? "auth-main" : "") + (isAdmin ? "admin-main" : "")}>{children}</main>
      <footer className="site-footer">
        <Link href="/" className="footer-brand"><span className="footer-mark"><Gamepad2 size={16} /></span>KTR<span>.</span></Link>
        <p>Made with <Heart size={11} fill="currentColor" /> for the Free Fire community.</p>
        <div className="footer-links"><Link href="/profile">Player profile</Link><Link href="/notifications">Notifications</Link><Link href="/admin">Admin</Link><span>© 2027 KTR Esports</span></div>
      </footer>
    </div>
  );
}