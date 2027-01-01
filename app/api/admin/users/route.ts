import { asc,eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db";
import { playerProfiles,userRoles } from "@/db/schema";
import { requireActor,sameOrigin } from "@/lib/access";
import { audit } from "@/lib/platform-audit";
const input=z.object({userId:z.string().min(1),role:z.enum(["player","moderator","admin"])}).strict();
export async function GET(){const {response}=await requireActor("super_admin");if(response)return response;const db=getDb();const profiles=await db.select().from(playerProfiles).orderBy(asc(playerProfiles.displayName)).limit(250);const roles=await db.select().from(userRoles);const roleMap=new Map(roles.map(r=>[r.userId,r.role]));return Response.json({players:profiles.map(p=>({userId:p.userId,displayName:p.displayName,ign:p.freeFireIgn,uid:p.freeFireUid,role:roleMap.get(p.userId)??"player"}))});}
export async function PATCH(r:Request){if(!sameOrigin(r))return Response.json({error:"Cross-origin request blocked."},{status:403});const {actor,response}=await requireActor("super_admin");if(response)return response;const p=input.safeParse(await r.json().catch(()=>null));if(!p.success)return Response.json({error:"Invalid role update."},{status:400});if(p.data.userId===actor!.id)return Response.json({error:"Use another super admin to change your own role."},{status:409});const db=getDb();const [before]=await db.select().from(userRoles).where(eq(userRoles.userId,p.data.userId)).limit(1);const [after]=await db.insert(userRoles).values({userId:p.data.userId,role:p.data.role}).onConflictDoUpdate({target:userRoles.userId,set:{role:p.data.role,updatedAt:new Date()}}).returning();await audit(actor!.id,"user.role_changed","user_role",p.data.userId,before,after);return Response.json({role:after.role});}
