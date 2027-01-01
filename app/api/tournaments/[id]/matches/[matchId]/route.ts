import { and,eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db";
import { tournamentMatches } from "@/db/schema";
import { requireActor,sameOrigin } from "@/lib/access";
import { audit } from "@/lib/platform-audit";
type Ctx={params:Promise<{id:string;matchId:string}>};
const input=z.object({status:z.enum(["upcoming","in_progress","completed","cancelled"]).optional(),roomId:z.string().max(80).nullable().optional(),roomPassword:z.string().max(80).nullable().optional(),roomPublished:z.boolean().optional(),resultPublished:z.boolean().optional(),winnerTeamId:z.string().nullable().optional(),teamOneScore:z.number().int().min(0).max(99).nullable().optional(),teamTwoScore:z.number().int().min(0).max(99).nullable().optional(),seriesNotes:z.string().max(500).nullable().optional()}).strict();
export async function PATCH(r:Request,c:Ctx){if(!sameOrigin(r))return Response.json({error:"Cross-origin request blocked."},{status:403});const {actor,response}=await requireActor("admin");if(response)return response;const p=input.safeParse(await r.json().catch(()=>null));if(!p.success)return Response.json({error:"Invalid match update."},{status:400});const {id,matchId}=await c.params,db=getDb();const [before]=await db.select().from(tournamentMatches).where(and(eq(tournamentMatches.id,matchId),eq(tournamentMatches.tournamentId,id))).limit(1);if(!before)return Response.json({error:"Match not found."},{status:404});const [after]=await db.update(tournamentMatches).set(p.data).where(eq(tournamentMatches.id,matchId)).returning();await audit(actor!.id,"tournament.match_updated","tournament_match",matchId,before,after);return Response.json({match:after});}
