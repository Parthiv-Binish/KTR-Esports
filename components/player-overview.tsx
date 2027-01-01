"use client";

import Link from "next/link";
import { useEffect,useState } from "react";
import { ArrowUpRight,CalendarDays,Medal,ShieldCheck,Trophy,Users } from "lucide-react";

type Booking={id:string;formatId:string;type:"free"|"super_chat";createdAt:string;scheduledAt?:string|null;reviewStatus:string;matchStatus:string};
type Registration={id:string;title:string;mode:string;format:string;status:string};
type Team={id:string;name:string;tag?:string|null;role:string};
type Invitation={id:string;teamId:string;teamName:string;createdAt:string};
type Match={id:string;title:string;tournamentTitle:string;scheduledAt?:string|null;kills:number;points:number};
type Overview={stats:{kills:number;points:number;matches:number;unreadNotifications:number};recentBookings:Booking[];registrations:Registration[];teams:Team[];invitations:Invitation[];matchHistory:Match[]};
const label=(value:string)=>value?.replaceAll("_"," ").replace(/\b\w/g,c=>c.toUpperCase())||"—";
const date=(value?:string|null)=>value?new Date(value).toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"}):"—";

export function PlayerOverview(){
  const [data,setData]=useState<Overview|null>(null);
  const [error,setError]=useState("");
  useEffect(()=>{
    let active=true;
    fetch("/api/me/summary",{cache:"no-store"}).then(async r=>{const d=await r.json();if(!r.ok)throw new Error(d.error||"Unable to load player overview.");return d;}).then(d=>{if(active)setData(d);}).catch(e=>{if(active)setError(e instanceof Error?e.message:"Unable to load player overview.");});
    return ()=>{active=false;};
  },[]);
  if(error)return <section className="player-overview"><p className="platform-alert error">{error}</p></section>;
  if(!data)return <section className="player-overview"><div className="platform-loading">Loading your competitive record…</div></section>;
  return <section className="player-overview">
    <div className="player-overview-heading"><div><span className="page-kicker">YOUR COMPETITIVE RECORD</span><h2>Player overview</h2><p>Your verified performance, team activity and recent match requests.</p></div><Link href="/notifications" className="player-overview-link">Inbox {data.stats.unreadNotifications>0&&<b>{data.stats.unreadNotifications}</b>} <ArrowUpRight size={14}/></Link></div>
    <div className="player-overview-stats">
      <div><span><Medal size={15}/> VERIFIED KILLS</span><strong>{data.stats.kills}</strong></div>
      <div><span><Trophy size={15}/> TOURNAMENT POINTS</span><strong>{data.stats.points}</strong></div>
      <div><span><CalendarDays size={15}/> MATCHES RECORDED</span><strong>{data.stats.matches}</strong></div>
      <div><span><Users size={15}/> ACTIVE TEAMS</span><strong>{data.teams.length}</strong></div>
    </div>
    <div className="player-overview-grid">
      <div className="player-overview-panel"><div className="player-overview-panel-head"><strong>Recent match history</strong><Link href="/leaderboards">Rankings <ArrowUpRight size={12}/></Link></div>{data.matchHistory.length?data.matchHistory.map(m=><div className="player-overview-row" key={m.id}><div><strong>{m.tournamentTitle}</strong><small>{m.title} · {date(m.scheduledAt)}</small></div><span>{m.kills} KILLS <b>{m.points} PTS</b></span></div>):<div className="player-overview-empty">Verified tournament match records will appear here.</div>}</div>
      <div className="player-overview-panel"><div className="player-overview-panel-head"><strong>Custom room requests</strong><Link href="/bookings">My bookings <ArrowUpRight size={12}/></Link></div>{data.recentBookings.length?data.recentBookings.map(b=><div className="player-overview-row" key={b.id}><div><strong>{b.formatId} · {b.type==="super_chat"?"Super Chat":"Free"}</strong><small>{date(b.createdAt)}{b.scheduledAt?" · "+date(b.scheduledAt):""}</small></div><span className="player-overview-status">{label(b.reviewStatus)}<small>{label(b.matchStatus)}</small></span></div>):<div className="player-overview-empty">No custom room requests yet. <Link href="/bookings">Request a match</Link>.</div>}</div>
      <div className="player-overview-panel"><div className="player-overview-panel-head"><strong>My teams</strong><Link href="/teams">Manage teams <ArrowUpRight size={12}/></Link></div>{data.teams.length?data.teams.map(t=><div className="player-overview-row" key={t.id}><div><strong>{t.name}</strong><small>{t.tag||"KTR squad"}</small></div><span>{label(t.role)}</span></div>):<div className="player-overview-empty">Create a squad or accept an invitation to get started. <Link href="/teams">Explore teams</Link>.</div>}{data.invitations.length>0&&<div className="player-overview-invite"><ShieldCheck size={14}/>{data.invitations.length} pending team invitation{data.invitations.length===1?"":"s"} <Link href="/teams">Review <ArrowUpRight size={12}/></Link></div>}</div>
      <div className="player-overview-panel"><div className="player-overview-panel-head"><strong>Tournament registrations</strong><Link href="/tournaments">Browse events <ArrowUpRight size={12}/></Link></div>{data.registrations.length?data.registrations.map(r=><div className="player-overview-row" key={r.id}><div><strong>{r.title}</strong><small>{label(r.mode)} · {label(r.format)}</small></div><span>{label(r.status)}</span></div>):<div className="player-overview-empty">You have not registered for a tournament yet. <Link href="/tournaments">Find an event</Link>.</div>}</div>
    </div>
  </section>;
}
