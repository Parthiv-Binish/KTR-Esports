import { and,desc,eq } from "drizzle-orm";
import { getDb } from "@/db";
import { notifications } from "@/db/schema";
import { requireActor,sameOrigin } from "@/lib/access";

export async function GET(){
  const {actor,response}=await requireActor();
  if(response)return response;
  const rows=await getDb().select().from(notifications).where(eq(notifications.userId,actor!.id)).orderBy(desc(notifications.createdAt)).limit(40);
  return Response.json({notifications:rows});
}

export async function PATCH(request:Request){
  if(!sameOrigin(request))return Response.json({error:"Cross-origin request blocked."},{status:403});
  const {actor,response}=await requireActor();
  if(response)return response;
  const body=await request.json().catch(()=>null);
  if(!body||typeof body.id!=="string")return Response.json({error:"Notification id is required."},{status:400});
  const db=getDb(),scope=and(eq(notifications.id,body.id),eq(notifications.userId,actor!.id));
  const [owned]=await db.select({id:notifications.id}).from(notifications).where(scope).limit(1);
  if(!owned)return Response.json({error:"Notification not found."},{status:404});
  const [row]=await db.update(notifications).set({readAt:new Date()}).where(scope).returning();
  return Response.json({notification:row});
}
