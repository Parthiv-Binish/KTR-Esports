import Link from "next/link";
import { ArrowUpRight, CalendarDays, ChevronRight, CircleDot, Crosshair, ShieldCheck, Trophy, Users } from "lucide-react";

const modules = [
  { title: "Tournaments", description: "Discover competitions, register your squad and follow every round.", href: "/tournaments", icon: Trophy, tag: "COMPETITIVE" },
  { title: "Match center", description: "Follow fixtures, schedules, room details and published results.", href: "/matches", icon: Crosshair, tag: "LIVE OPERATIONS" },
  { title: "Custom bookings", description: "Request a free or Super Chat match. Every request is reviewed by an admin.", href: "/bookings", icon: CalendarDays, tag: "COMMUNITY MATCHES" },
  { title: "Players & teams", description: "Explore player profiles, team rosters and competitive records.", href: "/players", icon: Users, tag: "COMMUNITY" },
];

export default function HomePage() {
  return (
    <div className="dashboard-page">
      <section className="welcome-row">
        <div><div className="eyebrow"><span className="eyebrow-line" /> THE COMPETITIVE HOME OF KANTHARI GAMING</div><h1>Play with purpose.<br /><span>Compete for glory.</span></h1><p className="welcome-description">Your hub for Free Fire tournaments, custom matches and the players who make every game count.</p>
          <div className="welcome-actions"><Link href="/tournaments" className="button-primary"><Trophy size={16} /> Explore tournaments <ArrowUpRight size={15} /></Link><Link href="/bookings" className="button-secondary">Request a match <ChevronRight size={16} /></Link></div>
        </div>
        <div className="hero-art" aria-label="KTR Esports competitive arena artwork"><div className="hero-orbit orbit-one" /><div className="hero-orbit orbit-two" /><div className="hero-crosshair"><Crosshair size={74} strokeWidth={1} /></div><div className="hero-monogram">KTR<span>.</span></div><div className="hero-caption"><span>01 / COMPETE</span><strong>YOUR GAME. YOUR LEGACY.</strong></div><div className="hero-coordinate">12°58&apos; N&nbsp; 77°35&apos; E</div></div>
      </section>

      <section className="section-block">
        <div className="section-heading"><div><div className="eyebrow">PLATFORM NAVIGATION</div><h2>Choose your arena</h2><p>Everything you need, organised around the way you compete.</p></div><span className="section-index">01 — 04</span></div>
        <div className="module-grid">{modules.map(({ title, description, href, icon: Icon, tag }, index) => <Link href={href} className="module-card" key={href}><div className="module-card-top"><span className="module-icon"><Icon size={19} /></span><span className="module-number">0{index + 1}</span></div><div className="module-tag">{tag}</div><h3>{title}</h3><p>{description}</p><span className="module-link">Open module <ArrowUpRight size={15} /></span></Link>)}</div>
      </section>

      <section className="lower-grid">
        <div className="panel roadmap-panel"><div className="panel-heading"><div><span className="eyebrow">PLATFORM STATUS</span><h3>Built in clear stages</h3></div><span className="status-pill"><CircleDot size={12} /> FOUNDATION</span></div><div className="stage-list"><div className="stage-item done"><span className="stage-marker"><ShieldCheck size={14} /></span><div><strong>Product foundation</strong><small>Scope, workflows and platform structure</small></div><span className="stage-state">DOCUMENTED</span></div><div className="stage-item current"><span className="stage-marker">02</span><div><strong>Application shell</strong><small>Navigation, responsive layout and design system</small></div><span className="stage-state">DELIVERED</span></div><div className="stage-item"><span className="stage-marker">03</span><div><strong>Identity & database</strong><small>Authentication, player profiles and role foundation</small></div><span className="stage-state">IN PROGRESS</span></div></div></div>
        <div className="panel admin-panel"><span className="admin-watermark"><ShieldCheck size={56} /></span><span className="eyebrow">OPERATIONS</span><h3>Control the game.</h3><p>Dedicated tools for tournament operations, booking approvals, match results and platform administration.</p><Link href="/admin" className="text-link">Enter control center <ArrowUpRight size={15} /></Link><div className="admin-footnote">ROLE-RESTRICTED AREA · ACCESS CONTROL COMING IN IDENTITY PHASE</div></div>
      </section>
    </div>
  );
}