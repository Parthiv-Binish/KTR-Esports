import { desc,eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db";
import { announcements } from "@/db/schema";
import { getActor,requireActor,sameOrigin } from "@/lib/access";
import { audit,newId } from "@/lib/platform-audit";
const input=z.object({title:z.string().trim().min(3).max(100),body:z.string().trim().min(5).max(3000),published:z.boolean().default(true)}).strict();
export async function GET(){try{const actor=await getActor(),db=getDb();const rows=actor&&actor.role!=="player"?await db.select().from(announcements).orderBy(desc(announcements.createdAt)):await db.select().from(announcements).where(eq(announcements.published,true)).orderBy(desc(announcements.createdAt));return Response.json({announcements:rows});}catch{return Response.json({error:"Unable to load announcements."},{status:503});}}
export async function POST(r:Request){if(!sameOrigin(r))return Response.json({error:"Cross-origin request blocked."},{status:403});const {actor,response}=await requireActor("moderator");if(response)return response;const p=input.safeParse(await r.json().catch(()=>null));if(!p.success)return Response.json({error:"Enter an announcement title and message."},{status:400});const [row]=await getDb().insert(announcements).values({id:newId(),title:p.data.title,body:p.data.body,published:p.data.published,createdBy:actor!.id}).returning();await audit(actor!.id,"announcement.created","announcement",row.id,undefined,row);return Response.json({announcement:row},{status:201});}
