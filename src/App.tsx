import { useEffect, useState, type FormEvent } from 'react'
import { Link, Route, Routes, useLocation, useNavigate, useParams } from 'react-router-dom'
import { authClient } from './lib/auth'
import { apiRequest } from './lib/api'
import {
  ArrowDownRight, ArrowRight, Crosshair,
  Gamepad2, Menu, Radio, Shield, Swords, Trophy, Users, X,
} from 'lucide-react'

const nav = [
  { label: 'Home', to: '/' },
  { label: 'Tournaments', to: '/tournaments' },
  { label: 'Matches', to: '/matches' },
  { label: 'Leaderboard', to: '/leaderboards' },
  { label: 'Teams', to: '/teams' },
  { label: 'News', to: '/announcements' },
]

function Header() {
  const [open, setOpen] = useState(false)
  const [signedIn,setSignedIn]=useState(false)
  const location = useLocation()
  useEffect(()=>{authClient.getSession().then(({data})=>setSignedIn(!!data?.user)).catch(()=>setSignedIn(false))},[location.pathname])
  return <header className="site-header">
    <Link to="/" className="brand" aria-label="KTR Esports home">
      <span className="brand-mark">KTR<span>.</span></span>
      <span className="brand-copy">ESPORTS<small>KANTHARI GAMING</small></span>
    </Link>
    <nav className={open ? 'main-nav is-open' : 'main-nav'}>
      {nav.map(item => <Link key={item.to} to={item.to} onClick={() => setOpen(false)} className={location.pathname === item.to ? 'active' : ''}>{item.label}</Link>)}
    </nav>
    <div className="header-actions">
      {signedIn?<Link to="/account" className="login-link">Player portal</Link>:<><Link to="/login" className="login-link">Sign in</Link><Link to="/register" className="button button-pink button-small">Join the arena <ArrowRight size={15}/></Link></>}
    </div>
    <button className="mobile-menu" onClick={() => setOpen(v => !v)} aria-label={open ? 'Close menu' : 'Open menu'}>{open ? <X/> : <Menu/>}</button>
  </header>
}

function EmptyPanel({ title, detail }: { title: string; detail: string }) {
  return <div className="empty-panel"><span className="empty-icon"><Crosshair size={19}/></span><strong>{title}</strong><p>{detail}</p></div>
}

function Home() {
  const [publicData,setPublicData]=useState<{tournaments:PublicItem[];matches:PublicItem[];leaderboard:PublicItem[];teamLeaderboard:PublicItem[]}|null>(null)
  useEffect(()=>{fetch('/api/public').then(r=>{if(!r.ok)throw new Error('Public records unavailable');return r.json() as Promise<typeof publicData>}).then(data=>setPublicData(data)).catch(()=>setPublicData(null))},[])
  const rankingItems: PublicItem[] = [
    ...(publicData?.leaderboard||[]).slice(0,3).map(p=>({...p,entry_type:'PLAYER'})),
    ...(publicData?.teamLeaderboard||[]).slice(0,3).map(p=>({...p,entry_type:'TEAM'})),
  ]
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
      {publicData?.matches?.length?<div className="public-grid">{publicData.matches.slice(0,3).map((m,i)=><article className="public-card" key={String(m.id||i)}><div className="public-card-top"><span>MATCH CENTRE</span><b>{String(m.status||'SCHEDULED').replaceAll('_',' ').toUpperCase()}</b></div><h2>{String(m.title||'KTR Match')}</h2><p className="public-meta">{m.scheduled_at?new Date(String(m.scheduled_at)).toLocaleString():'Schedule pending'}</p>{m.outcome&&<p className="public-detail">Result: {String(m.outcome).toUpperCase()}</p>}</article>)}</div>:<EmptyPanel title="No live matches right now" detail="When a match goes live, its verified status and available details will appear here."/>}
    </section>

    <section className="section-block">
      <div className="section-heading"><div><div className="eyebrow">03 / THE RANKINGS</div><h2>MAKE IT <em>COUNT.</em></h2></div><Link to="/leaderboards" className="text-link">FULL RANKINGS <ArrowRight size={15}/></Link></div>
      {rankingItems.length?<div className="public-grid">{rankingItems.slice(0,4).map((p,i)=><article className="public-card" key={String(p.user_id||p.id||i)}><div className="public-card-top"><span>{String(p.entry_type)}</span><b>#{i+1}</b></div><h2>{String(p.display_name||p.name||'Competitor')}</h2><p className="public-meta">{String(p.points||0)} POINTS · {String(p.kills||0)} KILLS</p></article>)}</div>:<EmptyPanel title="Rankings are getting ready" detail="Official player and team standings will appear after results are verified and published."/>}
    </section>
    <section className="join-strip"><div><div className="eyebrow">YOUR PLACE IS WAITING</div><h2>PLAY WITH <em>PURPOSE.</em></h2></div><Link to="/register" className="button button-pink">Create player account <ArrowRight size={17}/></Link></section>
  </>
}

type PublicItem = Record<string, string | number | boolean | null | undefined>

function ListingPage({ eyebrow, title, description, dataKey }: { eyebrow: string; title: string; description: string; dataKey: 'tournaments' | 'matches' | 'teams' | 'leaderboard' }) {
  const [items, setItems] = useState<PublicItem[]>([])
  const [loading, setLoading] = useState(true)
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    let active = true
    fetch('/api/public')
      .then(async response => {
        if (!response.ok) throw new Error('Public data unavailable')
        return response.json() as Promise<Record<string, PublicItem[]>>
      })
      .then(data => { if (active) { const list = data[dataKey] || []; const combined = dataKey === 'leaderboard' ? [...list.map(item => ({...item, entry_type:'PLAYER'})), ...(data.teamLeaderboard || []).map(item => ({...item, entry_type:'TEAM'}))] : list; setItems(combined.sort((a,b)=>Number(b.points||0)-Number(a.points||0))) } })
      .catch(() => { if (active) setFailed(true) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [dataKey])
  return <main className="inner-page">
    <div className="eyebrow">{eyebrow}</div><h1>{title} <em>HUB.</em></h1><p className="inner-intro">{description}</p>
    {loading ? <EmptyPanel title="Loading official records" detail="Connecting to the KTR competition database."/> :
      failed ? <EmptyPanel title="Data is temporarily unavailable" detail="The public records service could not be reached. Please try again shortly."/> :
      items.length === 0 ? <EmptyPanel title="Nothing published yet" detail="Official information will appear here once it has been created and published by the KTR Esports team."/> :
      <div className="public-grid">{items.map((item, index) => {
        const name = String(item.title ?? item.name ?? item.display_name ?? 'KTR record')
        const status = item.status ? String(item.status).replaceAll('_', ' ').toUpperCase() : ''
        const meta = [item.mode, item.format, item.member_count !== undefined ? `${item.member_count} MEMBERS` : null, item.scheduled_at ? new Date(String(item.scheduled_at)).toLocaleString() : item.starts_at ? new Date(String(item.starts_at)).toLocaleString() : null].filter(Boolean).map(String)
        const detail = item.description ?? item.outcome ?? (item.points !== undefined ? `${item.points} POINTS · ${item.kills ?? 0} KILLS` : '')
        return <article className="public-card" key={String(item.id ?? index)}>
          <div className="public-card-top"><span>{dataKey==='leaderboard'?String(item.entry_type||'PLAYER')+' RANKING':dataKey.replace('leaderboard','rankings').toUpperCase()}</span>{status && <b>{status}</b>}</div>
          <h2>{name}</h2>
          {meta.length > 0 && <p className="public-meta">{meta.join(' · ')}</p>}
          {item.team_one_score !== undefined && item.team_one_score !== null && <p className="public-detail">{String(item.team_one_name||'Team 1')} {String(item.team_one_score)} — {String(item.team_two_score)} {String(item.team_two_name||'Team 2')}</p>}
          {detail && <p className="public-detail">{String(detail)}</p>}
          {dataKey==='tournaments'&&item.slug&&<Link className="mini-link" to={`/tournaments/${String(item.slug)}`}>VIEW COMPETITION <ArrowRight size={14}/></Link>}
        </article>
      })}</div>}
  </main>
}
function AuthPage({ register = false }: { register?: boolean }) {
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    setError('')
    setMessage('')
    try {
      const result = register
        ? await authClient.signUp.email({ name: name.trim(), email: email.trim(), password })
        : await authClient.signIn.email({ email: email.trim(), password })
      if (result.error) {
        setError(result.error.message || 'Unable to complete account access.')
      } else {
        navigate('/account')
      }
    } catch {
      setError('Account service is temporarily unavailable. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  return <main className="inner-page auth-page">
    <div className="eyebrow">PLAYER ACCESS / KTR</div>
    <h1>{register ? 'JOIN THE' : 'WELCOME'} <em>ARENA.</em></h1>
    <p className="inner-intro">{register ? 'Create your player account to manage custom-room requests and tournament registrations.' : 'Sign in to access your player activity, bookings and tournament registrations.'}</p>
    <form className="auth-form" onSubmit={submit}>
      {register && <label>PLAYER NAME<input autoComplete="name" required minLength={2} value={name} onChange={e => setName(e.target.value)} placeholder="Your display name"/></label>}
      <label>EMAIL ADDRESS<input type="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com"/></label>
      <label>PASSWORD<input type="password" autoComplete={register ? 'new-password' : 'current-password'} required minLength={8} value={password} onChange={e => setPassword(e.target.value)} placeholder="At least 8 characters"/></label>
      {error && <p className="form-error" role="alert">{error}</p>}
      {message && <p className="form-success" role="status">{message}</p>}
      <button className="button button-pink auth-submit" disabled={busy}>{busy ? 'PLEASE WAIT…' : register ? 'CREATE PLAYER ACCOUNT' : 'SIGN IN'} <ArrowRight size={16}/></button>
      <p className="auth-switch">{register ? 'Already registered?' : 'New to KTR?'} <Link to={register ? '/login' : '/register'}>{register ? 'Sign in' : 'Create an account'}</Link></p>
    </form>
  </main>
}

function AccountPage() {
  const navigate = useNavigate()
  const [user, setUser] = useState<{ name?: string; email?: string } | null>(null)
  const [roles,setRoles]=useState<string[]>([])
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    let active = true
    authClient.getSession().then(({ data }) => {
      if (!active) return
      if (!data?.user) navigate('/login', { replace: true })
      else { setUser({ name: data.user.name, email: data.user.email }); apiRequest<{roles:string[]}>('/api/profile').then(profile=>setRoles(profile.roles||[])).catch(()=>{}) }
    }).catch(() => {
      if (active) navigate('/login', { replace: true })
    }).finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [navigate])
  async function signOut() {
    await authClient.signOut()
    navigate('/')
  }
  if (loading || !user) return <main className="inner-page"><div className="eyebrow">PLAYER ACCESS</div><h1>LOADING <em>PROFILE.</em></h1></main>
  return <main className="inner-page"><div className="eyebrow">PLAYER PORTAL / KTR</div><h1>WELCOME BACK, <em>{user.name?.toUpperCase() || 'PLAYER'}.</em></h1><p className="inner-intro">{user.email}</p><div className="notice"><Shield size={18}/> Your account session is active. Complete your player profile before entering tournaments or requesting a custom match.</div><div className="account-actions"><Link to="/account/profile" className="button button-pink">PLAYER PROFILE <ArrowRight size={16}/></Link><Link to="/account/book" className="button button-outline">BOOK A MATCH</Link><Link to="/account/bookings" className="button button-outline">MY BOOKINGS</Link><Link to="/account/teams" className="button button-outline">MY TEAMS</Link><Link to="/account/tournaments" className="button button-outline">MY TOURNAMENTS</Link><Link to="/account/notifications" className="button button-outline">NOTIFICATIONS</Link>{roles.some(role=>['admin','moderator','super_admin'].includes(role))&&<Link to="/admin" className="button button-outline">ADMIN CONTROL</Link>}<button className="button button-outline" onClick={signOut}>SIGN OUT</button></div></main>
}
type PublicTournament={id:string;title:string;slug:string;description:string|null;mode:string;format:string;status:string;capacity:number;registered_count:number;starts_at:string|null;registration_open_at:string|null;registration_close_at:string|null}
function TournamentDetailPage(){
  const {slug}=useParams()
  const navigate=useNavigate()
  const [tournament,setTournament]=useState<PublicTournament|null>(null)
  const [teams,setTeams]=useState<PlayerTeam[]>([])
  const [loading,setLoading]=useState(true)
  const [busy,setBusy]=useState(false)
  const [error,setError]=useState('')
  const [teamId,setTeamId]=useState('')
  useEffect(()=>{
    let active=true
    fetch('/api/public').then(r=>{if(!r.ok)throw new Error('Unable to load tournament');return r.json() as Promise<{tournaments:PublicTournament[]}>})
      .then(data=>{if(active)setTournament(data.tournaments.find(t=>t.slug===slug)||null)})
      .catch(err=>{if(active)setError(err instanceof Error?err.message:'Tournament unavailable.')})
      .finally(()=>{if(active)setLoading(false)})
    authClient.getSession().then(async({data})=>{if(data?.user){const result=await apiRequest<{teams:PlayerTeam[]}>('/api/teams');if(active){setTeams(result.teams);if(result.teams[0])setTeamId(result.teams[0].id)}}}).catch(()=>{})
    return()=>{active=false}
  },[slug])
  async function register(waitlist=false){
    if(!tournament)return
    setBusy(true);setError('')
    try{
      const session=await authClient.getSession()
      if(!session.data?.user){navigate('/login');return}
      await apiRequest('/api/tournaments',{method:'POST',body:JSON.stringify({tournamentId:tournament.id,participation:tournament.format==='solo'?'solo':'team',teamId:teamId||undefined,waitlist})})
      setError('Registration submitted successfully. You can track it from your player portal.')
    }catch(err){setError(err instanceof Error?err.message:'Registration could not be submitted.')}
    finally{setBusy(false)}
  }
  if(loading)return <main className="inner-page"><div className="eyebrow">COMPETITION DETAIL</div><h1>LOADING <em>EVENT.</em></h1></main>
  if(!tournament)return <main className="inner-page"><div className="eyebrow">COMPETITION DETAIL</div><h1>EVENT NOT <em>FOUND.</em></h1><p className="inner-intro">This tournament is not published or is no longer available.</p><Link to="/tournaments" className="button button-outline">BACK TO TOURNAMENTS</Link></main>
  return <main className="inner-page"><div className="eyebrow">KTR COMPETITIVE CIRCUIT / {tournament.mode.toUpperCase()}</div><h1>{tournament.title.toUpperCase()} <em>OPEN.</em></h1><p className="inner-intro">{tournament.description||'Official KTR Esports competition. Review the format, dates and entry requirements before registering.'}</p>
    <div className="tournament-overview"><div><span>MODE</span><b>{tournament.mode.toUpperCase()}</b></div><div><span>FORMAT</span><b>{tournament.format.toUpperCase()}</b></div><div><span>SLOTS</span><b>{tournament.registered_count} / {tournament.capacity}</b></div><div><span>STATUS</span><b>{tournament.status.toUpperCase()}</b></div></div>
    {tournament.starts_at&&<p className="public-detail">Starts: {new Date(tournament.starts_at).toLocaleString()}</p>}
    {tournament.registration_open_at&&<p className="public-detail">Registration opens: {new Date(tournament.registration_open_at).toLocaleString()}</p>}
    {tournament.registration_close_at&&<p className="public-detail">Registration closes: {new Date(tournament.registration_close_at).toLocaleString()}</p>}
    {tournament.format!=='solo'&&<label className="team-picker">REGISTER TEAM<select value={teamId} onChange={e=>setTeamId(e.target.value)}><option value="">Select a team you captain</option>{teams.filter(t=>t.is_captain).map(t=><option key={t.id} value={t.id}>{t.name} · {t.member_count} players</option>)}</select></label>}
    <div className="admin-actions"><button className="button button-pink" disabled={busy||tournament.status!=='published'||(tournament.format!=='solo'&&!teamId)} onClick={()=>void register(tournament.registered_count>=tournament.capacity)}>{busy?'SUBMITTING…':tournament.registered_count>=tournament.capacity?'JOIN WAITLIST':'REGISTER FOR COMPETITION'} <ArrowRight size={16}/></button><Link to="/account/tournaments" className="button button-outline">MY REGISTRATIONS</Link></div>
    {error&&<div className="notice tournament-notice"><Shield size={18}/>{error}</div>}
  </main>
}

type PlayerProfile = { display_name: string; free_fire_ign: string | null; free_fire_uid: string | null; avatar_url: string | null; bio: string | null }

function ProfilePage() {
  const navigate = useNavigate()
  const [profile, setProfile] = useState<PlayerProfile>({ display_name: '', free_fire_ign: '', free_fire_uid: '', avatar_url: '', bio: '' })
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  useEffect(() => {
    apiRequest<{ profile: PlayerProfile | null }>('/api/profile').then(data => {
      if (data.profile) setProfile(data.profile)
    }).catch(() => navigate('/login', { replace: true })).finally(() => setLoading(false))
  }, [navigate])
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true); setError('')
    try {
      await apiRequest('/api/profile', { method: 'POST', body: JSON.stringify({
        displayName: profile.display_name, ign: profile.free_fire_ign, uid: profile.free_fire_uid,
        avatarUrl: profile.avatar_url, bio: profile.bio,
      }) })
      navigate('/account')
    } catch (err) { setError(err instanceof Error ? err.message : 'Profile could not be saved.') }
    finally { setBusy(false) }
  }
  if (loading) return <main className="inner-page"><div className="eyebrow">PLAYER PROFILE</div><h1>LOADING <em>PROFILE.</em></h1></main>
  return <main className="inner-page"><div className="eyebrow">PLAYER PORTAL / PROFILE</div><h1>YOUR PLAYER <em>IDENTITY.</em></h1><p className="inner-intro">Your Free Fire IGN and UID are used to identify your entries in bookings and tournaments.</p>
    <form className="auth-form" onSubmit={save}>
      <label>DISPLAY NAME<input required minLength={2} maxLength={48} value={profile.display_name} onChange={e=>setProfile({...profile,display_name:e.target.value})}/></label>
      <label>FREE FIRE IGN<input maxLength={32} value={profile.free_fire_ign || ''} onChange={e=>setProfile({...profile,free_fire_ign:e.target.value})}/></label>
      <label>FREE FIRE UID<input required inputMode="numeric" pattern="[0-9]{6,20}" value={profile.free_fire_uid || ''} onChange={e=>setProfile({...profile,free_fire_uid:e.target.value})} placeholder="Your numeric player UID"/></label>
      <label>AVATAR URL<input type="url" value={profile.avatar_url || ''} onChange={e=>setProfile({...profile,avatar_url:e.target.value})} placeholder="https://…"/></label>
      <label>SHORT BIO<input maxLength={240} value={profile.bio || ''} onChange={e=>setProfile({...profile,bio:e.target.value})}/></label>
      {error && <p className="form-error" role="alert">{error}</p>}
      <button className="button button-pink auth-submit" disabled={busy}>{busy ? 'SAVING…' : 'SAVE PLAYER PROFILE'} <ArrowRight size={16}/></button>
    </form>
  </main>
}

type BookingFormat = { id: string; label: string }
type PlayerBooking = { id: string; type: string; review_status: string; match_status: string; scheduled_at: string | null; created_at: string; format_label: string; player_decision_note: string | null; outcome: string | null; result_published: boolean; room_id: string | null; room_password: string | null; instructions: string | null }

function BookMatchPage() {
  const navigate = useNavigate()
  const [formats,setFormats] = useState<BookingFormat[]>([])
  const [formatId,setFormatId] = useState('')
  const [type,setType] = useState('free')
  const [note,setNote] = useState('')
  const [reference,setReference] = useState('')
  const [preferredAt,setPreferredAt] = useState('')
  const [busy,setBusy] = useState(false)
  const [error,setError] = useState('')
  useEffect(() => {
    apiRequest<{formats:BookingFormat[]}>('/api/bookings').then(data=>{setFormats(data.formats);if(data.formats[0])setFormatId(data.formats[0].id)}).catch(()=>navigate('/login',{replace:true}))
  },[navigate])
  async function submit(event:FormEvent<HTMLFormElement>){
    event.preventDefault();setBusy(true);setError('')
    try{
      await apiRequest('/api/bookings',{method:'POST',body:JSON.stringify({formatId,type,note,superChatReference:reference,preferredAt:preferredAt||undefined})})
      navigate('/account/bookings')
    }catch(err){setError(err instanceof Error?err.message:'Booking request could not be submitted.')}
    finally{setBusy(false)}
  }
  return <main className="inner-page"><div className="eyebrow">PLAYER PORTAL / CUSTOM ROOM</div><h1>REQUEST YOUR <em>MATCH.</em></h1><p className="inner-intro">Submit a request for the KTR team to review. Free and Super Chat requests both require manual approval. A Super Chat does not guarantee a booking.</p>
    <form className="auth-form" onSubmit={submit}>
      <label>MATCH FORMAT<select required value={formatId} onChange={e=>setFormatId(e.target.value)}>{formats.map(f=><option key={f.id} value={f.id}>{f.label}</option>)}</select></label>
      <label>REQUEST TYPE<select value={type} onChange={e=>setType(e.target.value)}><option value="free">Free request</option><option value="super_chat">YouTube Super Chat context</option></select></label>
      {type==='super_chat' && <label>LIVE / SUPER CHAT REFERENCE<input value={reference} onChange={e=>setReference(e.target.value)} placeholder="Stream link or message reference"/></label>}
      <label>PREFERRED DATE & TIME<input type="datetime-local" value={preferredAt} onChange={e=>setPreferredAt(e.target.value)}/></label>
      <label>NOTE TO ADMIN<input maxLength={500} value={note} onChange={e=>setNote(e.target.value)} placeholder="Availability or relevant context"/></label>
      {error && <p className="form-error" role="alert">{error}</p>}
      <button className="button button-pink auth-submit" disabled={busy||!formatId}>{busy?'SUBMITTING…':'SUBMIT FOR ADMIN REVIEW'} <ArrowRight size={16}/></button>
    </form>
  </main>
}

function MyBookingsPage() {
  const navigate=useNavigate()
  const [bookings,setBookings]=useState<PlayerBooking[]>([])
  const [loading,setLoading]=useState(true)
  useEffect(()=>{apiRequest<{bookings:PlayerBooking[]}>('/api/bookings').then(data=>setBookings(data.bookings)).catch(()=>navigate('/login',{replace:true})).finally(()=>setLoading(false))},[navigate])
  return <main className="inner-page"><div className="eyebrow">PLAYER PORTAL / CUSTOM MATCHES</div><h1>MY <em>REQUESTS.</em></h1><p className="inner-intro">Track admin review, match scheduling and published results. Room details appear only after the admin publishes them.</p>
    {loading?<EmptyPanel title="Loading your bookings" detail="Retrieving your account records."/>:bookings.length===0?<EmptyPanel title="No custom-room requests yet" detail="Your submitted requests will appear here."/>:<div className="public-grid">{bookings.map(b=><article className="public-card" key={b.id}><div className="public-card-top"><span>{b.id.slice(0,8).toUpperCase()}</span><b>{b.review_status.replaceAll('_',' ').toUpperCase()}</b></div><h2>{b.format_label || 'Custom match'}</h2><p className="public-meta">{b.type.replaceAll('_',' ').toUpperCase()} · {b.match_status.replaceAll('_',' ').toUpperCase()}</p>{b.scheduled_at&&<p className="public-detail">Scheduled: {new Date(b.scheduled_at).toLocaleString()}</p>}{b.player_decision_note&&<p className="public-detail">Admin update: {b.player_decision_note}</p>}{b.result_published&&b.outcome&&<p className="public-detail">Official result: {b.outcome.toUpperCase()}</p>}{b.room_id&&<div className="credential-panel"><strong>ROOM ACCESS</strong><p>Room ID: {b.room_id}</p><p>Password: {b.room_password}</p>{b.instructions&&<p>{b.instructions}</p>}</div>}{b.review_status==='pending_review'&&<button className="button button-outline" onClick={async()=>{await apiRequest('/api/bookings',{method:'PATCH',body:JSON.stringify({action:'withdraw',bookingId:b.id})});const data=await apiRequest<{bookings:PlayerBooking[]}>('/api/bookings');setBookings(data.bookings)}}>WITHDRAW REQUEST</button>}</article>)}</div>}
  </main>
}

type AdminBooking = { id:string; user_id:string; player_ign:string|null; player_uid:string|null; type:string; review_status:string; match_status:string; request_note:string|null; super_chat_reference:string|null; preferred_at:string|null; scheduled_at:string|null; created_at:string; format_label:string|null; display_name:string|null; free_fire_ign:string|null; free_fire_uid:string|null; result_outcome:string|null; result_verified:boolean; result_published:boolean; room_published:boolean }

function AdminPage(){
  const [bookings,setBookings]=useState<AdminBooking[]>([])
  const [loading,setLoading]=useState(true)
  const [error,setError]=useState('')
  const [busy,setBusy]=useState('')
  const [schedule,setSchedule]=useState<Record<string,string>>({})
  const [outcome,setOutcome]=useState<Record<string,string>>({})
  const [note,setNote]=useState<Record<string,string>>({})
  const [playerNote,setPlayerNote]=useState<Record<string,string>>({})
  const [roomIds,setRoomIds]=useState<Record<string,string>>({})
  const [roomPasswords,setRoomPasswords]=useState<Record<string,string>>({})
  const [roomInstructions,setRoomInstructions]=useState<Record<string,string>>({})
  const [roomPublish,setRoomPublish]=useState<Record<string,boolean>>({})
  async function load(){
    try{const data=await apiRequest<{bookings:AdminBooking[]}>('/api/admin-bookings');setBookings(data.bookings);setError('')}
    catch(err){setError(err instanceof Error?err.message:'Admin queue unavailable.')}
    finally{setLoading(false)}
  }
  useEffect(()=>{void load()},[])
  async function act(id:string,action:string,extra:Record<string,string|boolean>={}){
    setBusy(id+action);setError('')
    try{await apiRequest('/api/admin-bookings',{method:'PATCH',body:JSON.stringify({bookingId:id,action,reason:note[id]||'',internalNote:note[id]||'',playerNote:extra.playerNote||'',scheduledAt:extra.scheduledAt||undefined,outcome:extra.outcome||undefined,...extra})});await load()}
    catch(err){setError(err instanceof Error?err.message:'Operation failed.')}
    finally{setBusy('')}
  }
  return <main className="inner-page admin-page"><div className="admin-subnav"><Link to="/admin/tournaments">TOURNAMENT MANAGEMENT</Link><Link to="/admin/announcements">ANNOUNCEMENTS</Link><Link to="/admin/audit">AUDIT LOG</Link><Link to="/admin/roles">ROLES</Link><span>BOOKING OPERATIONS</span></div><div className="eyebrow">KTR OPERATIONS / RESTRICTED</div><h1>BOOKING <em>CONTROL.</em></h1><p className="inner-intro">Review every request manually. Super Chat context is evidence for review, not automatic approval. Internal notes are recorded for audit and are not shown to players.</p>
    {error&&<div className="notice admin-notice"><Shield size={18}/>{error}</div>}
    {loading?<EmptyPanel title="Loading operations queue" detail="Checking your admin permissions and current requests."/>:bookings.length===0?<EmptyPanel title="No booking requests" detail="New player requests will appear in this queue."/>:<div className="admin-queue">{bookings.map(b=><article className="admin-booking" key={b.id}>
      <div className="admin-booking-head"><div><span className="tag tag-pink">{b.type.replaceAll('_',' ').toUpperCase()} REQUEST</span><h2>{b.format_label||'Custom match'} <small>#{b.id.slice(0,8)}</small></h2></div><div className="admin-state">{b.review_status.replaceAll('_',' ')}<br/>{b.match_status.replaceAll('_',' ')}</div></div>
      <div className="admin-facts"><span>PLAYER <b>{b.display_name||b.player_ign||'Unknown'}</b></span><span>IGN <b>{b.free_fire_ign||b.player_ign||'—'}</b></span><span>UID <b>{b.free_fire_uid||b.player_uid||'—'}</b></span><span>SUBMITTED <b>{new Date(b.created_at).toLocaleString()}</b></span></div>
      {b.request_note&&<p className="public-detail">Player note: {b.request_note}</p>}{b.super_chat_reference&&<p className="public-detail">Live / Super Chat evidence: {b.super_chat_reference}</p>}
      <label className="admin-note-label">INTERNAL REVIEW / AUDIT NOTE<textarea value={note[b.id]||''} onChange={e=>setNote({...note,[b.id]:e.target.value})} maxLength={1000} placeholder="Record why this decision or correction was made."/></label>
      {b.review_status==='pending_review'&&<label className="admin-note-label">PLAYER-VISIBLE DECISION NOTE<textarea value={playerNote[b.id]||''} onChange={e=>setPlayerNote({...playerNote,[b.id]:e.target.value})} maxLength={500} placeholder="Optional note shown to the player."/></label>}
      {(b.match_status==='upcoming'||b.match_status==='in_progress')&&<div className="room-admin-panel"><strong>ROOM CREDENTIALS · {b.room_published?'PUBLISHED':'NOT PUBLISHED'}</strong><div className="room-admin-fields"><input aria-label="Room ID" value={roomIds[b.id]||''} onChange={e=>setRoomIds({...roomIds,[b.id]:e.target.value})} placeholder="Room ID"/><input aria-label="Room password" value={roomPasswords[b.id]||''} onChange={e=>setRoomPasswords({...roomPasswords,[b.id]:e.target.value})} placeholder="Room password"/><input aria-label="Room instructions" value={roomInstructions[b.id]||''} onChange={e=>setRoomInstructions({...roomInstructions,[b.id]:e.target.value})} placeholder="Player instructions (optional)"/></div><label className="admin-check"><input type="checkbox" checked={roomPublish[b.id]??b.room_published} onChange={e=>setRoomPublish({...roomPublish,[b.id]:e.target.checked})}/> PUBLISH TO BOOKING OWNER</label><button className="button button-outline" disabled={!!busy||!roomIds[b.id]||!roomPasswords[b.id]} onClick={()=>void act(b.id,'set_room',{roomId:roomIds[b.id]||'',roomPassword:roomPasswords[b.id]||'',roomInstructions:roomInstructions[b.id]||'',publishRoom:roomPublish[b.id]??b.room_published})}>SAVE ROOM ACCESS</button></div>}
      <div className="admin-actions">
        {b.review_status==='pending_review'&&<><button className="button button-pink" disabled={!!busy} onClick={()=>void act(b.id,'approve',{playerNote:playerNote[b.id]||''})}>APPROVE</button><button className="button button-outline" disabled={!!busy} onClick={()=>void act(b.id,'reject',{playerNote:playerNote[b.id]||''})}>REJECT</button></>}
        {b.review_status==='approved'&&(b.match_status==='not_scheduled'||b.match_status==='upcoming')&&<><input aria-label="Schedule or reschedule date and time" type="datetime-local" value={schedule[b.id]||''} onChange={e=>setSchedule({...schedule,[b.id]:e.target.value})}/><button className="button button-pink" disabled={!!busy||!schedule[b.id]} onClick={()=>void act(b.id,'schedule',{scheduledAt:schedule[b.id]})}>{b.match_status==='upcoming'?'RESCHEDULE':'SCHEDULE'}</button></>}
        {b.match_status==='upcoming'&&<button className="button button-pink" disabled={!!busy} onClick={()=>void act(b.id,'start')}>START MATCH</button>}
        {(b.match_status==='in_progress'||b.match_status==='completed')&&<><select aria-label="Match outcome" value={outcome[b.id]||'booyah'} onChange={e=>setOutcome({...outcome,[b.id]:e.target.value})}><option value="booyah">Booyah</option><option value="defeat">Defeat</option><option value="draw">Draw</option><option value="no_result">No result</option></select><button className="button button-outline" disabled={!!busy} onClick={()=>void act(b.id,'save_result',{outcome:outcome[b.id]||'booyah'})}>SAVE RESULT DRAFT</button></>}
        {b.match_status==='in_progress'&&<button className="button button-outline" disabled={!!busy} onClick={()=>void act(b.id,'complete')}>MARK COMPLETED</button>}
        {b.match_status==='completed'&&<><span className="admin-result-state">{b.result_outcome?b.result_outcome.toUpperCase():'NO RESULT ENTERED'} · {b.result_verified?'VERIFIED':'UNVERIFIED'} · {b.result_published?'PUBLISHED':'UNPUBLISHED'}</span>{!b.result_verified&&<button className="button button-outline" disabled={!!busy||!b.result_outcome} onClick={()=>void act(b.id,'verify_result')}>VERIFY RESULT</button>}{b.result_verified&&!b.result_published&&<button className="button button-pink" disabled={!!busy} onClick={()=>void act(b.id,'publish_result')}>PUBLISH RESULT</button>}</>}
        {b.review_status==='approved'&&b.match_status!=='completed'&&b.match_status!=='cancelled'&&<button className="button button-outline" disabled={!!busy} onClick={()=>void act(b.id,'cancel')}>CANCEL MATCH</button>}
        {busy.startsWith(b.id)&&<span className="admin-working">SAVING…</span>}
      </div>
    </article>)}</div>}
  </main>
}

type AdminUser={user_id:string;display_name:string;free_fire_ign:string|null;free_fire_uid:string|null;role:string}
function AdminRolesPage(){
  const [users,setUsers]=useState<AdminUser[]>([])
  const [roles,setRoles]=useState<Record<string,string>>({})
  const [loading,setLoading]=useState(true)
  const [busy,setBusy]=useState('')
  const [error,setError]=useState('')
  async function load(){try{const d=await apiRequest<{users:AdminUser[]}>('/api/admin-roles');setUsers(d.users);setRoles(Object.fromEntries(d.users.map(u=>[u.user_id,u.role])));setError('')}catch(e){setError(e instanceof Error?e.message:'Role management unavailable.')}finally{setLoading(false)}}
  useEffect(()=>{void load()},[])
  async function save(userId:string){setBusy(userId);setError('');try{await apiRequest('/api/admin-roles',{method:'PATCH',body:JSON.stringify({userId,role:roles[userId]})});await load()}catch(e){setError(e instanceof Error?e.message:'Role update failed.')}finally{setBusy('')}}
  return <main className="inner-page admin-page"><div className="eyebrow">KTR OPERATIONS / ACCESS CONTROL</div><h1>ROLE <em>MANAGEMENT.</em></h1><p className="inner-intro">Super Admin access only. Role changes are written to the audit trail. Assign elevated permissions only to trusted operators.</p><div className="admin-subnav"><Link to="/admin">BOOKINGS</Link><Link to="/admin/tournaments">TOURNAMENTS</Link><Link to="/admin/announcements">ANNOUNCEMENTS</Link><Link to="/admin/audit">AUDIT LOG</Link><span>ROLES</span></div>{error&&<div className="notice"><Shield size={18}/>{error}</div>}
    {loading?<EmptyPanel title="Loading user roles" detail="Checking Super Admin permissions."/>:users.length===0?<EmptyPanel title="No player profiles" detail="Player accounts appear here after profile setup."/>:<div className="role-list">{users.map(u=><article className="role-row" key={u.user_id}><div><strong>{u.display_name}</strong><p>{u.free_fire_ign||'IGN pending'} · UID {u.free_fire_uid||'—'}</p><small>{u.user_id}</small></div><select value={roles[u.user_id]||u.role} onChange={e=>setRoles({...roles,[u.user_id]:e.target.value})}><option value="player">Player</option><option value="moderator">Moderator</option><option value="admin">Admin</option><option value="super_admin">Super Admin</option></select><button className="button button-outline" disabled={busy===u.user_id||roles[u.user_id]===u.role} onClick={()=>void save(u.user_id)}>{busy===u.user_id?'SAVING…':'SAVE ROLE'}</button></article>)}</div>}
  </main>
}

type AuditEvent={id:string;actor_user_id:string;action:string;resource_type:string;resource_id:string|null;before_data:string|null;after_data:string|null;reason:string|null;created_at:string}
function AdminAuditPage(){
  const navigate=useNavigate()
  const [events,setEvents]=useState<AuditEvent[]>([])
  const [loading,setLoading]=useState(true)
  const [error,setError]=useState('')
  useEffect(()=>{apiRequest<{events:AuditEvent[]}>('/api/admin-audit').then(d=>setEvents(d.events)).catch(e=>{setError(e instanceof Error?e.message:'Audit log unavailable.');if((e instanceof Error)&&e.message==='UNAUTHORIZED')navigate('/login',{replace:true})}).finally(()=>setLoading(false))},[navigate])
  return <main className="inner-page admin-page"><div className="eyebrow">KTR OPERATIONS / GOVERNANCE</div><h1>AUDIT <em>TRAIL.</em></h1><p className="inner-intro">A chronological record of privileged booking, result, tournament and community changes.</p><div className="admin-subnav"><Link to="/admin">BOOKINGS</Link><Link to="/admin/tournaments">TOURNAMENTS</Link><Link to="/admin/announcements">ANNOUNCEMENTS</Link><span>AUDIT LOG</span></div>{error&&<div className="notice"><Shield size={18}/>{error}</div>}
    {loading?<EmptyPanel title="Loading audit events" detail="Retrieving privileged action history."/>:events.length===0?<EmptyPanel title="No audit events yet" detail="Administrative actions will be recorded here."/>:<div className="audit-list">{events.map(e=><article className="audit-event" key={e.id}><div className="audit-head"><strong>{e.action.replaceAll('_',' ').toUpperCase()}</strong><span>{new Date(e.created_at).toLocaleString()}</span></div><p>{e.resource_type} · {e.resource_id||'—'} · Actor {e.actor_user_id.slice(0,8)}</p>{e.reason&&<p>Reason: {e.reason}</p>}{e.after_data&&<details><summary>Change details</summary><pre>{e.after_data}</pre></details>}</article>)}</div>}
  </main>
}

type Announcement={id:string;title:string;body:string;published:boolean;created_at:string}
function AnnouncementsPage(){
  const [items,setItems]=useState<Announcement[]>([])
  const [loading,setLoading]=useState(true)
  const [error,setError]=useState('')
  useEffect(()=>{fetch('/api/announcements').then(r=>{if(!r.ok)throw new Error('Announcements unavailable');return r.json() as Promise<{announcements:Announcement[]}>}).then(d=>setItems(d.announcements)).catch(err=>setError(err instanceof Error?err.message:'Unable to load updates.')).finally(()=>setLoading(false))},[])
  return <main className="inner-page"><div className="eyebrow">KTR ESPORTS / NEWSROOM</div><h1>OFFICIAL <em>UPDATES.</em></h1><p className="inner-intro">Announcements and competition updates published by the KTR operations team.</p>{loading?<EmptyPanel title="Loading updates" detail="Retrieving official announcements."/>:error?<EmptyPanel title="Updates unavailable" detail={error}/>:items.length===0?<EmptyPanel title="No announcements" detail="Official news and notices will appear here."/>:<div className="notification-list">{items.map(a=><article className="notification-item" key={a.id}><div className="notification-heading"><strong>{a.title}</strong><span>{new Date(a.created_at).toLocaleDateString()}</span></div><p>{a.body}</p></article>)}</div>}</main>
}
function AdminAnnouncementsPage(){
  const [items,setItems]=useState<Announcement[]>([])
  const [title,setTitle]=useState('')
  const [body,setBody]=useState('')
  const [publish,setPublish]=useState(true)
  const [loading,setLoading]=useState(true)
  const [busy,setBusy]=useState(false)
  const [error,setError]=useState('')
  async function load(){try{const d=await apiRequest<{announcements:Announcement[]}>('/api/announcements');setItems(d.announcements);setError('')}catch(e){setError(e instanceof Error?e.message:'Announcement desk unavailable.')}finally{setLoading(false)}}
  useEffect(()=>{void load()},[])
  async function create(e:FormEvent<HTMLFormElement>){e.preventDefault();setBusy(true);setError('');try{await apiRequest('/api/announcements',{method:'POST',body:JSON.stringify({title,content:body,publish})});setTitle('');setBody('');await load()}catch(err){setError(err instanceof Error?err.message:'Announcement could not be saved.')}finally{setBusy(false)}}
  async function toggle(a:Announcement){setBusy(true);try{await apiRequest('/api/announcements',{method:'PATCH',body:JSON.stringify({id:a.id,publish:!a.published})});await load()}catch(err){setError(err instanceof Error?err.message:'Publish action failed.')}finally{setBusy(false)}}
  return <main className="inner-page admin-page"><div className="eyebrow">KTR OPERATIONS / COMMUNITY</div><h1>ANNOUNCEMENT <em>DESK.</em></h1><div className="admin-subnav"><Link to="/admin">BOOKINGS</Link><Link to="/admin/tournaments">TOURNAMENTS</Link><span>ANNOUNCEMENTS</span></div>{error&&<div className="notice"><Shield size={18}/>{error}</div>}
    <form className="auth-form" onSubmit={create}><strong>NEW ANNOUNCEMENT</strong><label>HEADLINE<input required maxLength={120} value={title} onChange={e=>setTitle(e.target.value)}/></label><label>MESSAGE<textarea required maxLength={10000} rows={7} value={body} onChange={e=>setBody(e.target.value)}/></label><label className="admin-check"><input type="checkbox" checked={publish} onChange={e=>setPublish(e.target.checked)}/> PUBLISH IMMEDIATELY</label><button className="button button-pink" disabled={busy}>SAVE ANNOUNCEMENT <ArrowRight size={16}/></button></form>
    <section className="team-list-section"><div className="eyebrow">PUBLISHED & DRAFT POSTS</div>{loading?<EmptyPanel title="Loading announcements" detail="Retrieving admin posts."/>:<div className="admin-queue">{items.map(a=><article className="admin-booking" key={a.id}><div className="admin-booking-head"><h2>{a.title}</h2><div className="admin-state">{a.published?'PUBLISHED':'DRAFT'}</div></div><p className="public-detail">{a.body}</p><button className="button button-outline" disabled={busy} onClick={()=>void toggle(a)}>{a.published?'UNPUBLISH':'PUBLISH'}</button></article>)}</div>}</section>
  </main>
}

type EligibleDispute={id:string;title:string;match_id:string|null;match_title:string|null}
type PlayerDispute={id:string;tournament_title:string;match_title:string|null;category:string;description:string;status:string;resolution:string|null;created_at:string}
function TournamentDisputesPage(){
  const navigate=useNavigate()
  const [eligible,setEligible]=useState<EligibleDispute[]>([])
  const [disputes,setDisputes]=useState<PlayerDispute[]>([])
  const [tournamentId,setTournamentId]=useState('')
  const [matchId,setMatchId]=useState('')
  const [category,setCategory]=useState('RESULT')
  const [description,setDescription]=useState('')
  const [error,setError]=useState('')
  const [busy,setBusy]=useState(false)
  async function load(){try{const d=await apiRequest<{eligible:EligibleDispute[];disputes:PlayerDispute[]}>('/api/tournament-disputes');setEligible(d.eligible);setDisputes(d.disputes);if(!tournamentId&&d.eligible[0])setTournamentId(d.eligible[0].id)}catch(e){setError(e instanceof Error?e.message:'Dispute desk unavailable.');navigate('/login',{replace:true})}}
  useEffect(()=>{void load()},[navigate])
  async function submit(e:FormEvent<HTMLFormElement>){e.preventDefault();setBusy(true);setError('');try{await apiRequest('/api/tournament-disputes',{method:'POST',body:JSON.stringify({tournamentId,matchId:matchId||undefined,category,description})});setDescription('');await load()}catch(err){setError(err instanceof Error?err.message:'Dispute could not be submitted.')}finally{setBusy(false)}}
  return <main className="inner-page"><div className="eyebrow">PLAYER PORTAL / COMPETITION INTEGRITY</div><h1>DISPUTE <em>DESK.</em></h1><p className="inner-intro">Raise a result dispute, report player conduct or report a no-show. Only approved tournament entrants can submit reports.</p>{error&&<div className="notice"><Shield size={18}/>{error}</div>}
    <form className="auth-form" onSubmit={submit}><strong>SUBMIT A REPORT</strong><label>TOURNAMENT<select required value={tournamentId} onChange={e=>{setTournamentId(e.target.value);setMatchId('')}}>{eligible.map(e=><option key={e.id} value={e.id}>{e.title}</option>)}</select></label><label>MATCH (OPTIONAL)<select value={matchId} onChange={e=>setMatchId(e.target.value)}><option value="">General tournament issue</option>{eligible.filter(e=>e.id===tournamentId&&e.match_id).map(e=><option key={e.match_id} value={e.match_id!}>{e.match_title}</option>)}</select></label><label>REPORT TYPE<select value={category} onChange={e=>setCategory(e.target.value)}><option value="RESULT">Result dispute</option><option value="PLAYER">Player conduct</option><option value="NO_SHOW">No-show report</option><option value="OTHER">Other issue</option></select></label><label>DETAILS<textarea required minLength={10} maxLength={2000} rows={6} value={description} onChange={e=>setDescription(e.target.value)} placeholder="Describe the issue clearly and include relevant match context."/></label><button className="button button-pink" disabled={busy||!tournamentId}>SUBMIT FOR REVIEW</button></form>
    <section className="team-list-section"><div className="eyebrow">YOUR REPORT HISTORY</div>{disputes.length===0?<EmptyPanel title="No reports submitted" detail="Your tournament reports and resolutions will appear here."/>:<div className="admin-queue">{disputes.map(d=><article className="admin-booking" key={d.id}><div className="admin-booking-head"><h2>{d.tournament_title}</h2><div className="admin-state">{d.status.toUpperCase()}</div></div><p className="public-meta">{d.category.replaceAll('_',' ')} · {d.match_title||'Tournament-wide'}</p><p className="public-detail">{d.description}</p>{d.resolution&&<p className="public-detail">Resolution: {d.resolution}</p>}</article>)}</div>}</section>
  </main>
}

type PlayerNotification={id:string;title:string;body:string;href:string|null;read_at:string|null;created_at:string}
function NotificationsPage(){
  const navigate=useNavigate()
  const [items,setItems]=useState<PlayerNotification[]>([])
  const [loading,setLoading]=useState(true)
  const [error,setError]=useState('')
  async function load(){try{const data=await apiRequest<{notifications:PlayerNotification[]}>('/api/notifications');setItems(data.notifications)}catch(err){setError(err instanceof Error?err.message:'Notifications unavailable.');navigate('/login',{replace:true})}finally{setLoading(false)}}
  useEffect(()=>{void load()},[navigate])
  async function mark(id:string){await apiRequest('/api/notifications',{method:'PATCH',body:JSON.stringify({id})});setItems(current=>current.map(n=>n.id===id?{...n,read_at:new Date().toISOString()}:n))}
  async function markAll(){await apiRequest('/api/notifications',{method:'PATCH',body:JSON.stringify({all:true})});setItems(current=>current.map(n=>({...n,read_at:new Date().toISOString()})))}
  return <main className="inner-page"><div className="eyebrow">PLAYER PORTAL / INBOX</div><h1>YOUR <em>UPDATES.</em></h1><p className="inner-intro">Booking decisions, room access and tournament updates from the KTR operations team.</p>
    {items.some(n=>!n.read_at)&&<button className="button button-outline" onClick={()=>void markAll()}>MARK ALL AS READ</button>}
    {error&&<p className="form-error">{error}</p>}
    {loading?<EmptyPanel title="Loading notifications" detail="Checking your private inbox."/>:items.length===0?<EmptyPanel title="No notifications yet" detail="Important account and competition updates will appear here."/>:<div className="notification-list">{items.map(n=><article className={n.read_at?'notification-item':'notification-item unread'} key={n.id}><div className="notification-heading"><strong>{n.title}</strong><span>{new Date(n.created_at).toLocaleString()}</span></div><p>{n.body}</p>{n.href&&<Link to={n.href} className="mini-link" onClick={()=>{if(!n.read_at)void mark(n.id)}}>OPEN UPDATE <ArrowRight size={14}/></Link>}</article>)}</div>}
  </main>
}

type PlayerRegistration={id:string;tournament_id:string;status:string;title:string;slug:string;mode:string;format:string;starts_at:string|null;match_id:string|null;match_title:string|null;match_scheduled_at:string|null;room_id:string|null;room_password:string|null;checked_in_at:string|null;roster_locked:boolean;checkin_required:boolean;checkin_opens_at:string|null;checkin_closes_at:string|null}
function MyTournamentsPage(){
  const navigate=useNavigate()
  const [items,setItems]=useState<PlayerRegistration[]>([])
  const [loading,setLoading]=useState(true)
  const [actionError,setActionError]=useState('')
  useEffect(()=>{apiRequest<{registrations:PlayerRegistration[]}>('/api/tournaments').then(data=>setItems(data.registrations)).catch(()=>navigate('/login',{replace:true})).finally(()=>setLoading(false))},[navigate])
  async function checkIn(id:string){try{setActionError('');await apiRequest('/api/tournaments',{method:'PATCH',body:JSON.stringify({action:'check_in',registrationId:id})});setItems(current=>current.map(r=>r.id===id?{...r,checked_in_at:new Date().toISOString()}:r))}catch(err){setActionError(err instanceof Error?err.message:'Check-in unavailable.')}}
  return <main className="inner-page"><div className="eyebrow">PLAYER PORTAL / COMPETITIVE</div><h1>MY <em>TOURNAMENTS.</em></h1><p className="inner-intro">Track solo entries, team registrations, check-in status and room access. <Link to="/account/disputes" className="mini-link">OPEN DISPUTE DESK <ArrowRight size={14}/></Link></p>
    {actionError&&<div className="notice"><Shield size={18}/>{actionError}</div>}
    {loading?<EmptyPanel title="Loading registrations" detail="Retrieving your tournament activity."/>:items.length===0?<EmptyPanel title="No tournament entries yet" detail="Explore the tournament hub and register for an open competition."/>:<div className="public-grid">{items.map(r=><article className="public-card" key={r.id}><div className="public-card-top"><span>{r.mode.toUpperCase()} · {r.format.toUpperCase()}</span><b>{r.status.toUpperCase()}</b></div><h2>{r.title}</h2>{r.starts_at&&<p className="public-detail">{new Date(r.starts_at).toLocaleString()}</p>}<p className="public-meta">ROSTER {r.roster_locked?'LOCKED':'OPEN'} · CHECK-IN {r.checkin_required?(r.checked_in_at?'CONFIRMED':'REQUIRED'):'NOT REQUIRED'}</p>{r.checkin_required&&r.status==='approved'&&!r.checked_in_at&&<button className="button button-outline" onClick={()=>void checkIn(r.id)}>CHECK IN</button>}<Link to={`/tournaments/${r.slug}`} className="mini-link">VIEW TOURNAMENT <ArrowRight size={14}/></Link>{r.match_title&&<p className="public-detail">{r.match_title}{r.match_scheduled_at?' · '+new Date(r.match_scheduled_at).toLocaleString():''}</p>}{r.room_id&&<div className="credential-panel"><strong>TOURNAMENT ROOM ACCESS</strong><p>Room ID: {r.room_id}</p><p>Password: {r.room_password}</p></div>}</article>)}</div>}
  </main>
}

type PlayerTeamMember={user_id:string;display_name:string|null;role:string}
type PlayerTeam={id:string;name:string;tag:string|null;description:string|null;member_count:number;is_captain:boolean;members:PlayerTeamMember[]}
type TeamInvite={id:string;team_id:string;status:string;created_at:string;team_name:string;inviter_name:string|null}

function AccountTeamsPage(){
  const navigate=useNavigate()
  const [teams,setTeams]=useState<PlayerTeam[]>([])
  const [invitations,setInvitations]=useState<TeamInvite[]>([])
  const [name,setName]=useState('')
  const [tag,setTag]=useState('')
  const [description,setDescription]=useState('')
  const [inviteUid,setInviteUid]=useState<Record<string,string>>({})
  const [busy,setBusy]=useState(false)
  const [error,setError]=useState('')
  async function load(){try{const data=await apiRequest<{teams:PlayerTeam[];invitations:TeamInvite[]}>('/api/teams');setTeams(data.teams);setInvitations(data.invitations);setError('')}catch(err){setError(err instanceof Error?err.message:'Team data unavailable.');navigate('/login',{replace:true})}}
  useEffect(()=>{void load()},[navigate])
  async function action(body:Record<string,string>){setBusy(true);setError('');try{await apiRequest('/api/teams',{method:'POST',body:JSON.stringify(body)});await load()}catch(err){setError(err instanceof Error?err.message:'Team operation failed.')}finally{setBusy(false)}}
  return <main className="inner-page"><div className="eyebrow">PLAYER PORTAL / TEAM NETWORK</div><h1>BUILD YOUR <em>SQUAD.</em></h1><p className="inner-intro">Create a team, invite players by their Free Fire UID and accept invitations. Team registration is available for Duo, Squad and Team tournaments.</p>
    {error&&<div className="notice"><Shield size={18}/>{error}</div>}
    <form className="auth-form" onSubmit={e=>{e.preventDefault();void action({action:'create',name,tag,description}).then(()=>{setName('');setTag('');setDescription('')})}}>
      <strong>CREATE A TEAM</strong><label>TEAM NAME<input required minLength={2} maxLength={40} value={name} onChange={e=>setName(e.target.value)}/></label><label>TEAM TAG<input maxLength={6} value={tag} onChange={e=>setTag(e.target.value)}/></label><label>DESCRIPTION<input maxLength={500} value={description} onChange={e=>setDescription(e.target.value)}/></label><button className="button button-pink" disabled={busy}>CREATE TEAM <ArrowRight size={16}/></button>
    </form>
    <section className="team-list-section"><div className="eyebrow">YOUR TEAMS</div>{teams.length===0?<EmptyPanel title="No teams yet" detail="Create a team or accept an invitation to get started."/>:<div className="public-grid">{teams.map(t=><article className="public-card" key={t.id}><div className="public-card-top"><span>{t.tag||'KTR TEAM'}</span><b>{t.is_captain?'CAPTAIN':'MEMBER'}</b></div><h2>{t.name}</h2><p className="public-meta">{t.member_count} MEMBERS</p>{t.description&&<p className="public-detail">{t.description}</p>}<div className="team-roster">{t.members.map(m=><div key={m.user_id}><span>{m.display_name||'Player'} · {m.role.toUpperCase()}</span>{t.is_captain&&m.role!=='captain'&&<><button onClick={()=>void action({action:'transfer_captain',teamId:t.id,memberId:m.user_id})}>MAKE CAPTAIN</button><button onClick={()=>void action({action:'remove_member',teamId:t.id,memberId:m.user_id})}>REMOVE</button></>}</div>)}</div>{t.is_captain&&<div className="admin-actions"><input aria-label="Free Fire UID to invite" value={inviteUid[t.id]||''} onChange={e=>setInviteUid({...inviteUid,[t.id]:e.target.value})} placeholder="Player Free Fire UID"/><button className="button button-outline" disabled={busy||!inviteUid[t.id]} onClick={()=>void action({action:'invite',teamId:t.id,freeFireUid:inviteUid[t.id]})}>INVITE PLAYER</button></div>}</article>)}</div>}</section>
    <section className="team-list-section"><div className="eyebrow">PENDING INVITATIONS</div>{invitations.length===0?<EmptyPanel title="No pending invitations" detail="Invitations sent to your account will appear here."/>:<div className="admin-queue">{invitations.map(i=><article className="admin-booking" key={i.id}><h2>{i.team_name}</h2><p className="public-meta">Invited by {i.inviter_name||'Team captain'}</p><div className="admin-actions"><button className="button button-pink" disabled={busy} onClick={()=>void action({action:'respond',invitationId:i.id,name:'accept'})}>ACCEPT</button><button className="button button-outline" disabled={busy} onClick={()=>void action({action:'respond',invitationId:i.id,name:'decline'})}>DECLINE</button></div></article>)}</div>}</section>
  </main>
}

type AdminTournament = {id:string;title:string;slug:string;description:string|null;mode:string;format:string;status:string;capacity:number;registered_count:number;require_approval:boolean;starts_at:string|null;roster_locked:boolean;checkin_required:boolean;checkin_opens_at:string|null;checkin_closes_at:string|null}
type AdminRegistration = {id:string;tournament_id:string;team_id:string|null;status:string;checked_in_at:string|null;tournament_title:string;display_name:string|null;free_fire_ign:string|null;free_fire_uid:string|null;team_name:string|null}
type AdminTournamentMatch = {id:string;tournament_id:string;round_id:string|null;title:string;scheduled_at:string|null;map_name:string|null;status:string;results_verified:boolean;result_published:boolean;room_published:boolean;tournament_title:string;mode:string;team_one_id:string|null;team_two_id:string|null;team_one_score:number|null;team_two_score:number|null;winner_team_id:string|null}
type AdminRound = {id:string;tournament_id:string;name:string;order_no:number;status:string}
type AdminEntrant = {user_id:string;display_name:string;free_fire_ign:string|null;free_fire_uid:string|null;tournament_id:string}
type AdminDispute={id:string;tournament_id:string;tournament_match_id:string|null;category:string;description:string;status:string;resolution:string|null;created_at:string;tournament_title:string;reporter_name:string|null;match_title:string|null}

function AdminTournamentsPage(){
  const [tournaments,setTournaments]=useState<AdminTournament[]>([])
  const [registrations,setRegistrations]=useState<AdminRegistration[]>([])
  const [disputes,setDisputes]=useState<AdminDispute[]>([])
  const [disputeResolution,setDisputeResolution]=useState<Record<string,string>>({})
  const [matches,setMatches]=useState<AdminTournamentMatch[]>([])
  const [rounds,setRounds]=useState<AdminRound[]>([])
  const [players,setPlayers]=useState<AdminEntrant[]>([])
  const [selectedTournament,setSelectedTournament]=useState('')
  const [roundName,setRoundName]=useState('Round 1')
  const [roundNumber,setRoundNumber]=useState('1')
  const [matchTitle,setMatchTitle]=useState('')
  const [roundId,setRoundId]=useState('')
  const [matchAt,setMatchAt]=useState('')
  const [mapName,setMapName]=useState('Bermuda')
  const [killPoints,setKillPoints]=useState('1')
  const [placementPoints,setPlacementPoints]=useState('{\"1\":12,\"2\":9,\"3\":8,\"4\":7,\"5\":6,\"6\":5,\"7\":4,\"8\":3,\"9\":2,\"10\":1}')
  const [statsMatch,setStatsMatch]=useState('')
  const [statsPlayer,setStatsPlayer]=useState('')
  const [statsKills,setStatsKills]=useState('0')
  const [statsPlacement,setStatsPlacement]=useState('1')
  const [statsNote,setStatsNote]=useState('')
  const [teamStatsMatch,setTeamStatsMatch]=useState('')
  const [teamStatsTeam,setTeamStatsTeam]=useState('')
  const [teamStatsKills,setTeamStatsKills]=useState('0')
  const [teamStatsPlacement,setTeamStatsPlacement]=useState('1')
  const [tournamentRoomIds,setTournamentRoomIds]=useState<Record<string,string>>({})
  const [tournamentRoomPasswords,setTournamentRoomPasswords]=useState<Record<string,string>>({})
  const [tournamentRoomPublish,setTournamentRoomPublish]=useState<Record<string,boolean>>({})
  const [csMatch,setCsMatch]=useState('')
  const [csTeamOne,setCsTeamOne]=useState('')
  const [csTeamTwo,setCsTeamTwo]=useState('')
  const [csScoreOne,setCsScoreOne]=useState('0')
  const [csScoreTwo,setCsScoreTwo]=useState('0')
  const [csWinner,setCsWinner]=useState('')
  const [csNotes,setCsNotes]=useState('')
  const [loading,setLoading]=useState(true)
  const [busy,setBusy]=useState(false)
  const [error,setError]=useState('')
  const [title,setTitle]=useState('')
  const [slug,setSlug]=useState('')
  const [mode,setMode]=useState('br')
  const [format,setFormat]=useState('squad')
  const [capacity,setCapacity]=useState('48')
  const [requireApproval,setRequireApproval]=useState(true)
  const [startsAt,setStartsAt]=useState('')
  const [openAt,setOpenAt]=useState('')
  const [closeAt,setCloseAt]=useState('')
  const [checkinRequired,setCheckinRequired]=useState(false)
  const [checkinOpenAt,setCheckinOpenAt]=useState('')
  const [checkinCloseAt,setCheckinCloseAt]=useState('')
  const [rules,setRules]=useState('')
  async function load(){
    try{const data=await apiRequest<{tournaments:AdminTournament[];registrations:AdminRegistration[];matches:AdminTournamentMatch[];rounds:AdminRound[];players:AdminEntrant[];disputes:AdminDispute[]}>('/api/admin-tournaments');setTournaments(data.tournaments);setRegistrations(data.registrations);setMatches(data.matches);setRounds(data.rounds);setPlayers(data.players);setDisputes(data.disputes);if(!selectedTournament&&data.tournaments[0])setSelectedTournament(data.tournaments[0].id);setError('')}
    catch(err){setError(err instanceof Error?err.message:'Tournament operations unavailable.')}
    finally{setLoading(false)}
  }
  useEffect(()=>{void load()},[])
  async function create(event:FormEvent<HTMLFormElement>){
    event.preventDefault();setBusy(true);setError('')
    try{await apiRequest('/api/admin-tournaments',{method:'POST',body:JSON.stringify({title,slug,mode,format,capacity:Number(capacity),requireApproval,startsAt:startsAt||undefined,registrationOpenAt:openAt||undefined,registrationCloseAt:closeAt||undefined,rules,checkinRequired,checkinOpenAt:checkinOpenAt||undefined,checkinCloseAt:checkinCloseAt||undefined})});setTitle('');setSlug('');await load()}
    catch(err){setError(err instanceof Error?err.message:'Tournament could not be created.')}
    finally{setBusy(false)}
  }
  async function act(body:Record<string,string>){
    setBusy(true);setError('')
    try{await apiRequest('/api/admin-tournaments',{method:'PATCH',body:JSON.stringify(body)});await load()}
    catch(err){setError(err instanceof Error?err.message:'Operation failed.')}
    finally{setBusy(false)}
  }
  return <main className="inner-page admin-page"><div className="eyebrow">KTR OPERATIONS / COMPETITIVE</div><h1>TOURNAMENT <em>DESK.</em></h1><p className="inner-intro">Create competitions as drafts, publish only when their rules and dates are ready, and review registrations separately.</p>
    <div className="admin-subnav"><Link to="/admin">BOOKING OPERATIONS</Link><span>TOURNAMENTS</span></div>
    {error&&<div className="notice admin-notice"><Shield size={18}/>{error}</div>}
    <section className="admin-create"><div className="eyebrow">01 / CREATE COMPETITION</div><h2>NEW <em>TOURNAMENT.</em></h2>
      <form className="admin-tournament-form" onSubmit={create}>
        <label>TOURNAMENT TITLE<input required maxLength={120} value={title} onChange={e=>setTitle(e.target.value)} placeholder="Competition name"/></label>
        <label>URL SLUG<input value={slug} onChange={e=>setSlug(e.target.value)} placeholder="Generated from title if blank"/></label>
        <label>GAME MODE<select value={mode} onChange={e=>setMode(e.target.value)}><option value="br">Battle Royale</option><option value="cs">Clash Squad</option></select></label>
        <label>FORMAT<select value={format} onChange={e=>setFormat(e.target.value)}><option value="solo">Solo</option><option value="duo">Duo</option><option value="squad">Squad</option><option value="team">Team roster</option></select></label>
        <label>CAPACITY<input type="number" min="1" max="1000" required value={capacity} onChange={e=>setCapacity(e.target.value)}/></label>
        <label>START DATE<input type="datetime-local" value={startsAt} onChange={e=>setStartsAt(e.target.value)}/></label>
        <label>REGISTRATION OPENS<input type="datetime-local" value={openAt} onChange={e=>setOpenAt(e.target.value)}/></label>
        <label>REGISTRATION CLOSES<input type="datetime-local" value={closeAt} onChange={e=>setCloseAt(e.target.value)}/></label>
        <label className="admin-check"><input type="checkbox" checked={checkinRequired} onChange={e=>setCheckinRequired(e.target.checked)}/> REQUIRE PLAYER CHECK-IN</label>
        {checkinRequired&&<><label>CHECK-IN OPENS<input type="datetime-local" value={checkinOpenAt} onChange={e=>setCheckinOpenAt(e.target.value)}/></label><label>CHECK-IN CLOSES<input type="datetime-local" value={checkinCloseAt} onChange={e=>setCheckinCloseAt(e.target.value)}/></label></>}
        <label className="admin-check"><input type="checkbox" checked={requireApproval} onChange={e=>setRequireApproval(e.target.checked)}/> MANUAL REGISTRATION APPROVAL</label>
        <label className="admin-wide">RULES / ELIGIBILITY<textarea maxLength={5000} value={rules} onChange={e=>setRules(e.target.value)} placeholder="Competition rules, eligibility and scoring notes"/></label>
        <button className="button button-pink" disabled={busy}>SAVE TO DRAFTS <ArrowRight size={16}/></button>
      </form>
    </section>
    <section className="admin-tournament-section"><div className="eyebrow">02 / COMPETITION CONTROL</div><h2>TOURNAMENT <em>REGISTER.</em></h2>
      {loading?<EmptyPanel title="Loading tournaments" detail="Reading competition records."/>:tournaments.length===0?<EmptyPanel title="No tournaments created" detail="Create the first competition above."/>:<div className="public-grid">{tournaments.map(t=><article className="public-card" key={t.id}><div className="public-card-top"><span>{t.mode.toUpperCase()} · {t.format.toUpperCase()}</span><b>{t.status.toUpperCase()}</b></div><h2>{t.title}</h2><p className="public-meta">{t.registered_count} / {t.capacity} SLOTS · {t.require_approval?'MANUAL APPROVAL':'AUTO APPROVAL'}</p><p className="public-meta">ROSTER {t.roster_locked?'LOCKED':'OPEN'} · CHECK-IN {t.checkin_required?'REQUIRED':'OFF'}</p>{t.starts_at&&<p className="public-detail">{new Date(t.starts_at).toLocaleString()}</p>}<div className="admin-actions">{t.status==='draft'&&<button className="button button-pink" disabled={busy} onClick={()=>void act({action:'publish',tournamentId:t.id})}>PUBLISH</button>}{t.status==='published'&&<button className="button button-outline" disabled={busy} onClick={()=>void act({action:'close',tournamentId:t.id})}>CLOSE REGISTRATION</button>}<button className="button button-outline" disabled={busy} onClick={()=>void act({action:t.roster_locked?'unlock_roster':'lock_roster',tournamentId:t.id})}>{t.roster_locked?'UNLOCK ROSTER':'LOCK ROSTER'}</button></div></article>)}</div>}
    </section>
    <section className="admin-tournament-section"><div className="eyebrow">05 / DISPUTE DESK</div><h2>REPORTS & <em>APPEALS.</em></h2>
      {disputes.length===0?<EmptyPanel title="No open disputes" detail="Player result disputes and no-show reports will appear here."/>:<div className="admin-queue">{disputes.map(d=><article className="admin-booking" key={d.id}><div className="admin-booking-head"><div><span className="tag tag-pink">{d.tournament_title} · {d.category}</span><h2>{d.reporter_name||'Player report'}</h2></div><div className="admin-state">{d.status.toUpperCase()}</div></div>{d.match_title&&<p className="public-meta">{d.match_title}</p>}<p className="public-detail">{d.description}</p><label className="admin-note-label">RESOLUTION NOTE<textarea value={disputeResolution[d.id]||''} onChange={e=>setDisputeResolution({...disputeResolution,[d.id]:e.target.value})} maxLength={2000}/></label><div className="admin-actions">{d.status==='open'&&<button className="button button-outline" disabled={busy} onClick={()=>void act({action:'review_dispute',disputeId:d.id})}>START REVIEW</button>}{d.status!=='resolved'&&d.status!=='rejected'&&<><button className="button button-pink" disabled={busy||!disputeResolution[d.id]} onClick={()=>void act({action:'resolve_dispute',disputeId:d.id,resolution:disputeResolution[d.id]})}>RESOLVE</button><button className="button button-outline" disabled={busy||!disputeResolution[d.id]} onClick={()=>void act({action:'reject_dispute',disputeId:d.id,resolution:disputeResolution[d.id]})}>REJECT</button></>}</div></article>)}</div>}
    </section>
    <section className="admin-tournament-section"><div className="eyebrow">04 / MATCH OPERATIONS</div><h2>ROUNDS & <em>FIXTURES.</em></h2>
      <div className="admin-tool-grid">
        <label>SELECT TOURNAMENT<select value={selectedTournament} onChange={e=>setSelectedTournament(e.target.value)}>{tournaments.map(t=><option key={t.id} value={t.id}>{t.title}</option>)}</select></label>
        <form className="admin-tool-form" onSubmit={e=>{e.preventDefault();void act({action:'create_round',tournamentId:selectedTournament,roundName,roundNumber})}}>
          <strong>CREATE ROUND</strong><input required value={roundName} onChange={e=>setRoundName(e.target.value)} placeholder="Round name"/><input type="number" min="1" value={roundNumber} onChange={e=>setRoundNumber(e.target.value)}/><button className="button button-outline" disabled={busy||!selectedTournament}>ADD ROUND</button>
        </form>
        <form className="admin-tool-form" onSubmit={e=>{e.preventDefault();void act({action:'create_match',tournamentId:selectedTournament,matchTitle,roundId,scheduledAt:matchAt,mapName})}}>
          <strong>CREATE MATCH</strong><input required value={matchTitle} onChange={e=>setMatchTitle(e.target.value)} placeholder="Lobby / match title"/><select value={roundId} onChange={e=>setRoundId(e.target.value)}><option value="">No round</option>{rounds.filter(r=>r.tournament_id===selectedTournament).map(r=><option key={r.id} value={r.id}>{r.name}</option>)}</select><input type="datetime-local" value={matchAt} onChange={e=>setMatchAt(e.target.value)}/><input value={mapName} onChange={e=>setMapName(e.target.value)} placeholder="Map"/><button className="button button-outline" disabled={busy||!selectedTournament}>CREATE FIXTURE</button>
        </form>
        <form className="admin-tool-form" onSubmit={e=>{e.preventDefault();void act({action:'save_scoring_rules',tournamentId:selectedTournament,killPoints,placementPoints})}}>
          <strong>SCORING RULES</strong><label>KILL POINTS<input type="number" min="0" max="100" value={killPoints} onChange={e=>setKillPoints(e.target.value)}/></label><label>PLACEMENT POINTS JSON<textarea value={placementPoints} onChange={e=>setPlacementPoints(e.target.value)}/></label><button className="button button-outline" disabled={busy||!selectedTournament}>SAVE RULE VERSION</button>
        </form>
        <form className="admin-tool-form" onSubmit={e=>{e.preventDefault();void act({action:'save_cs_result',tournamentId:selectedTournament,matchId:csMatch,teamOneId:csTeamOne,teamTwoId:csTeamTwo,teamOneScore:csScoreOne,teamTwoScore:csScoreTwo,winnerTeamId:csWinner,seriesNotes:csNotes})}}>
          <strong>CLASH SQUAD SERIES RESULT</strong><select required value={csMatch} onChange={e=>setCsMatch(e.target.value)}><option value="">Select CS match</option>{matches.filter(m=>m.tournament_id===selectedTournament&&m.mode==='cs').map(m=><option key={m.id} value={m.id}>{m.title}</option>)}</select><select required value={csTeamOne} onChange={e=>setCsTeamOne(e.target.value)}><option value="">Team one</option>{registrations.filter(r=>r.tournament_id===selectedTournament&&r.team_id).map(r=><option key={r.team_id} value={r.team_id!}>{r.team_name||r.team_id}</option>)}</select><select required value={csTeamTwo} onChange={e=>setCsTeamTwo(e.target.value)}><option value="">Team two</option>{registrations.filter(r=>r.tournament_id===selectedTournament&&r.team_id&&r.team_id!==csTeamOne).map(r=><option key={r.team_id} value={r.team_id!}>{r.team_name||r.team_id}</option>)}</select><input type="number" min="0" max="99" value={csScoreOne} onChange={e=>setCsScoreOne(e.target.value)} aria-label="Team one score"/><input type="number" min="0" max="99" value={csScoreTwo} onChange={e=>setCsScoreTwo(e.target.value)} aria-label="Team two score"/><select value={csWinner} onChange={e=>setCsWinner(e.target.value)}><option value="">Draw / no winner</option><option value={csTeamOne}>Team one wins</option><option value={csTeamTwo}>Team two wins</option></select><input value={csNotes} onChange={e=>setCsNotes(e.target.value)} placeholder="Series / map notes"/><button className="button button-pink" disabled={busy||!selectedTournament||!csMatch||!csTeamOne||!csTeamTwo}>SAVE CS RESULT</button>
        </form>
        <form className="admin-tool-form" onSubmit={e=>{e.preventDefault();void act({action:'save_team_stats',tournamentId:selectedTournament,matchId:teamStatsMatch,teamId:teamStatsTeam,kills:teamStatsKills,placement:teamStatsPlacement})}}>
          <strong>BATTLE ROYALE TEAM RESULT</strong><select required value={teamStatsMatch} onChange={e=>setTeamStatsMatch(e.target.value)}><option value="">Select BR match</option>{matches.filter(m=>m.tournament_id===selectedTournament&&m.mode==='br').map(m=><option key={m.id} value={m.id}>{m.title}</option>)}</select><select required value={teamStatsTeam} onChange={e=>setTeamStatsTeam(e.target.value)}><option value="">Select approved team</option>{registrations.filter(r=>r.tournament_id===selectedTournament&&r.team_id&&r.status==='approved').map(r=><option key={r.team_id} value={r.team_id!}>{r.team_name||r.team_id}</option>)}</select><input type="number" min="0" max="999" value={teamStatsKills} onChange={e=>setTeamStatsKills(e.target.value)} aria-label="Team kills"/><input type="number" min="1" max="100" value={teamStatsPlacement} onChange={e=>setTeamStatsPlacement(e.target.value)} aria-label="Team placement"/><button className="button button-outline" disabled={busy||!selectedTournament}>SAVE TEAM STATS</button>
        </form>
        <form className="admin-tool-form" onSubmit={e=>{e.preventDefault();void act({action:'save_player_stats',tournamentId:selectedTournament,matchId:statsMatch,playerId:statsPlayer,kills:statsKills,placement:statsPlacement,notes:statsNote})}}>
          <strong>ENTER PLAYER RESULT</strong><select required value={statsMatch} onChange={e=>setStatsMatch(e.target.value)}><option value="">Select match</option>{matches.filter(m=>m.tournament_id===selectedTournament).map(m=><option key={m.id} value={m.id}>{m.title}</option>)}</select><select required value={statsPlayer} onChange={e=>setStatsPlayer(e.target.value)}><option value="">Select registered player</option>{players.filter(p=>p.tournament_id===selectedTournament).map(p=><option key={p.user_id} value={p.user_id}>{p.display_name} · {p.free_fire_ign||'IGN pending'}</option>)}</select><input type="number" min="0" max="99" value={statsKills} onChange={e=>setStatsKills(e.target.value)} aria-label="Kills"/><input type="number" min="1" max="100" value={statsPlacement} onChange={e=>setStatsPlacement(e.target.value)} aria-label="Placement"/><input value={statsNote} onChange={e=>setStatsNote(e.target.value)} placeholder="Admin notes"/><button className="button button-pink" disabled={busy||!selectedTournament}>SAVE PLAYER STATS</button>
        </form>
      </div>
      <div className="admin-queue">{matches.filter(m=>m.tournament_id===selectedTournament).map(m=><article className="admin-booking" key={m.id}><div className="admin-booking-head"><div><span className="tag tag-pink">{m.tournament_title}</span><h2>{m.title}</h2></div><div className="admin-state">{m.status.toUpperCase()}<br/>{m.results_verified?'VERIFIED':'UNVERIFIED'}<br/>{m.result_published?'PUBLISHED':'UNPUBLISHED'}</div></div><p className="public-meta">{m.map_name||'Map not set'} {m.scheduled_at?'· '+new Date(m.scheduled_at).toLocaleString():''}</p><div className="room-admin-panel"><strong>TOURNAMENT ROOM · {m.room_published?'PUBLISHED':'PRIVATE'}</strong><div className="room-admin-fields"><input aria-label="Tournament room ID" value={tournamentRoomIds[m.id]||''} onChange={e=>setTournamentRoomIds({...tournamentRoomIds,[m.id]:e.target.value})} placeholder="Room ID"/><input aria-label="Tournament room password" value={tournamentRoomPasswords[m.id]||''} onChange={e=>setTournamentRoomPasswords({...tournamentRoomPasswords,[m.id]:e.target.value})} placeholder="Room password"/></div><label className="admin-check"><input type="checkbox" checked={tournamentRoomPublish[m.id]??m.room_published} onChange={e=>setTournamentRoomPublish({...tournamentRoomPublish,[m.id]:e.target.checked})}/> PUBLISH TO REGISTERED ENTRANTS</label><button className="button button-outline" disabled={busy||!tournamentRoomIds[m.id]||!tournamentRoomPasswords[m.id]} onClick={()=>void act({action:'set_tournament_room',tournamentId:selectedTournament,matchId:m.id,roomId:tournamentRoomIds[m.id]||'',roomPassword:tournamentRoomPasswords[m.id]||'',publishRoom:String(tournamentRoomPublish[m.id]??m.room_published)})}>SAVE ROOM ACCESS</button></div><div className="admin-actions">{!m.results_verified&&<button className="button button-outline" disabled={busy} onClick={()=>void act({action:'verify_tournament_match',tournamentId:selectedTournament,matchId:m.id})}>VERIFY RESULTS</button>}{m.results_verified&&!m.result_published&&<button className="button button-pink" disabled={busy} onClick={()=>void act({action:'publish_tournament_match',tournamentId:selectedTournament,matchId:m.id})}>PUBLISH STANDINGS</button>}</div></article>)}</div>
    </section>
    <section className="admin-tournament-section"><div className="eyebrow">03 / REGISTRATION DESK</div><h2>PLAYER <em>ENTRIES.</em></h2>
      {registrations.filter(r=>r.status==='pending'||r.status==='waitlisted').length===0?<EmptyPanel title="No pending registrations" detail="New competition entries awaiting review will appear here."/>:<div className="admin-queue">{registrations.filter(r=>r.status==='pending'||r.status==='waitlisted').map(r=><article className="admin-booking" key={r.id}><div className="admin-booking-head"><div><span className="tag tag-pink">{r.tournament_title}</span><h2>{r.team_name||r.display_name||r.free_fire_ign||'Player entry'}</h2></div><div className="admin-state">{r.status.toUpperCase()}</div></div><p className="public-meta">{r.free_fire_uid?'UID '+r.free_fire_uid:''}</p><p className="public-meta">CHECK-IN: {r.checked_in_at?'CONFIRMED':'NOT CHECKED IN'}</p><div className="admin-actions"><button className="button button-pink" disabled={busy} onClick={()=>void act({action:'approve_registration',registrationId:r.id})}>{r.status==='waitlisted'?'PROMOTE FROM WAITLIST':'APPROVE ENTRY'}</button><button className="button button-outline" disabled={busy} onClick={()=>void act({action:'reject_registration',registrationId:r.id})}>REJECT ENTRY</button></div></article>)}</div>}
    </section>
  </main>
}

function App() {
  return <div className="app-shell"><Header/><Routes>
    <Route path="/" element={<Home/>}/>
    <Route path="/tournaments/:slug" element={<TournamentDetailPage/>}/>
    <Route path="/tournaments" element={<ListingPage eyebrow="01 / COMPETITIVE" title="TOURNAMENT" description="Discover Free Fire competitions, registration windows, match schedules and verified standings." dataKey="tournaments"/>}/>
    <Route path="/matches" element={<ListingPage eyebrow="02 / LIVE OPERATIONS" title="MATCH" description="Follow upcoming fixtures, live match operations and published match results." dataKey="matches"/>}/>
    <Route path="/leaderboards" element={<ListingPage eyebrow="03 / PLAYER PERFORMANCE" title="LEADERBOARD" description="Official player rankings, team standings, kills and tournament points." dataKey="leaderboard"/>}/>
    <Route path="/teams" element={<ListingPage eyebrow="04 / COMMUNITY" title="TEAM" description="Meet the teams and players competing across the KTR Esports circuit." dataKey="teams"/>}/>
    <Route path="/login" element={<AuthPage/>}/>
    <Route path="/register" element={<AuthPage register/>}/>
    <Route path="/account" element={<AccountPage/>}/>
    <Route path="/account/profile" element={<ProfilePage/>}/>
    <Route path="/account/book" element={<BookMatchPage/>}/>
    <Route path="/account/bookings" element={<MyBookingsPage/>}/>
    <Route path="/account/teams" element={<AccountTeamsPage/>}/>
    <Route path="/account/tournaments" element={<MyTournamentsPage/>}/>
    <Route path="/account/notifications" element={<NotificationsPage/>}/>
    <Route path="/account/disputes" element={<TournamentDisputesPage/>}/>
    <Route path="/announcements" element={<AnnouncementsPage/>}/>
    <Route path="/admin/announcements" element={<AdminAnnouncementsPage/>}/>
    <Route path="/admin/audit" element={<AdminAuditPage/>}/>
    <Route path="/admin/roles" element={<AdminRolesPage/>}/>
    <Route path="/admin" element={<AdminPage/>}/>
    <Route path="/admin/tournaments" element={<AdminTournamentsPage/>}/>
    <Route path="*" element={<main className="inner-page"><div className="eyebrow">404 / OFF ROUTE</div><h1>PAGE NOT <em>FOUND.</em></h1><p className="inner-intro">This destination is not available.</p><Link to="/" className="button button-pink">RETURN HOME <ArrowRight size={16}/></Link></main>}/>
  </Routes><footer className="site-footer"><Link to="/" className="footer-brand">KTR<span>.</span> ESPORTS</Link><span>COMPETE WITH CHARACTER.</span><span>© 2027 KANTHARI GAMING</span></footer></div>
}
export default App