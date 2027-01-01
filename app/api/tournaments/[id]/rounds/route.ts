import { asc,eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db";
import { tournamentRounds } from "@/db/schema";
import { requireActor,sameOrigin } from "@/lib/access";
import { audit,newId } from "@/lib/platform-audit";
type Ctx={params:Promise<{id:string}>};
const input=z.object({name:z.string().trim().min(2).max(60),orderNo:z.number().int().min(1).max(50)}).strict();
export async function GET(_r:Request,c:Ctx){const {id}=await c.params;const rows=await getDb().select().from(tournamentRounds).where(eq(tournamentRounds.tournamentId,id)).orderBy(asc(tournamentRounds.orderNo));return Response.json({rounds:rows});}
export async function POST(r:Request,c:Ctx){if(!sameOrigin(r))return Response.json({error:"Cross-origin request blocked."},{status:403});const {actor,response}=await requireActor("admin");if(response)return response;const p=input.safeParse(await r.json().catch(()=>null));if(!p.success)return Response.json({error:"Enter a round name and order."},{status:400});const {id}=await c.params,db=getDb();const [round]=await db.insert(tournamentRounds).values({id:newId(),tournamentId:id,name:p.data.name,orderNo:p.data.orderNo}).returning();await audit(actor!.id,"tournament.round_created","tournament_round",round.id,undefined,round);return Response.json({round},{status:201});}
