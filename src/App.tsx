import { useState } from 'react'
import { Link, Route, Routes, useLocation } from 'react-router-dom'
import {
  ArrowDownRight, ArrowRight, ChevronDown, CircleDot, Crosshair,
  Gamepad2, Menu, Radio, Shield, Swords, Trophy, Users, X,
} from 'lucide-react'

const nav = [
  { label: 'Home', to: '/' },
  { label: 'Tournaments', to: '/tournaments' },
  { label: 'Matches', to: '/matches' },
  { label: 'Leaderboard', to: '/leaderboards' },
  { label: 'Teams', to: '/teams' },
]

function Header() {
  const [open, setOpen] = useState(false)
  const location = useLocation()
  return <header className="site-header">
    <Link to="/" className="brand" aria-label="KTR Esports home">
      <span className="brand-mark">KTR<span>.</span></span>
      <span className="brand-copy">ESPORTS<small>KANTHARI GAMING</small></span>
    </Link>
    <nav className={open ? 'main-nav is-open' : 'main-nav'}>
      {nav.map(item => <Link key={item.to} to={item.to} onClick={() => setOpen(false)} className={location.pathname === item.to ? 'active' : ''}>{item.label}</Link>)}
    </nav>
    <div className="header-actions">
      <Link to="/login" className="login-link">Sign in</Link>
      <Link to="/register" className="button button-pink button-small">Join the arena <ArrowRight size={15}/></Link>
    </div>
    <button className="mobile-menu" onClick={() => setOpen(v => !v)} aria-label={open ? 'Close menu' : 'Open menu'}>{open ? <X/> : <Menu/>}</button>
  </header>
}

function EmptyPanel({ title, detail }: { title: string; detail: string }) {
  return <div className="empty-panel"><span className="empty-icon"><Crosshair size={19}/></span><strong>{title}</strong><p>{detail}</p></div>
}

function Home() {
  return <>
    <section className="hero">
      <div className="hero-grid" />
      <div className="hero-content">
        <div className="eyebrow"><span className="eyebrow-line"/> THE NEXT ROUND STARTS HERE</div>
        <h1>BUILT TO<br/><em>COMPETE.</em></h1>
        <p className="hero-copy">The home ground for Free Fire competition.<br className="desktop-break"/> Find your next tournament. Make your mark.</p>
        <div className="hero-actions">
          <Link to="/tournaments" className="button button-pink">Explore tournaments <ArrowRight size={17}/></Link>
          <Link to="/matches" className="button button-outline">Match centre <ArrowDownRight size={17}/></Link>
        </div>
        <div className="hero-foot"><span><Shield size={14}/> KANTHARI GAMING</span><span className="hero-foot-line"/><span>COMPETITIVE COMMUNITY</span></div>
      </div>
      <div className="hero-side"><span>FF / INDIA</span><span className="hero-side-rule"/><span>EST. KTR</span></div>
      <div className="hero-index">01 <span>/</span> 04</div>
    </section>

    <section className="signal-bar">
      <div className="signal-item"><Radio size={16}/><span>LIVE STATUS</span><b>AWAITING MATCHES</b></div>
      <div className="signal-divider"/>
      <div className="signal-item"><Trophy size={16}/><span>COMPETITIONS</span><b>TOURNAMENT HUB</b></div>
      <div className="signal-divider"/>
      <div className="signal-item"><Users size={16}/><span>COMMUNITY</span><b>PLAYER NETWORK</b></div>
    </section>

    <section className="section-block">
      <div className="section-heading"><div><div className="eyebrow">01 / THE CIRCUIT</div><h2>ENTER THE <em>ARENA.</em></h2></div><Link to="/tournaments" className="text-link">ALL TOURNAMENTS <ArrowRight size={15}/></Link></div>
      <div className="feature-grid">
        <article className="feature-card feature-main"><div className="feature-art"><div className="art-orbit orbit-one"/><div className="art-orbit orbit-two"/><div className="art-cross">KTR<span> / </span>COMPETITIVE</div><Swords className="art-swords" strokeWidth={1}/><div className="art-caption">THE ARENA IS YOURS</div></div><div className="feature-body"><div><span className="tag tag-pink">TOURNAMENT HUB</span><h3>YOUR NEXT<br/>CHALLENGE.</h3><p>Discover competitions, follow match days and chase the standings.</p></div><Link to="/tournaments" className="round-link" aria-label="Explore tournaments"><ArrowRight/></Link></div></article>
        <div className="feature-stack"><article className="mini-feature"><div className="mini-icon"><Gamepad2/></div><div><span className="tag">CUSTOM MATCHES</span><h3>BOOK YOUR<br/>SHOWDOWN.</h3><Link to="/login" className="mini-link">PLAYER ACCESS <ArrowRight size={14}/></Link></div></article><article className="mini-feature mini-feature-alt"><div className="mini-icon"><Trophy/></div><div><span className="tag">THE RANKINGS</span><h3>EVERY POINT<br/>COUNTS.</h3><Link to="/leaderboards" className="mini-link">VIEW LEADERBOARD <ArrowRight size={14}/></Link></div></article></div>
      </div>
    </section>

    <section className="section-block section-dark">
      <div className="section-heading"><div><div className="eyebrow">02 / MATCH CENTRE</div><h2>THE <em>FRONTLINE.</em></h2></div><Link to="/matches" className="text-link">MATCH CENTRE <ArrowRight size={15}/></Link></div>
      <EmptyPanel title="No live matches right now" detail="When a match goes live, its verified status and available details will appear here."/>
    </section>

    <section className="section-block">
      <div className="section-heading"><div><div className="eyebrow">03 / THE RANKINGS</div><h2>MAKE IT <em>COUNT.</em></h2></div><Link to="/leaderboards" className="text-link">FULL RANKINGS <ArrowRight size={15}/></Link></div>
      <EmptyPanel title="Rankings are getting ready" detail="Official player and team standings will appear after results are verified and published."/>
    </section>
    <section className="join-strip"><div><div className="eyebrow">YOUR PLACE IS WAITING</div><h2>PLAY WITH <em>PURPOSE.</em></h2></div><Link to="/register" className="button button-pink">Create player account <ArrowRight size={17}/></Link></section>
  </>
}

function ListingPage({ eyebrow, title, description }: { eyebrow: string; title: string; description: string }) {
  return <main className="inner-page"><div className="eyebrow">{eyebrow}</div><h1>{title} <em>HUB.</em></h1><p className="inner-intro">{description}</p><EmptyPanel title="Nothing published yet" detail="Official information will appear here once it has been created and published by the KTR Esports team."/></main>
}
function AuthPage({ register = false }: { register?: boolean }) {
  return <main className="inner-page auth-page"><div className="eyebrow">PLAYER ACCESS / KTR</div><h1>{register ? 'JOIN THE' : 'WELCOME'} <em>ARENA.</em></h1><p className="inner-intro">Account access will be enabled when the authentication service is connected.</p><div className="notice"><Shield size={18}/> Authentication is not connected yet. No account data is collected on this page.</div></main>
}
function App() {
  return <div className="app-shell"><Header/><Routes>
    <Route path="/" element={<Home/>}/>
    <Route path="/tournaments" element={<ListingPage eyebrow="01 / COMPETITIVE" title="TOURNAMENT" description="Discover Free Fire competitions, registration windows, match schedules and verified standings."/>}/>
    <Route path="/matches" element={<ListingPage eyebrow="02 / LIVE OPERATIONS" title="MATCH" description="Follow upcoming fixtures, live match operations and published match results."/>}/>
    <Route path="/leaderboards" element={<ListingPage eyebrow="03 / PLAYER PERFORMANCE" title="LEADERBOARD" description="Official player rankings, team standings, kills and tournament points."/>}/>
    <Route path="/teams" element={<ListingPage eyebrow="04 / COMMUNITY" title="TEAM" description="Meet the teams and players competing across the KTR Esports circuit."/>}/>
    <Route path="/login" element={<AuthPage/>}/>
    <Route path="/register" element={<AuthPage register/>}/>
    <Route path="*" element={<ListingPage eyebrow="404 / OFF ROUTE" title="PAGE NOT" description="This destination is not available."/>}/>
  </Routes><footer className="site-footer"><Link to="/" className="footer-brand">KTR<span>.</span> ESPORTS</Link><span>COMPETE WITH CHARACTER.</span><span>© 2027 KANTHARI GAMING</span></footer></div>
}
export default App