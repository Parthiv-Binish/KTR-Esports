"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity, ArrowUpRight, Bell, CalendarDays, ChevronDown, Command,
  Gamepad2, LayoutDashboard, Menu, Shield, Swords, Trophy, Users, X,
} from "lucide-react";
import { useState } from "react";
import { AuthControls } from "@/components/auth-controls";

const navigation = [
  { label: "Overview", href: "/", icon: LayoutDashboard, section: "Workspace" },
  { label: "Tournaments", href: "/tournaments", icon: Trophy, section: "Compete" },
  { label: "Matches", href: "/matches", icon: Swords, section: "Compete" },
  { label: "Leaderboards", href: "/leaderboards", icon: Activity, section: "Compete" },
  { label: "Custom bookings", href: "/bookings", icon: CalendarDays, section: "Community" },
  { label: "Players & teams", href: "/players", icon: Users, section: "Community" },
  { label: "My profile", href: "/profile", icon: Users, section: "Community" },
  { label: "Control center", href: "/admin", icon: Shield, section: "Manage" },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const sections = ["Workspace", "Compete", "Community", "Manage"];

  const sidebar = (
    <aside className="sidebar">
      <Link href="/" className="brand" onClick={() => setMobileOpen(false)}>
        <span className="brand-mark"><Gamepad2 size={21} strokeWidth={2.1} /></span>
        <span className="brand-copy"><strong>KTR<span>.</span></strong><small>ESPORTS PLATFORM</small></span>
      </Link>
      <div className="workspace-switch">
        <span className="workspace-avatar">KG</span>
        <span className="workspace-copy"><strong>Kanthari Gaming</strong><small>Community workspace</small></span>
        <ChevronDown size={15} className="muted-icon" />
      </div>
      <nav className="nav-groups" aria-label="Main navigation">
        {sections.map((section) => (
          <div className="nav-group" key={section}>
            <p className="nav-label">{section}</p>
            {navigation.filter((item) => item.section === section).map(({ label, href, icon: Icon }) => {
              const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
              return (
                <Link key={href} href={href} onClick={() => setMobileOpen(false)} className={`nav-link ${active ? "active" : ""}`} aria-current={active ? "page" : undefined}>
                  <Icon size={17} strokeWidth={1.8} /><span>{label}</span>
                  {label === "Control center" && <span className="nav-lock">ADMIN</span>}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>
      <div className="sidebar-bottom">
        <div className="season-card">
          <div className="season-icon"><Trophy size={16} /></div>
          <div><strong>Make your mark.</strong><p>Your next match starts here.</p></div>
          <ArrowUpRight size={15} />
        </div>
        <div className="sidebar-profile">
          <div className="profile-avatar">KG</div>
          <div className="profile-copy"><strong>Guest view</strong><small>Preview workspace</small></div>
          <span className="online-dot" />
        </div>
      </div>
    </aside>
  );

  return (
    <div className="app-frame">
      <div className="desktop-sidebar">{sidebar}</div>
      {mobileOpen && <div className="mobile-scrim" onClick={() => setMobileOpen(false)} />}
      <div className={`mobile-sidebar ${mobileOpen ? "open" : ""}`}>
        <button className="mobile-close" aria-label="Close navigation" onClick={() => setMobileOpen(false)}><X size={19} /></button>
        {sidebar}
      </div>
      <div className="main-column">
        <header className="topbar">
          <div className="topbar-left">
            <button className="mobile-menu" aria-label="Open navigation" onClick={() => setMobileOpen(true)}><Menu size={20} /></button>
            <div className="breadcrumb"><span>Kanthari Gaming</span><span className="crumb-slash">/</span><strong>{navigation.find((item) => item.href === pathname || (item.href !== "/" && pathname.startsWith(item.href)))?.label ?? "Overview"}</strong></div>
          </div>
          <div className="topbar-actions">
            <span className="system-status"><i /> Platform workspace</span>
            <button className="icon-button" aria-label="Notifications"><Bell size={18} /><i /></button>
            <div className="topbar-divider" />
            <AuthControls />
          </div>
        </header>
        <main className="page-content">{children}</main>
        <footer className="app-footer"><span>© 2027 KTR Esports</span><span>Built for the competitive community <Command size={12} /></span></footer>
      </div>
    </div>
  );
}