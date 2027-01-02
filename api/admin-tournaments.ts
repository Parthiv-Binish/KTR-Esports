import { randomUUID } from 'node:crypto'
import { requireUser, isAdmin, json } from '../src/server/auth'
import { encryptRoomCredential } from '../src/server/room-credentials'

export default async function handler(request: Request): Promise<Response> {
  const user = await requireUser(request)
  if (!user) return json({ error: 'UNAUTHORIZED' }, 401)
  if (!isAdmin(user)) return json({ error: 'FORBIDDEN' }, 403)

  if (request.method === 'GET') {
    const [tournaments, registrations, matches, rounds, scoringRules, players, disputes] = await Promise.all([
      user.sql`SELECT id,title,slug,description,mode,format,status,capacity,registered_count,require_approval,
        registration_open_at,registration_close_at,starts_at,rules_text,roster_locked,checkin_required,checkin_opens_at,checkin_closes_at,created_at
        FROM tournaments ORDER BY created_at DESC LIMIT 100`,
      user.sql`SELECT r.id,r.tournament_id,r.player_id,r.team_id,r.status,r.checked_in_at,r.created_at,
        t.title AS tournament_title,p.display_name,p.free_fire_ign,p.free_fire_uid,tm.name AS team_name
        FROM tournament_registrations r JOIN tournaments t ON t.id=r.tournament_id
        LEFT JOIN player_profiles p ON p.user_id=r.player_id
        LEFT JOIN teams tm ON tm.id=r.team_id
        ORDER BY CASE WHEN r.status='pending' THEN 0 ELSE 1 END,r.created_at ASC LIMIT 200`,
      user.sql`SELECT tm.id,tm.tournament_id,tm.round_id,tm.title,tm.scheduled_at,tm.map_name,tm.status,
        tm.results_verified,tm.result_published,tm.room_published,t.title AS tournament_title,t.mode AS mode,tm.team_one_id,tm.team_two_id,tm.team_one_score,tm.team_two_score,tm.winner_team_id
        FROM tournament_matches tm JOIN tournaments t ON t.id=tm.tournament_id
        ORDER BY tm.scheduled_at DESC NULLS LAST LIMIT 200`,
      user.sql`SELECT id,tournament_id,name,order_no,status FROM tournament_rounds ORDER BY tournament_id,order_no`,
      user.sql`SELECT DISTINCT ON (tournament_id) tournament_id,version,kill_points,placement_points
        FROM scoring_rules WHERE active=true ORDER BY tournament_id,version DESC`,
      user.sql`SELECT DISTINCT p.user_id,p.display_name,p.free_fire_ign,p.free_fire_uid,r.tournament_id
        FROM tournament_registrations r
        JOIN player_profiles p ON p.user_id=r.player_id OR p.user_id IN (SELECT user_id FROM team_members WHERE team_id=r.team_id)
        WHERE r.status='approved' ORDER BY r.tournament_id,p.display_name`,
      user.sql`SELECT d.id,d.tournament_id,d.tournament_match_id,d.raised_by,d.category,d.description,d.status,d.resolution,d.created_at,t.title AS tournament_title,p.display_name AS reporter_name
        FROM tournament_disputes d JOIN tournaments t ON t.id=d.tournament_id LEFT JOIN player_profiles p ON p.user_id=d.raised_by
        ORDER BY CASE WHEN d.status='open' THEN 0 WHEN d.status='under_review' THEN 1 ELSE 2 END,d.created_at DESC LIMIT 200`,
    ])
    return json({ tournaments, registrations, matches, rounds, scoringRules, players, disputes })
  }

  if (request.method === 'POST') {
    let body: { title?:string; slug?:string; description?:string; mode?:string; format?:string; capacity?:number; requireApproval?:boolean; registrationOpenAt?:string; registrationCloseAt?:string; startsAt?:string; rules?:string; checkinRequired?:boolean; checkinOpenAt?:string; checkinCloseAt?:string }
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
        registration_open_at,registration_close_at,starts_at,rules_text,checkin_required,checkin_opens_at,checkin_closes_at,created_by)
        VALUES(${id},${title},${slug},${body.description?.trim().slice(0,2000)||null},${mode}::tournament_mode,${format}::tournament_format,
          'draft',${capacity},0,${body.requireApproval??true},${body.registrationOpenAt||null},${body.registrationCloseAt||null},
          ${body.startsAt||null},${body.rules?.trim().slice(0,5000)||null},${body.checkinRequired??false},${body.checkinOpenAt||null},${body.checkinCloseAt||null},${user.id})`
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

  if(action==='lock_roster'||action==='unlock_roster'){
    if(!tournamentId)return json({error:'TOURNAMENT_REQUIRED'},400)
    const locked=action==='lock_roster'
    const rows=await user.sql`UPDATE tournaments SET roster_locked=${locked},updated_at=now() WHERE id=${tournamentId} RETURNING id`
    if(!rows[0])return json({error:'TOURNAMENT_NOT_FOUND'},404)
    await user.sql`INSERT INTO admin_audit_logs(id,actor_user_id,action,resource_type,resource_id,after_data)
      VALUES(${randomUUID()},${user.id},${action},'tournament',${tournamentId},${JSON.stringify({rosterLocked:locked})})`
    return json({ok:true,rosterLocked:locked})
  }

  if(action==='set_checkin'){
    if(!tournamentId)return json({error:'TOURNAMENT_REQUIRED'},400)
    const open=(body as typeof body & {checkinOpenAt?:string}).checkinOpenAt||null
    const close=(body as typeof body & {checkinCloseAt?:string}).checkinCloseAt||null
    if(open&&close&&new Date(close)<=new Date(open))return json({error:'INVALID_CHECKIN_WINDOW'},400)
    const rows=await user.sql`UPDATE tournaments SET checkin_required=true,checkin_opens_at=${open},checkin_closes_at=${close},updated_at=now()
      WHERE id=${tournamentId} RETURNING id`
    if(!rows[0])return json({error:'TOURNAMENT_NOT_FOUND'},404)
    return json({ok:true})
  }

  if(action==='review_dispute'||action==='resolve_dispute'||action==='reject_dispute'){
    const disputeId=(body as typeof body & {disputeId?:string}).disputeId?.trim()
    const resolution=(body as typeof body & {resolution?:string}).resolution?.trim().slice(0,2000)||null
    if(!disputeId)return json({error:'DISPUTE_REQUIRED'},400)
    const status=action==='review_dispute'?'under_review':action==='resolve_dispute'?'resolved':'rejected'
    const rows=await user.sql`UPDATE tournament_disputes SET status=${status},resolution=${resolution},
      resolved_by=${status==='under_review'?null:user.id},resolved_at=${status==='under_review'?null:new Date().toISOString()}
      WHERE id=${disputeId} AND status IN ('open','under_review') RETURNING id,tournament_id,raised_by`
    if(!rows[0])return json({error:'DISPUTE_NOT_OPEN'},409)
    if(status!=='under_review')await user.sql`INSERT INTO notifications(id,user_id,title,body,href)
      VALUES(${randomUUID()},${rows[0].raised_by},'Tournament dispute updated',${resolution||'The KTR team updated your tournament dispute.'},'/account/tournaments')`
    await user.sql`INSERT INTO admin_audit_logs(id,actor_user_id,action,resource_type,resource_id,after_data,reason)
      VALUES(${randomUUID()},${user.id},${action},'tournament_dispute',${disputeId},${JSON.stringify({status,resolution})},${body.reason||null})`
    return json({ok:true,status})
  }

  if(['publish','close','archive'].includes(action)){
    if(!tournamentId)return json({error:'TOURNAMENT_REQUIRED'},400)
    const status=action==='publish'?'published':action==='close'?'registration_closed':'archived'
    const rows=await user.sql`UPDATE tournaments SET status=${status}::tournament_status,updated_at=now()
      WHERE id=${tournamentId} RETURNING id,status`
    if(!rows[0])return json({error:'TOURNAMENT_NOT_FOUND'},404)
    await user.sql`INSERT INTO admin_audit_logs(id,actor_user_id,action,resource_type,resource_id,after_data,reason)
      VALUES(${randomUUID()},${user.id},${action},'tournament',${tournamentId},${JSON.stringify({status})},${body.reason||null})`
    if(action==='publish')await user.sql`INSERT INTO notifications(id,user_id,title,body,href)
      SELECT gen_random_uuid()::text,r.player_id,'Tournament registration is open','A KTR tournament is now open for registration. Explore the tournament hub.','/tournaments'
      FROM tournament_registrations r WHERE r.tournament_id=${tournamentId} AND r.player_id IS NOT NULL AND r.status='approved'`
    return json({ok:true,status})
  }

  if(action==='approve_registration'||action==='reject_registration'){
    const registrationId=body.registrationId?.trim()
    if(!registrationId)return json({error:'REGISTRATION_REQUIRED'},400)
    const current=await user.sql`SELECT id,tournament_id,status FROM tournament_registrations WHERE id=${registrationId} LIMIT 1`
    if(!current[0]||!['pending','waitlisted'].includes(String(current[0].status)))return json({error:'REGISTRATION_NOT_REVIEWABLE'},409)
    const status=action==='approve_registration'?'approved':'rejected'
    const rows = status==='approved'&&current[0].status==='waitlisted'
      ? await user.sql`WITH candidate AS (
          SELECT id,tournament_id FROM tournament_registrations WHERE id=${registrationId} AND status='waitlisted' FOR UPDATE
        ), slot AS (
          UPDATE tournaments t SET registered_count=registered_count+1,updated_at=now()
          FROM candidate c WHERE t.id=c.tournament_id AND t.registered_count<t.capacity AND t.roster_locked=false RETURNING t.id
        )
        UPDATE tournament_registrations r SET status='approved'
        FROM candidate c,slot s WHERE r.id=c.id AND r.status='waitlisted' RETURNING r.id,r.tournament_id`
      : await user.sql`UPDATE tournament_registrations SET status=${status}::registration_status
        WHERE id=${registrationId} AND status=${current[0].status} RETURNING id,tournament_id`
    if(!rows[0])return json({error:current[0].status==='waitlisted'&&status==='approved'?'TOURNAMENT_FULL':'REGISTRATION_CHANGED_REFRESH_REQUIRED'},409)
    if(status==='rejected'&&current[0].status==='pending')await user.sql`UPDATE tournaments SET registered_count=GREATEST(registered_count-1,0),updated_at=now() WHERE id=${rows[0].tournament_id}`
    await user.sql`INSERT INTO notifications(id,user_id,title,body,href)
      SELECT gen_random_uuid()::text,r.player_id,${status==='approved'?'Tournament entry approved':'Tournament entry declined'},
        ${status==='approved'?'Your tournament registration has been approved.':'Your tournament registration was not approved.'},'/account/tournaments'
      FROM tournament_registrations r WHERE r.id=${registrationId} AND r.player_id IS NOT NULL
      UNION ALL
      SELECT gen_random_uuid()::text,tm.user_id,${status==='approved'?'Tournament entry approved':'Tournament entry declined'},
        ${status==='approved'?'Your team tournament registration has been approved.':'Your team tournament registration was not approved.'},'/account/tournaments'
      FROM tournament_registrations r JOIN team_members tm ON tm.team_id=r.team_id WHERE r.id=${registrationId} AND r.team_id IS NOT NULL`
    await user.sql`INSERT INTO admin_audit_logs(id,actor_user_id,action,resource_type,resource_id,before_data,after_data,reason)
      VALUES(${randomUUID()},${user.id},${action},'tournament_registration',${registrationId},${JSON.stringify({status:current[0].status})},${JSON.stringify({status})},${body.reason||null})`
    return json({ok:true,status})
  }

  if(action==='create_round'){
    if(!tournamentId||!body.roundName?.trim()||!Number.isInteger(Number(body.roundNumber))||Number(body.roundNumber)<1)return json({error:'INVALID_ROUND'},400)
    const id=randomUUID()
    await user.sql`INSERT INTO tournament_rounds(id,tournament_id,name,order_no,status)
      VALUES(${id},${tournamentId},${body.roundName.trim().slice(0,80)},${Number(body.roundNumber)},'upcoming')`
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

  if(action==='save_scoring_rules'){
    if(!tournamentId)return json({error:'TOURNAMENT_REQUIRED'},400)
    let placementPoints:Record<string,number>
    try{placementPoints=JSON.parse((body as typeof body & {placementPoints?:string}).placementPoints||'{}') as Record<string,number>}catch{return json({error:'INVALID_PLACEMENT_POINTS'},400)}
    const killPoints=Number((body as typeof body & {killPoints?:number}).killPoints??1)
    if(!Number.isInteger(killPoints)||killPoints<0||killPoints>100)return json({error:'INVALID_KILL_POINTS'},400)
    if(Object.entries(placementPoints).some(([rank,points])=>!/^\\d+$/.test(rank)||!Number.isInteger(points)||points<0||points>1000))return json({error:'INVALID_PLACEMENT_POINTS'},400)
    const previous=await user.sql`SELECT COALESCE(MAX(version),0)::int AS version FROM scoring_rules WHERE tournament_id=${tournamentId}`
    const version=Number(previous[0]?.version||0)+1
    await user.sql.transaction([
      user.sql`UPDATE scoring_rules SET active=false WHERE tournament_id=${tournamentId}`,
      user.sql`INSERT INTO scoring_rules(id,tournament_id,version,kill_points,placement_points,config,active)
        VALUES(${randomUUID()},${tournamentId},${version},${killPoints},${JSON.stringify(placementPoints)}::jsonb,
          ${JSON.stringify({configuredBy:user.id})}::jsonb,true)`,
      user.sql`INSERT INTO admin_audit_logs(id,actor_user_id,action,resource_type,resource_id,after_data,reason)
        VALUES(${randomUUID()},${user.id},'save_scoring_rules','tournament',${tournamentId},${JSON.stringify({version,killPoints,placementPoints})},${body.reason||null})`,
    ])
    return json({ok:true,version})
  }

  if(action==='save_team_stats'){
    const matchId=(body as typeof body & {matchId?:string}).matchId?.trim()
    const teamId=(body as typeof body & {teamId?:string}).teamId?.trim()
    const kills=Number((body as typeof body & {kills?:number}).kills)
    const placement=Number((body as typeof body & {placement?:number}).placement)
    if(!tournamentId||!matchId||!teamId||!Number.isInteger(kills)||kills<0||kills>999||!Number.isInteger(placement)||placement<1||placement>100)return json({error:'INVALID_TEAM_STATS'},400)
    const match=await user.sql`SELECT id FROM tournament_matches WHERE id=${matchId} AND tournament_id=${tournamentId} LIMIT 1`
    if(!match[0])return json({error:'TOURNAMENT_MATCH_NOT_FOUND'},404)
    const entrant=await user.sql`SELECT team_id FROM tournament_registrations WHERE tournament_id=${tournamentId} AND team_id=${teamId} AND status='approved' LIMIT 1`
    if(!entrant[0])return json({error:'TEAM_NOT_APPROVED_ENTRANT'},403)
    const rules=await user.sql`SELECT kill_points,placement_points FROM scoring_rules WHERE tournament_id=${tournamentId} AND active=true ORDER BY version DESC LIMIT 1`
    if(!rules[0])return json({error:'SCORING_RULES_REQUIRED'},409)
    const placementMap=(rules[0].placement_points||{}) as Record<string,number>
    const killPoints=kills*Number(rules[0].kill_points)
    const placementPoints=Number(placementMap[String(placement)]||0)
    const totalPoints=killPoints+placementPoints
    await user.sql`INSERT INTO match_team_results(id,tournament_match_id,team_id,placement,kills,placement_points,kill_points,total_points,entered_by,verified)
      VALUES(${randomUUID()},${matchId},${teamId},${placement},${kills},${placementPoints},${killPoints},${totalPoints},${user.id},false)
      ON CONFLICT(tournament_match_id,team_id) DO UPDATE SET placement=EXCLUDED.placement,kills=EXCLUDED.kills,
        placement_points=EXCLUDED.placement_points,kill_points=EXCLUDED.kill_points,total_points=EXCLUDED.total_points,
        entered_by=EXCLUDED.entered_by,verified=false`
    await user.sql`UPDATE tournament_matches SET results_verified=false,results_verified_by=null,results_verified_at=null,result_published=false,status='completed' WHERE id=${matchId}`
    await user.sql`INSERT INTO admin_audit_logs(id,actor_user_id,action,resource_type,resource_id,after_data,reason)
      VALUES(${randomUUID()},${user.id},'save_team_stats','tournament_match',${matchId},${JSON.stringify({teamId,kills,placement,killPoints,placementPoints,totalPoints})},${body.reason||null})`
    return json({ok:true,killPoints,placementPoints,totalPoints})
  }

  if(action==='save_player_stats'){
    const matchId=(body as typeof body & {matchId?:string}).matchId?.trim()
    const playerId=(body as typeof body & {playerId?:string}).playerId?.trim()
    const kills=Number((body as typeof body & {kills?:number}).kills)
    const placement=Number((body as typeof body & {placement?:number}).placement)
    const notes=(body as typeof body & {notes?:string}).notes?.trim().slice(0,500)||null
    if(!tournamentId||!matchId||!playerId||!Number.isInteger(kills)||kills<0||kills>99||!Number.isInteger(placement)||placement<1||placement>100)return json({error:'INVALID_PLAYER_STATS'},400)
    const match=await user.sql`SELECT id FROM tournament_matches WHERE id=${matchId} AND tournament_id=${tournamentId} LIMIT 1`
    if(!match[0])return json({error:'TOURNAMENT_MATCH_NOT_FOUND'},404)
    const rules=await user.sql`SELECT kill_points,placement_points FROM scoring_rules WHERE tournament_id=${tournamentId} AND active=true ORDER BY version DESC LIMIT 1`
    if(!rules[0])return json({error:'SCORING_RULES_REQUIRED'},409)
    const placementMap=(rules[0].placement_points||{}) as Record<string,number>
    const killPoints=kills*Number(rules[0].kill_points)
    const placementPoints=Number(placementMap[String(placement)]||0)
    const totalPoints=killPoints+placementPoints
    await user.sql`INSERT INTO match_player_stats(id,tournament_match_id,player_id,kills,placement,placement_points,kill_points,total_points,notes,entered_by,verified)
      VALUES(${randomUUID()},${matchId},${playerId},${kills},${placement},${placementPoints},${killPoints},${totalPoints},${notes},${user.id},false)
      ON CONFLICT(tournament_match_id,player_id) DO UPDATE SET kills=EXCLUDED.kills,placement=EXCLUDED.placement,
        placement_points=EXCLUDED.placement_points,kill_points=EXCLUDED.kill_points,total_points=EXCLUDED.total_points,
        notes=EXCLUDED.notes,entered_by=EXCLUDED.entered_by,verified=false,created_at=now()`
    await user.sql`UPDATE tournament_matches SET results_verified=false,results_verified_by=null,results_verified_at=null,result_published=false,status='completed' WHERE id=${matchId}`
    await user.sql`INSERT INTO admin_audit_logs(id,actor_user_id,action,resource_type,resource_id,after_data,reason)
      VALUES(${randomUUID()},${user.id},'save_player_stats','tournament_match',${matchId},${JSON.stringify({playerId,kills,placement,killPoints,placementPoints,totalPoints})},${body.reason||null})`
    return json({ok:true,killPoints,placementPoints,totalPoints})
  }

  if(action==='save_cs_result'){
    const matchId=(body as typeof body & {matchId?:string}).matchId?.trim()
    const teamOneId=(body as typeof body & {teamOneId?:string}).teamOneId?.trim()
    const teamTwoId=(body as typeof body & {teamTwoId?:string}).teamTwoId?.trim()
    const scoreOne=Number((body as typeof body & {teamOneScore?:number}).teamOneScore)
    const scoreTwo=Number((body as typeof body & {teamTwoScore?:number}).teamTwoScore)
    const winnerId=(body as typeof body & {winnerTeamId?:string}).winnerTeamId?.trim()||null
    const seriesNotes=(body as typeof body & {seriesNotes?:string}).seriesNotes?.trim().slice(0,1000)||null
    if(!tournamentId||!matchId||!teamOneId||!teamTwoId||teamOneId===teamTwoId||!Number.isInteger(scoreOne)||!Number.isInteger(scoreTwo)||scoreOne<0||scoreTwo<0||scoreOne>99||scoreTwo>99)return json({error:'INVALID_CS_RESULT'},400)
    if(scoreOne===scoreTwo&&winnerId)return json({error:'DRAW_CANNOT_HAVE_WINNER'},400)
    if(scoreOne>scoreTwo&&winnerId!==teamOneId)return json({error:'WINNER_SCORE_MISMATCH'},400)
    if(scoreTwo>scoreOne&&winnerId!==teamTwoId)return json({error:'WINNER_SCORE_MISMATCH'},400)
    const match=await user.sql`SELECT tm.id,t.mode FROM tournament_matches tm JOIN tournaments t ON t.id=tm.tournament_id
      WHERE tm.id=${matchId} AND tm.tournament_id=${tournamentId} LIMIT 1`
    if(!match[0]||match[0].mode!=='cs')return json({error:'CLASH_SQUAD_MATCH_NOT_FOUND'},404)
    const teams=await user.sql`SELECT count(DISTINCT team_id)::int AS total FROM tournament_registrations
      WHERE tournament_id=${tournamentId} AND status='approved' AND team_id IN (${teamOneId},${teamTwoId})`
    if(Number(teams[0]?.total)!==2)return json({error:'TEAMS_MUST_BE_APPROVED_ENTRANTS'},409)
    await user.sql`UPDATE tournament_matches SET team_one_id=${teamOneId},team_two_id=${teamTwoId},
      team_one_score=${scoreOne},team_two_score=${scoreTwo},winner_team_id=${winnerId},series_notes=${seriesNotes},
      status='completed',results_verified=false,results_verified_by=null,results_verified_at=null,result_published=false
      WHERE id=${matchId}`
    await user.sql`INSERT INTO admin_audit_logs(id,actor_user_id,action,resource_type,resource_id,after_data,reason)
      VALUES(${randomUUID()},${user.id},'save_cs_result','tournament_match',${matchId},${JSON.stringify({teamOneId,teamTwoId,scoreOne,scoreTwo,winnerId,seriesNotes})},${body.reason||null})`
    return json({ok:true})
  }

  if(action==='verify_tournament_match'){
    const matchId=(body as typeof body & {matchId?:string}).matchId?.trim()
    if(!tournamentId||!matchId)return json({error:'MATCH_REQUIRED'},400)
    const matchCheck=await user.sql`SELECT id FROM tournament_matches WHERE id=${matchId} AND tournament_id=${tournamentId} LIMIT 1`
    if(!matchCheck[0])return json({error:'TOURNAMENT_MATCH_NOT_FOUND'},404)
    const matchMode=await user.sql`SELECT t.mode,tm.team_one_id,tm.team_two_id,tm.team_one_score,tm.team_two_score
      FROM tournament_matches tm JOIN tournaments t ON t.id=tm.tournament_id
      WHERE tm.id=${matchId} AND tm.tournament_id=${tournamentId} LIMIT 1`
    if(!matchMode[0])return json({error:'TOURNAMENT_MATCH_NOT_FOUND'},404)
    if(matchMode[0].mode==='cs'){
      if(!matchMode[0].team_one_id||!matchMode[0].team_two_id||matchMode[0].team_one_score===null||matchMode[0].team_two_score===null)return json({error:'CS_RESULT_REQUIRED'},409)
    }else{
      const stats=await user.sql`SELECT
        (SELECT count(*) FROM match_player_stats WHERE tournament_match_id=${matchId})+
        (SELECT count(*) FROM match_team_results WHERE tournament_match_id=${matchId}) AS total`
      if(!stats[0]||Number(stats[0].total)===0)return json({error:'MATCH_STATS_REQUIRED'},409)
    }
    await user.sql.transaction([
      user.sql`UPDATE match_player_stats SET verified=true WHERE tournament_match_id=${matchId}`,
      user.sql`UPDATE match_team_results SET verified=true WHERE tournament_match_id=${matchId}`,
      user.sql`UPDATE tournament_matches SET results_verified=true,results_verified_by=${user.id},results_verified_at=now(),result_published=false,status='completed'
        WHERE id=${matchId} AND tournament_id=${tournamentId}`,
      user.sql`INSERT INTO admin_audit_logs(id,actor_user_id,action,resource_type,resource_id,after_data,reason)
        VALUES(${randomUUID()},${user.id},'verify_tournament_match','tournament_match',${matchId},${JSON.stringify({verified:true})},${body.reason||null})`,
    ])
    return json({ok:true,verified:true})
  }

  if(action==='set_tournament_room'){
    const matchId=(body as typeof body & {matchId?:string}).matchId?.trim()
    const roomId=(body as typeof body & {roomId?:string}).roomId?.trim()
    const roomPassword=(body as typeof body & {roomPassword?:string}).roomPassword?.trim()
    const publish=(body as typeof body & {publishRoom?:boolean}).publishRoom===true
    if(!tournamentId||!matchId||!roomId||!roomPassword||roomId.length>80||roomPassword.length>80)return json({error:'INVALID_ROOM_CREDENTIALS'},400)
    const match=await user.sql`SELECT id FROM tournament_matches WHERE id=${matchId} AND tournament_id=${tournamentId} LIMIT 1`
    if(!match[0])return json({error:'TOURNAMENT_MATCH_NOT_FOUND'},404)
    await user.sql`UPDATE tournament_matches SET room_id=${encryptRoomCredential(roomId)},room_password=${encryptRoomCredential(roomPassword)},room_published=${publish} WHERE id=${matchId}`
    if(publish)await user.sql`INSERT INTO notifications(id,user_id,title,body,href)
      SELECT gen_random_uuid()::text,r.player_id,'Tournament room access is ready','The tournament room details have been published. Open your tournament registrations.','/account/tournaments'
      FROM tournament_registrations r WHERE r.tournament_id=${tournamentId} AND r.player_id IS NOT NULL AND r.status='approved'
      UNION ALL
      SELECT gen_random_uuid()::text,tm.user_id,'Tournament room access is ready','The tournament room details have been published. Open your tournament registrations.','/account/tournaments'
      FROM tournament_registrations r JOIN team_members tm ON tm.team_id=r.team_id WHERE r.tournament_id=${tournamentId} AND r.team_id IS NOT NULL AND r.status='approved'`
    await user.sql`INSERT INTO admin_audit_logs(id,actor_user_id,action,resource_type,resource_id,after_data)
      VALUES(${randomUUID()},${user.id},'set_tournament_room','tournament_match',${matchId},${JSON.stringify({published:publish})})`
    return json({ok:true,roomPublished:publish})
  }

  if(action==='publish_tournament_match'){
    const matchId=(body as typeof body & {matchId?:string}).matchId?.trim()
    if(!tournamentId||!matchId)return json({error:'MATCH_REQUIRED'},400)
    const rows=await user.sql`UPDATE tournament_matches SET result_published=true
      WHERE id=${matchId} AND tournament_id=${tournamentId} AND results_verified=true RETURNING id`
    if(!rows[0])return json({error:'MATCH_MUST_BE_VERIFIED'},409)
    await user.sql`INSERT INTO admin_audit_logs(id,actor_user_id,action,resource_type,resource_id,after_data,reason)
      VALUES(${randomUUID()},${user.id},'publish_tournament_match','tournament_match',${matchId},${JSON.stringify({published:true})},${body.reason||null})`
    await user.sql`INSERT INTO notifications(id,user_id,title,body,href)
      SELECT gen_random_uuid()::text,r.player_id,'Tournament results published','Verified match standings have been published.','/account/tournaments'
      FROM tournament_registrations r WHERE r.tournament_id=${tournamentId} AND r.player_id IS NOT NULL AND r.status='approved'
      UNION ALL
      SELECT gen_random_uuid()::text,tm.user_id,'Tournament results published','Verified match standings have been published.','/account/tournaments'
      FROM tournament_registrations r JOIN team_members tm ON tm.team_id=r.team_id WHERE r.tournament_id=${tournamentId} AND r.team_id IS NOT NULL AND r.status='approved'`
    return json({ok:true,published:true})
  }

  return json({error:'UNSUPPORTED_ACTION'},400)
}
