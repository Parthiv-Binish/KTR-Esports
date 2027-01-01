"use client";

import Link from "next/link";
import { authClient } from "@/lib/auth/client";
import { HomeEsportsFeed } from "@/components/home-esports-feed";
import { ArrowRight, ArrowUpRight, CalendarDays, Crown, Gamepad2, Heart, Medal, ShieldCheck, Sparkles, Swords, Trophy, Users, Zap } from "lucide-react";

const destinations = [
  { number: "01", title: "Tournaments", subtitle: "Find your next challenge.", description: "Join BR and Clash Squad competitions, build your team and chase the leaderboard.", href: "/tournaments", icon: Trophy, tone: "rose", label: "THE MAIN EVENT" },
  { number: "02", title: "Match centre", subtitle: "Every round. Every result.", description: "Keep up with match schedules, room updates and verified results.", href: "/matches", icon: Swords, tone: "lilac", label: "MATCH DAY" },
  { number: "03", title: "Custom rooms", subtitle: "Your match, your rules.", description: "Request a 1v1 to 6v6+ custom match. Free and Super Chat requests are reviewed by admins.", href: "/bookings", icon: CalendarDays, tone: "peach", label: "COMMUNITY PLAY" },
  { number: "04", title: "Players & teams", subtitle: "Meet the competition.", description: "Build your player profile, show your IGN and follow the community.", href: "/players", icon: Users, tone: "mint", label: "THE COMMUNITY" },
];

export default function HomePage() {
  const { data: session } = authClient.useSession();
  const signedIn = Boolean(session?.user);
  const visibleDestinations = destinations.filter((item) => item.href !== "/bookings" || signedIn);
  return (
    <div className="home-page">
      <section className="hero-section">
        <div className="hero-copy">
          <div className="hero-kicker"><span className="kicker-sparkle"><Sparkles size={13} /></span> KANTHARI GAMING PRESENTS <span className="kicker-line" /></div>
          <h1>Play bold.<br /><span>Shine brighter.</span></h1>
          <p className="hero-description">A home for fearless players, unforgettable matches and the next generation of Free Fire competition.</p>
          <div className="hero-buttons">
            <Link href="/tournaments" className="btn-primary">Explore tournaments <ArrowUpRight size={16} /></Link>
            {signedIn && <Link href="/bookings" className="btn-ghost">Book a custom room <ArrowRight size={15} /></Link>}
          </div>
          <div className="hero-note"><span className="note-heart"><Heart size={12} fill="currentColor" /></span> Made for the girls who play to win — and everyone who loves the game.</div>
        </div>
        <div className="hero-visual" aria-label="KTR Esports pink competitive gaming artwork">
          <div className="visual-glow" /><div className="visual-orbit orbit-a" /><div className="visual-orbit orbit-b" />
          <div className="visual-star star-one">✦</div><div className="visual-star star-two">✧</div><div className="visual-star star-three">✦</div>
          <div className="visual-ribbon">KANTHARI GAMING · ESPORTS</div>
          <div className="visual-emblem"><div className="emblem-ring"><Crown size={31} strokeWidth={1.4} /></div><strong>KTR<span>.</span></strong><small>PLAY WITH POWER</small></div>
          <div className="visual-bottom"><span>EST. 2027</span><span className="visual-bottom-line" /><span>THE ARENA IS YOURS</span></div>
          <div className="visual-sticker"><Zap size={13} fill="currentColor" /> LET&apos;S PLAY</div>
        </div>
      </section>
      <section className="quick-strip" aria-label="Platform highlights">
        <div><span className="strip-icon"><Trophy size={17} /></span><span><strong>Competitive esports</strong><small>BR & Clash Squad</small></span></div><i />
        <div><span className="strip-icon"><ShieldCheck size={17} /></span><span><strong>Admin-reviewed</strong><small>Fair match operations</small></span></div><i />
        <div><span className="strip-icon"><Medal size={17} /></span><span><strong>Player-first</strong><small>Your profile. Your story.</small></span></div>
      </section>
      <section className="discover-section">
        <div className="section-intro"><div><span className="section-kicker">FIND YOUR NEXT MOVE</span><h2>Pick your <em>playground.</em></h2><p>From serious competition to friendly custom rooms, there is a place for you here.</p></div><span className="section-flower">✿</span></div>
        <div className="destination-grid">
          {visibleDestinations.map(({ number, title, subtitle, description, href, icon: Icon, tone, label }) => (
            <Link href={href} key={href} className={"destination-card " + tone}>
              <div className="destination-top"><span className="destination-icon"><Icon size={20} /></span><span className="destination-number">{number}</span></div>
              <span className="destination-label">{label}</span><h3>{title}</h3><strong className="destination-subtitle">{subtitle}</strong><p>{description}</p>
              <span className="destination-arrow">Explore <ArrowUpRight size={15} /></span><span className="card-decoration">✿</span>
            </Link>
          ))}
        </div>
      </section>
      <HomeEsportsFeed />
      {signedIn && <section className="community-banner">
        <div className="banner-flower">✿</div><div className="banner-copy"><span>YOUR ROOM. YOUR MOMENT.</span><h2>Ready to make<br /><em>your own match?</em></h2><p>Choose your format and send a request. Our admins review every booking before it is confirmed.</p></div>
        <Link href="/bookings" className="banner-button">Request a custom room <ArrowUpRight size={16} /></Link>
      </section>}
      <section className="bottom-note"><div className="note-logo"><Gamepad2 size={18} /></div><p><strong>Good games. Great people. Big energy.</strong><br />KTR Esports is the competitive community platform by Kanthari Gaming.</p><span>PLAY KIND. PLAY HARD. <Heart size={12} fill="currentColor" /></span></section>
    </div>
  );
}