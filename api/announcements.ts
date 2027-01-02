import { randomUUID } from 'node:crypto'
import { requireUser, isAdmin, json } from '../src/server/auth'

export default async function handler(request:Request):Promise<Response>{
  if(request.method==='GET'){
    if(request.headers.get('authorization')){
      const user=await requireUser(request)
      if(!user)return json({error:'UNAUTHORIZED'},401)
      if(!isAdmin(user))return json({error:'FORBIDDEN'},403)
      const rows=await user.sql`SELECT id,title,body,published,created_at FROM announcements ORDER BY created_at DESC LIMIT 100`
      return json({announcements:rows})
    }
    const databaseUrl=process.env.DATABASE_URL
    if(!databaseUrl)return json({error:'DATABASE_NOT_CONFIGURED'},503)
    const {neon}=await import('@neondatabase/serverless')
    const sql=neon(databaseUrl)
    const rows=await sql`SELECT id,title,body,created_at FROM announcements WHERE published=true ORDER BY created_at DESC LIMIT 50`
    return json({announcements:rows})
  }
  const user=await requireUser(request)
  if(!user)return json({error:'UNAUTHORIZED'},401)
  if(!isAdmin(user))return json({error:'FORBIDDEN'},403)
  if(request.method==='POST'){
    let body:{title?:string;content?:string;publish?:boolean}
    try{body=await request.json() as typeof body}catch{return json({error:'INVALID_JSON'},400)}
    const title=body.title?.trim()
    const content=body.content?.trim()
    if(!title||title.length>120||!content||content.length>10000)return json({error:'INVALID_ANNOUNCEMENT'},400)
    const id=randomUUID()
    await user.sql`INSERT INTO announcements(id,title,body,published,created_by)
      VALUES(${id},${title},${content},${body.publish===true},${user.id})`
    await user.sql`INSERT INTO admin_audit_logs(id,actor_user_id,action,resource_type,resource_id,after_data)
      VALUES(${randomUUID()},${user.id},'create_announcement','announcement',${id},${JSON.stringify({title,published:body.publish===true})})`
    return json({id},201)
  }
  if(request.method==='PATCH'){
    let body:{id?:string;publish?:boolean}
    try{body=await request.json() as typeof body}catch{return json({error:'INVALID_JSON'},400)}
    if(!body.id||typeof body.publish!=='boolean')return json({error:'INVALID_ANNOUNCEMENT_ACTION'},400)
    const rows=await user.sql`UPDATE announcements SET published=${body.publish} WHERE id=${body.id} RETURNING id,title`
    if(!rows[0])return json({error:'ANNOUNCEMENT_NOT_FOUND'},404)
    await user.sql`INSERT INTO admin_audit_logs(id,actor_user_id,action,resource_type,resource_id,after_data)
      VALUES(${randomUUID()},${user.id},${body.publish?'publish_announcement':'unpublish_announcement'},'announcement',${body.id},${JSON.stringify({published:body.publish})})`
    return json({ok:true})
  }
  return json({error:'METHOD_NOT_ALLOWED'},405)
}
