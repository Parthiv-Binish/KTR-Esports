import { randomUUID } from 'node:crypto'
import { requireUser, isAdmin, json } from '../src/server/auth'

export default async function handler(request: Request): Promise<Response> {
  const user = await requireUser(request)
  if (!user) return json({ error: 'UNAUTHORIZED' }, 401)
  if (!isAdmin(user)) return json({ error: 'FORBIDDEN' }, 403)

  if (request.method === 'GET') {
    const [tournaments, registrations] = await Promise.all([
      user.sql`SELECT id,title,slug,description,mode,format,status,capacity,registered_count,require_approval,
        registration_open_at,registration_close_at,starts_at,rules_text,created_at
        FROM tournaments ORDER BY created_at DESC LIMIT 100`,
      user.sql`SELECT r.id,r.tournament_id,r.player_id,r.team_id,r.status,r.created_at,
        t.title AS tournament_title,p.display_name,p.free_fire_ign,p.free_fire_uid,tm.name AS team_name
        FROM tournament_registrations r JOIN tournaments t ON t.id=r.tournament_id
        LEFT JOIN player_profiles p ON p.user_id=r.player_id
        LEFT JOIN teams tm ON tm.id=r.team_id
        ORDER BY CASE WHEN r.status='pending' THEN 0 ELSE 1 END,r.created_at ASC LIMIT 200`,
    ])
    return json({ tournaments, registrations })
  }

  if (request.method === 'POST') {
    let body: { title?:string; slug?:string; description?:string; mode?:string; format?:string; capacity?:number; requireApproval?:boolean; registrationOpenAt?:string; registrationCloseAt?:string; startsAt?:string; rules?:string }
    try { body = await request.json() as typeof body } catch { return json({ error: 'INVALID_JSON' },400) }
    const title=body.title?.trim()
    const slug=(body.slug?.trim()||title?.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/(^-|-$)/g,'')||'').slice(0,90)
    const mode=body.mode?.toLowerCase()||'br'
    const format=body.format?.toLowerCase()||'squad'
    const capacity=Number(body.capacity||48)
    if(!title||title.length>120||!slug||!['br','cs'].includes(mode)||!['solo','duo','squad','team'].includes(format)||!Number.isInteger(capacity)||capacity<1||capacity>1000) return json({error:'INVALID_TOURNAMENT'},400)
    const id=randomUUID()
    try{
      await user.sql`INSERT INTO tournaments(id,title,slug,description,mode,format,status,capacity,registered_count,require_approval,
        registration_open_at,registration_close_at,starts_at,rules_text,created_by)
        VALUES(${id},${title},${slug},${body.description?.trim().slice(0,2000)||null},${mode}::tournament_mode,${format}::tournament_format,
          'draft',${capacity},0,${body.requireApproval??true},${body.registrationOpenAt||null},${body.registrationCloseAt||null},
          ${body.startsAt||null},${body.rules?.trim().slice(0,5000)||null},${user.id})`
      await user.sql`INSERT INTO admin_audit_logs(id,actor_user_id,action,resource_type,resource_id,after_data)
        VALUES(${randomUUID()},${user.id},'create_tournament','tournament',${id},${JSON.stringify({title,slug,mode,format,capacity})})`
      return json({tournamentId:id},201)
    }catch{return json({error:'TOURNAMENT_CREATE_FAILED',message:'Check the slug and registration dates.'},409)}
  }

  if (request.method !== 'PATCH') return json({ error: 'METHOD_NOT_ALLOWED' },405)
  let body: { action?:string; tournamentId?:string; registrationId?:string; roundName?:string; roundNumber?:number; matchTitle?:string; roundId?:string; scheduledAt?:string; mapName?:string; reason?:string }
  try { body = await request.json() as typeof body } catch { return json({ error: 'INVALID_JSON' },400) }
  const action=body.action
  const tournamentId=body.tournamentId?.trim()
  if(!action) return json({error:'ACTION_REQUIRED'},400)

  if(['publish','close','archive'].includes(action)){
    if(!tournamentId)return json({error:'TOURNAMENT_REQUIRED'},400)
    const status=action==='publish'?'published':action==='close'?'registration_closed':'archived'
    const rows=await user.sql`UPDATE tournaments SET status=${status}::tournament_status,updated_at=now()
      WHERE id=${tournamentId} RETURNING id,status`
    if(!rows[0])return json({error:'TOURNAMENT_NOT_FOUND'},404)
    await user.sql`INSERT INTO admin_audit_logs(id,actor_user_id,action,resource_type,resource_id,after_data,reason)
      VALUES(${randomUUID()},${user.id},${action},'tournament',${tournamentId},${JSON.stringify({status})},${body.reason||null})`
    return json({ok:true,status})
  }

  if(action==='approve_registration'||action==='reject_registration'){
    const registrationId=body.registrationId?.trim()
    if(!registrationId)return json({error:'REGISTRATION_REQUIRED'},400)
    const status=action==='approve_registration'?'approved':'rejected'
    const rows=await user.sql`UPDATE tournament_registrations SET status=${status}::registration_status
      WHERE id=${registrationId} AND status='pending' RETURNING id,tournament_id`
    if(!rows[0])return json({error:'PENDING_REGISTRATION_NOT_FOUND'},409)
    if(status==='rejected')await user.sql`UPDATE tournaments SET registered_count=GREATEST(registered_count-1,0),updated_at=now() WHERE id=${rows[0].tournament_id}`
    await user.sql`INSERT INTO admin_audit_logs(id,actor_user_id,action,resource_type,resource_id,after_data,reason)
      VALUES(${randomUUID()},${user.id},${action},'tournament_registration',${registrationId},${JSON.stringify({status})},${body.reason||null})`
    return json({ok:true,status})
  }

  if(action==='create_round'){
    if(!tournamentId||!body.roundName?.trim()||!Number.isInteger(body.roundNumber)||Number(body.roundNumber)<1)return json({error:'INVALID_ROUND'},400)
    const id=randomUUID()
    await user.sql`INSERT INTO tournament_rounds(id,tournament_id,name,order_no,status)
      VALUES(${id},${tournamentId},${body.roundName.trim().slice(0,80)},${body.roundNumber},'upcoming')`
    await user.sql`INSERT INTO admin_audit_logs(id,actor_user_id,action,resource_type,resource_id,after_data)
      VALUES(${randomUUID()},${user.id},'create_round','tournament_round',${id},${JSON.stringify({tournamentId,name:body.roundName,order:body.roundNumber})})`
    return json({roundId:id},201)
  }

  if(action==='create_match'){
    if(!tournamentId||!body.matchTitle?.trim())return json({error:'INVALID_MATCH'},400)
    const id=randomUUID()
    await user.sql`INSERT INTO tournament_matches(id,tournament_id,round_id,title,scheduled_at,map_name,status)
      VALUES(${id},${tournamentId},${body.roundId||null},${body.matchTitle.trim().slice(0,120)},${body.scheduledAt||null},${body.mapName?.trim().slice(0,80)||null},'upcoming')`
    await user.sql`INSERT INTO admin_audit_logs(id,actor_user_id,action,resource_type,resource_id,after_data)
      VALUES(${randomUUID()},${user.id},'create_tournament_match','tournament_match',${id},${JSON.stringify({tournamentId,title:body.matchTitle,roundId:body.roundId||null})})`
    return json({matchId:id},201)
  }

  return json({error:'UNSUPPORTED_ACTION'},400)
}
