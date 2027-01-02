import { requireUser, json } from '../src/server/auth'

export default async function handler(request:Request):Promise<Response>{
  const user=await requireUser(request)
  if(!user)return json({error:'UNAUTHORIZED'},401)
  if(request.method==='GET'){
    const rows=await user.sql`SELECT id,title,body,href,read_at,created_at FROM notifications
      WHERE user_id=${user.id} ORDER BY created_at DESC LIMIT 100`
    return json({notifications:rows})
  }
  if(request.method==='PATCH'){
    let body:{id?:string;all?:boolean}
    try{body=await request.json() as typeof body}catch{return json({error:'INVALID_JSON'},400)}
    if(body.all===true){
      await user.sql`UPDATE notifications SET read_at=now() WHERE user_id=${user.id} AND read_at IS NULL`
      return json({ok:true})
    }
    if(!body.id)return json({error:'NOTIFICATION_REQUIRED'},400)
    const rows=await user.sql`UPDATE notifications SET read_at=now() WHERE id=${body.id} AND user_id=${user.id} RETURNING id`
    if(!rows[0])return json({error:'NOTIFICATION_NOT_FOUND'},404)
    return json({ok:true})
  }
  return json({error:'METHOD_NOT_ALLOWED'},405)
}
