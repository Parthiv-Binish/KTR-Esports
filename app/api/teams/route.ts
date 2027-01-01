import { desc,eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db";
import { teamMembers,teams } from "@/db/schema";
import { requireActor,sameOrigin } from "@/lib/access";
import { audit,newId } from "@/lib/platform-audit";
const input=z.object({name:z.string().trim().min(3).max(40),tag:z.string().trim().max(8).optional(),description:z.string().trim().max(300).optional()}).strict();
export async function GET(){try{const db=getDb(),rows=await db.select().from(teams).orderBy(desc(teams.createdAt));const data=await Promise.all(rows.map(async team=>({...team,members:await db.select().from(teamMembers).where(eq(teamMembers.teamId,team.id))})));return Response.json({teams:data});}catch{return Response.json({error:"Unable to load teams."},{status:503});}}
export async function POST(r:Request){if(!sameOrigin(r))return Response.json({error:"Cross-origin request blocked."},{status:403});const {actor,response}=await requireActor();if(response)return response;const p=input.safeParse(await r.json().catch(()=>null));if(!p.success)return Response.json({error:"Enter a team name and optional tag."},{status:400});const db=getDb(),id=newId();try{const [team]=await db.insert(teams).values({id,name:p.data.name,tag:p.data.tag??null,description:p.data.description??null,captainUserId:actor!.id}).returning();await db.insert(teamMembers).values({teamId:id,userId:actor!.id,role:"captain"});await audit(actor!.id,"team.created","team",id,undefined,team);return Response.json({team},{status:201});}catch(e){if(e instanceof Error&&e.message.toLowerCase().includes("unique"))return Response.json({error:"A team with that name already exists."},{status:409});return Response.json({error:"Unable to create team."},{status:500});}}
