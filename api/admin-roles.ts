import { randomUUID } from 'node:crypto'
import { requireUser, json } from '../src/server/auth'

export default async function handler(request:Request):Promise<Response>{
  const user=await requireUser(request)
  if(!user)return json({error:'UNAUTHORIZED'},401)
  if(!user.roles.includes('super_admin'))return json({error:'SUPER_ADMIN_REQUIRED'},403)
  if(request.method==='GET'){
    const users=await user.sql`SELECT p.user_id,p.display_name,p.free_fire_ign,p.free_fire_uid,COALESCE(r.role,'player') AS role
      FROM player_profiles p LEFT JOIN user_roles r ON r.user_id=p.user_id
      ORDER BY p.display_name LIMIT 500`
    return json({users})
  }
  if(request.method!=='PATCH')return json({error:'METHOD_NOT_ALLOWED'},405)
  let body:{userId?:string;role?:string}
  try{body=await request.json() as typeof body}catch{return json({error:'INVALID_JSON'},400)}
  const userId=body.userId?.trim()
  const role=body.role?.toLowerCase()
  if(!userId||!['player','moderator','admin','super_admin'].includes(role||''))return json({error:'INVALID_ROLE_ASSIGNMENT'},400)
  if(userId===user.id&&role!=='super_admin')return json({error:'CANNOT_REMOVE_OWN_SUPER_ADMIN'},409)
  const existing=await user.sql`SELECT role FROM user_roles WHERE user_id=${userId} LIMIT 1`
  const before=String(existing[0]?.role||'player')
  await user.sql`INSERT INTO user_roles(user_id,role) VALUES(${userId},${role}::app_role)
    ON CONFLICT(user_id) DO UPDATE SET role=EXCLUDED.role,updated_at=now()`
  await user.sql`INSERT INTO admin_audit_logs(id,actor_user_id,action,resource_type,resource_id,before_data,after_data)
    VALUES(${randomUUID()},${user.id},'change_role','user_role',${userId},${JSON.stringify({role:before})},${JSON.stringify({role})})`
  return json({ok:true,role})
}
