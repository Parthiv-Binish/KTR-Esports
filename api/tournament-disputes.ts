import { randomUUID } from 'node:crypto'
import { requireUser, json } from '../src/server/auth'

export default async function handler(request:Request):Promise<Response>{
  const user=await requireUser(request)
  if(!user)return json({error:'UNAUTHORIZED'},401)
  if(request.method==='GET'){
    const [disputes,eligible]=await Promise.all([
      user.sql`SELECT d.id,d.tournament_id,d.tournament_match_id,d.category,d.description,d.status,d.resolution,d.created_at,t.title AS tournament_title,m.title AS match_title
        FROM tournament_disputes d JOIN tournaments t ON t.id=d.tournament_id
        LEFT JOIN tournament_matches m ON m.id=d.tournament_match_id
        WHERE d.raised_by=${user.id} ORDER BY d.created_at DESC LIMIT 100`,
      user.sql`SELECT DISTINCT t.id,t.title,tm.id AS match_id,tm.title AS match_title
        FROM tournament_registrations r JOIN tournaments t ON t.id=r.tournament_id
        LEFT JOIN tournament_matches tm ON tm.tournament_id=t.id
        WHERE (r.player_id=${user.id} OR r.team_id IN (SELECT team_id FROM team_members WHERE user_id=${user.id}))
          AND r.status='approved' ORDER BY t.title,tm.scheduled_at`,
    ])
    return json({disputes,eligible})
  }
  if(request.method!=='POST')return json({error:'METHOD_NOT_ALLOWED'},405)
  let body:{tournamentId?:string;matchId?:string;category?:string;description?:string}
  try{body=await request.json() as typeof body}catch{return json({error:'INVALID_JSON'},400)}
  const tournamentId=body.tournamentId?.trim()
  const category=body.category?.toUpperCase()
  const description=body.description?.trim()
  if(!tournamentId||!['RESULT','PLAYER','NO_SHOW','OTHER'].includes(category||'')||!description||description.length>2000)return json({error:'INVALID_DISPUTE'},400)
  const participant=await user.sql`SELECT id FROM tournament_registrations WHERE tournament_id=${tournamentId} AND status='approved'
    AND (player_id=${user.id} OR team_id IN (SELECT team_id FROM team_members WHERE user_id=${user.id})) LIMIT 1`
  if(!participant[0])return json({error:'APPROVED_ENTRY_REQUIRED'},403)
  if(body.matchId){
    const match=await user.sql`SELECT id FROM tournament_matches WHERE id=${body.matchId} AND tournament_id=${tournamentId} LIMIT 1`
    if(!match[0])return json({error:'MATCH_NOT_FOUND'},404)
  }
  const id=randomUUID()
  await user.sql`INSERT INTO tournament_disputes(id,tournament_id,tournament_match_id,raised_by,category,description)
    VALUES(${id},${tournamentId},${body.matchId||null},${user.id},${category},${description})`
  await user.sql`INSERT INTO notifications(id,user_id,title,body,href)
    SELECT gen_random_uuid()::text,user_id,'New tournament dispute','A participant submitted a tournament dispute for review.','/admin/tournaments'
    FROM user_roles WHERE role IN ('admin','moderator','super_admin')`
  return json({disputeId:id,status:'open'},201)
}
