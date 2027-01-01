import { desc,eq } from "drizzle-orm";
import { getDb } from "@/db";
import { notifications } from "@/db/schema";
import { requireActor,sameOrigin } from "@/lib/access";
export async function GET(){const {actor,response}=await requireActor();if(response)return response;const rows=await getDb().select().from(notifications).where(eq(notifications.userId,actor!.id)).orderBy(desc(notifications.createdAt)).limit(40);return Response.json({notifications:rows});}
export async function PATCH(r:Request){if(!sameOrigin(r))return Response.json({error:"Cross-origin request blocked."},{status:403});const {actor,response}=await requireActor();if(response)return response;const body=await r.json().catch(()=>null);if(!body||typeof body.id!=="string")return Response.json({error:"Notification id is required."},{status:400});const [row]=await getDb().update(notifications).set({readAt:new Date()}).where(eq(notifications.id,body.id)).returning();if(!row||row.userId!==actor!.id)return Response.json({error:"Notification not found."},{status:404});return Response.json({notification:row});}
