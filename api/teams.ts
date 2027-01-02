import { randomUUID } from 'node:crypto'
import { requireUser, json } from '../src/server/auth'

export default async function handler(request: Request): Promise<Response> {
  const user=await requireUser(request)
  if(!user)return json({error:'UNAUTHORIZED'},401)

  if(request.method==='GET'){
    const [teams,invitations]=await Promise.all([
      user.sql`SELECT t.id,t.name,t.tag,t.description,t.captain_user_id,
        COUNT(tm.user_id)::int AS member_count,
        json_agg(json_build_object('user_id',tm.user_id,'display_name',p.display_name,'role',tm.role) ORDER BY tm.joined_at) AS members,
        bool_or(tm.user_id=${user.id} AND tm.role='captain') AS is_captain
        FROM teams t JOIN team_members tm ON tm.team_id=t.id
        LEFT JOIN player_profiles p ON p.user_id=tm.user_id
        WHERE t.id IN (SELECT team_id FROM team_members WHERE user_id=${user.id})
        GROUP BY t.id ORDER BY t.name`,
      user.sql`SELECT i.id,i.team_id,i.status,i.created_at,t.name AS team_name,p.display_name AS inviter_name
        FROM team_invitations i JOIN teams t ON t.id=i.team_id
        LEFT JOIN player_profiles p ON p.user_id=i.inviter_user_id
        WHERE i.invitee_user_id=${user.id} AND i.status='pending'
        ORDER BY i.created_at DESC`,
    ])
    return json({teams,invitations})
  }
  if(request.method!=='POST')return json({error:'METHOD_NOT_ALLOWED'},405)
  let body:{action?:string;name?:string;tag?:string;description?:string;teamId?:string;freeFireUid?:string;invitationId?:string;memberId?:string}
  try{body=await request.json() as typeof body}catch{return json({error:'INVALID_JSON'},400)}

  if(body.action==='create'){
    const name=body.name?.trim()
    const tag=body.tag?.trim().toUpperCase()||null
    if(!name||name.length<2||name.length>40|| (tag&&tag.length>6))return json({error:'INVALID_TEAM'},400)
    const id=randomUUID()
    try{
      await user.sql.transaction([
        user.sql`INSERT INTO teams(id,name,tag,description,captain_user_id) VALUES(${id},${name},${tag},${body.description?.trim().slice(0,500)||null},${user.id})`,
        user.sql`INSERT INTO team_members(team_id,user_id,role) VALUES(${id},${user.id},'captain')`,
      ])
      return json({teamId:id},201)
    }catch{return json({error:'TEAM_CREATE_FAILED',message:'Team name or tag may already be in use.'},409)}
  }

  if(body.action==='invite'){
    const teamId=body.teamId?.trim()
    const uid=body.freeFireUid?.trim()
    if(!teamId||!uid)return json({error:'TEAM_AND_UID_REQUIRED'},400)
    const teamRows=await user.sql`SELECT id FROM teams WHERE id=${teamId} AND captain_user_id=${user.id} LIMIT 1`
    if(!teamRows[0])return json({error:'TEAM_CAPTAIN_REQUIRED'},403)
    const locked=await user.sql`SELECT 1 FROM tournament_registrations r JOIN tournaments t ON t.id=r.tournament_id
      WHERE r.team_id=${teamId} AND r.status IN ('pending','approved') AND t.roster_locked=true LIMIT 1`
    if(locked[0])return json({error:'ROSTER_LOCKED',message:'This team is locked for an active tournament.'},409)
    const target=await user.sql`SELECT user_id FROM player_profiles WHERE free_fire_uid=${uid} LIMIT 1`
    if(!target[0])return json({error:'PLAYER_NOT_FOUND'},404)
    const invitee=String(target[0].user_id)
    if(invitee===user.id)return json({error:'CANNOT_INVITE_SELF'},400)
    const member=await user.sql`SELECT user_id FROM team_members WHERE team_id=${teamId} AND user_id=${invitee} LIMIT 1`
    if(member[0])return json({error:'ALREADY_TEAM_MEMBER'},409)
    try{
      const id=randomUUID()
      await user.sql`INSERT INTO team_invitations(id,team_id,inviter_user_id,invitee_user_id,status)
        VALUES(${id},${teamId},${user.id},${invitee},'pending')`
      return json({invitationId:id},201)
    }catch{return json({error:'INVITATION_ALREADY_EXISTS'},409)}
  }

  if(body.action==='respond'){
    const invitationId=body.invitationId?.trim()
    const decision=body.name?.toLowerCase()
    if(!invitationId||!['accept','decline'].includes(decision||''))return json({error:'INVALID_RESPONSE'},400)
    const rows=await user.sql`SELECT team_id FROM team_invitations WHERE id=${invitationId} AND invitee_user_id=${user.id} AND status='pending' LIMIT 1`
    if(!rows[0])return json({error:'INVITATION_NOT_FOUND'},404)
    if(decision==='accept'){
      const locked=await user.sql`SELECT 1 FROM tournament_registrations r JOIN tournaments t ON t.id=r.tournament_id
        WHERE r.team_id=${rows[0].team_id} AND r.status IN ('pending','approved') AND t.roster_locked=true LIMIT 1`
      if(locked[0])return json({error:'ROSTER_LOCKED',message:'The tournament roster is locked; this invitation cannot be accepted now.'},409)
    }
    const status=decision==='accept'?'accepted':'declined'
    if(decision==='accept'){
      const accepted=await user.sql`WITH changed AS (
        UPDATE team_invitations SET status='accepted' WHERE id=${invitationId} AND invitee_user_id=${user.id} AND status='pending' RETURNING team_id
      )
      INSERT INTO team_members(team_id,user_id,role)
      SELECT team_id,${user.id},'member'::team_member_role FROM changed
      ON CONFLICT(team_id,user_id) DO NOTHING RETURNING team_id`
      if(!accepted[0])return json({error:'INVITATION_ALREADY_PROCESSED'},409)
    }else{
      const declined=await user.sql`UPDATE team_invitations SET status='declined' WHERE id=${invitationId} AND invitee_user_id=${user.id} AND status='pending' RETURNING id`
      if(!declined[0])return json({error:'INVITATION_ALREADY_PROCESSED'},409)
    }
    return json({ok:true,status})
  }
  if(body.action==='remove_member'){
    const teamId=body.teamId?.trim()
    const targetId=body.memberId?.trim()
    if(!teamId||!targetId)return json({error:'TEAM_AND_MEMBER_REQUIRED'},400)
    const captain=await user.sql`SELECT id FROM teams WHERE id=${teamId} AND captain_user_id=${user.id} LIMIT 1`
    if(!captain[0])return json({error:'TEAM_CAPTAIN_REQUIRED'},403)
    const locked=await user.sql`SELECT 1 FROM tournament_registrations r JOIN tournaments t ON t.id=r.tournament_id
      WHERE r.team_id=${teamId} AND r.status IN ('pending','approved') AND t.roster_locked=true LIMIT 1`
    if(locked[0])return json({error:'ROSTER_LOCKED'},409)
    if(targetId===user.id)return json({error:'TRANSFER_CAPTAINSHIP_BEFORE_LEAVING'},409)
    const rows=await user.sql`DELETE FROM team_members WHERE team_id=${teamId} AND user_id=${targetId} RETURNING user_id`
    if(!rows[0])return json({error:'TEAM_MEMBER_NOT_FOUND'},404)
    await user.sql`INSERT INTO admin_audit_logs(id,actor_user_id,action,resource_type,resource_id,after_data)
      VALUES(${randomUUID()},${user.id},'remove_team_member','team',${teamId},${JSON.stringify({removedUserId:targetId})})`
    return json({ok:true})
  }

  if(body.action==='transfer_captain'){
    const teamId=body.teamId?.trim()
    const targetId=body.invitationId?.trim()
    if(!teamId||!targetId)return json({error:'TEAM_AND_MEMBER_REQUIRED'},400)
    const captain=await user.sql`SELECT id FROM teams WHERE id=${teamId} AND captain_user_id=${user.id} LIMIT 1`
    if(!captain[0])return json({error:'TEAM_CAPTAIN_REQUIRED'},403)
    const locked=await user.sql`SELECT 1 FROM tournament_registrations r JOIN tournaments t ON t.id=r.tournament_id
      WHERE r.team_id=${teamId} AND r.status IN ('pending','approved') AND t.roster_locked=true LIMIT 1`
    if(locked[0])return json({error:'ROSTER_LOCKED'},409)
    const member=await user.sql`SELECT user_id FROM team_members WHERE team_id=${teamId} AND user_id=${targetId} LIMIT 1`
    if(!member[0])return json({error:'TEAM_MEMBER_NOT_FOUND'},404)
    const changed=await user.sql`WITH changed AS (
      UPDATE teams SET captain_user_id=${targetId} WHERE id=${teamId} AND captain_user_id=${user.id} RETURNING id
    )
    UPDATE team_members SET role=CASE WHEN user_id=${targetId} THEN 'captain'::team_member_role ELSE 'member'::team_member_role END
    WHERE team_id=${teamId} AND EXISTS(SELECT 1 FROM changed) RETURNING user_id`
    if(!changed.length)return json({error:'TEAM_OWNERSHIP_CHANGED_REFRESH_REQUIRED'},409)
    await user.sql`INSERT INTO admin_audit_logs(id,actor_user_id,action,resource_type,resource_id,after_data)
      VALUES(${randomUUID()},${user.id},'transfer_team_captain','team',${teamId},${JSON.stringify({newCaptainId:targetId})})`
    return json({ok:true})
  }

  return json({error:'UNSUPPORTED_ACTION'},400)
}
