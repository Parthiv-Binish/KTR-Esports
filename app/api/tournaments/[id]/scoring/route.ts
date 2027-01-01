import { desc,eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db";
import { scoringRules } from "@/db/schema";
import { requireActor,sameOrigin } from "@/lib/access";
import { audit,newId } from "@/lib/platform-audit";
type Ctx={params:Promise<{id:string}>};
const input=z.object({killPoints:z.number().int().min(0).max(100),placementPoints:z.record(z.string(),z.number().int().min(0).max(1000)),config:z.record(z.string(),z.unknown()).optional()}).strict();
export async function GET(_r:Request,c:Ctx){const {id}=await c.params;const [rule]=await getDb().select().from(scoringRules).where(eq(scoringRules.tournamentId,id)).orderBy(desc(scoringRules.version)).limit(1);return Response.json({scoring:rule??null});}
export async function POST(r:Request,c:Ctx){if(!sameOrigin(r))return Response.json({error:"Cross-origin request blocked."},{status:403});const {actor,response}=await requireActor("admin");if(response)return response;const p=input.safeParse(await r.json().catch(()=>null));if(!p.success)return Response.json({error:"Invalid scoring configuration."},{status:400});const {id}=await c.params,db=getDb();const previous=await db.select().from(scoringRules).where(eq(scoringRules.tournamentId,id)).orderBy(desc(scoringRules.version)).limit(1);const version=(previous[0]?.version??0)+1;await db.update(scoringRules).set({active:false}).where(eq(scoringRules.tournamentId,id));const [rule]=await db.insert(scoringRules).values({id:newId(),tournamentId:id,version,killPoints:p.data.killPoints,placementPoints:p.data.placementPoints,config:p.data.config??{},active:true}).returning();await audit(actor!.id,"tournament.scoring_updated","scoring_rules",rule.id,previous[0],rule);return Response.json({scoring:rule},{status:201});}
