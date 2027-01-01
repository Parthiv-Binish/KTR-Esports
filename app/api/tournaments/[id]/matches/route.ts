import { asc,eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db";
import { tournamentMatches,tournamentRounds } from "@/db/schema";
import { getActor,requireActor,sameOrigin } from "@/lib/access";
import { audit,newId } from "@/lib/platform-audit";
type Ctx={params:Promise<{id:string}>};
const input=z.object({title:z.string().trim().min(2).max(100),roundId:z.string().optional(),scheduledAt:z.string().datetime().optional(),mapName:z.string().max(60).optional()}).strict();
export async function GET(_r:Request,c:Ctx){const {id}=await c.params,actor=await getActor(),db=getDb();const rows=await db.select().from(tournamentMatches).where(eq(tournamentMatches.tournamentId,id)).orderBy(asc(tournamentMatches.scheduledAt));return Response.json({matches:actor&&actor.role!=="player"?rows:rows.map(({roomId,roomPassword,...row})=>({...row,roomId:null,roomPassword:null}))});}
export async function POST(r:Request,c:Ctx){if(!sameOrigin(r))return Response.json({error:"Cross-origin request blocked."},{status:403});const {actor,response}=await requireActor("admin");if(response)return response;const p=input.safeParse(await r.json().catch(()=>null));if(!p.success)return Response.json({error:"Invalid match details."},{status:400});const {id}=await c.params,db=getDb();if(p.data.roundId){const [round]=await db.select().from(tournamentRounds).where(eq(tournamentRounds.id,p.data.roundId)).limit(1);if(!round||round.tournamentId!==id)return Response.json({error:"Round does not belong to this tournament."},{status:400});}const [match]=await db.insert(tournamentMatches).values({id:newId(),tournamentId:id,roundId:p.data.roundId??null,title:p.data.title,scheduledAt:p.data.scheduledAt?new Date(p.data.scheduledAt):null,mapName:p.data.mapName??null}).returning();await audit(actor!.id,"tournament.match_created","tournament_match",match.id,undefined,match);return Response.json({match},{status:201});}
