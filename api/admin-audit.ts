import { requireUser, isAdmin, json } from '../src/server/auth'

export default async function handler(request:Request):Promise<Response>{
  const user=await requireUser(request)
  if(!user)return json({error:'UNAUTHORIZED'},401)
  if(!isAdmin(user))return json({error:'FORBIDDEN'},403)
  if(request.method!=='GET')return json({error:'METHOD_NOT_ALLOWED'},405)
  const rows=await user.sql`SELECT id,actor_user_id,action,resource_type,resource_id,before_data,after_data,reason,created_at
    FROM admin_audit_logs ORDER BY created_at DESC LIMIT 250`
  return json({events:rows})
}
