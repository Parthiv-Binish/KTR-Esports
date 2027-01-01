"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowUpRight, CalendarDays, Medal, Trophy } from "lucide-react";

type Tournament = { id:string; title:string; mode:string; format:string; description?:string|null; startsAt?:string|null; status:string; registeredCount:number; capacity:number };
type Player = { playerId:string; name:string; kills:number; points:number; matches:number };

const date=(value?:string|null)=>value?new Date(value).toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"}):"Date to be announced";
const label=(value:string)=>value.replaceAll("_"," ").replace(/\b\w/g,c=>c.toUpperCase());

export function HomeEsportsFeed(){
  const [tournaments,setTournaments]=useState<Tournament[]>([]);
  const [players,setPlayers]=useState<Player[]>([]);
  const [loaded,setLoaded]=useState(false);

  useEffect(()=>{
    let active=true;
    Promise.all([
      fetch("/api/tournaments",{cache:"no-store"}).then(r=>r.ok?r.json():{tournaments:[]}),
      fetch("/api/leaderboards",{cache:"no-store"}).then(r=>r.ok?r.json():{players:[]}),
    ]).then(([events,rankings])=>{
      if(!active)return;
      setTournaments((events.tournaments||[]).filter((t:Tournament)=>t.status==="published").slice(0,3));
      setPlayers((rankings.players||[]).slice(0,3));
      setLoaded(true);
    }).catch(()=>{if(active)setLoaded(true);});
    return ()=>{active=false;};
  },[]);

  return <section className="home-competitive-section">
    <div className="home-competitive-head">
      <div><span className="section-kicker">THE COMPETITIVE CIRCUIT</span><h2>Inside the <em>arena.</em></h2><p>Official events and verified player performances from the KTR community.</p></div>
      <Link href="/tournaments" className="home-section-link">Explore the circuit <ArrowUpRight size={15}/></Link>
    </div>
    <div className="home-competitive-grid">
      <div className="home-events-column">
        <div className="home-feed-label"><Trophy size={15}/> FEATURED TOURNAMENTS</div>
        {tournaments.length?tournaments.map((t,i)=><article className="home-event-card" key={t.id}>
          <span className="home-event-index">0{i+1}</span>
          <div className="home-event-main"><span className="home-event-mode">{t.mode==="br"?"BATTLE ROYALE":"CLASH SQUAD"} · {label(t.format)}</span><h3>{t.title}</h3><p>{t.description||"Official KTR Esports competition."}</p><div className="home-event-meta"><span><CalendarDays size={13}/>{date(t.startsAt)}</span><span>{t.registeredCount||0}/{t.capacity} SLOTS</span></div></div>
          <Link href={"/tournaments"} aria-label={"View "+t.title} className="home-event-open"><ArrowUpRight size={17}/></Link>
        </article>):<div className="home-feed-empty">{loaded?"No tournaments are published right now. Check back for the next event.":"Loading current events…"}</div>}
        <Link href="/tournaments" className="home-feed-more">View all tournaments <ArrowUpRight size={14}/></Link>
      </div>
      <div className="home-rank-column">
        <div className="home-feed-label"><Medal size={15}/> PLAYER RANKINGS</div>
        <div className="home-rank-card">
          <div className="home-rank-top"><span>VERIFIED LEADERBOARD</span><Trophy size={17}/></div>
          {players.length?players.map((p,i)=><div className="home-rank-row" key={p.playerId}><span className={"home-rank-number rank-"+(i+1)}>{String(i+1).padStart(2,"0")}</span><div className="home-rank-player"><strong>{p.name}</strong><small>{p.kills} verified kills · {p.matches} matches</small></div><b>{p.points}<small>PTS</small></b></div>):<div className="home-feed-empty">{loaded?"Rankings will appear after verified tournament results are published.":"Loading player rankings…"}</div>}
          <Link href="/leaderboards" className="home-rank-link">Full leaderboard <ArrowUpRight size={14}/></Link>
        </div>
        <div className="home-rank-note"><span>01 / FAIR PLAY</span><p>Rankings are calculated from verified match records and each tournament&apos;s scoring rules.</p></div>
      </div>
    </div>
  </section>;
}
