import { and,eq,lt,sql } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db";
import { notifications,teamMembers,teams,tournamentRegistrations,tournaments } from "@/db/schema";
import { requireActor,sameOrigin } from "@/lib/access";
import { audit,newId } from "@/lib/platform-audit";

type Ctx={params:Promise<{id:string;registrationId:string}>};
const input=z.object({status:z.enum(["approved","rejected","waitlisted"])}).strict();
const countsAgainstCapacity=(status:string)=>status==="pending"||status==="approved";

export async function PATCH(r:Request,c:Ctx){
  if(!sameOrigin(r))return Response.json({error:"Cross-origin request blocked."},{status:403});
  const {actor,response}=await requireActor("admin");
  if(response)return response;
  const parsed=input.safeParse(await r.json().catch(()=>null));
  if(!parsed.success)return Response.json({error:"Invalid registration decision."},{status:400});
  const {id,registrationId}=await c.params,db=getDb();
  const [before]=await db.select().from(tournamentRegistrations).where(and(eq(tournamentRegistrations.id,registrationId),eq(tournamentRegistrations.tournamentId,id))).limit(1);
  if(!before)return Response.json({error:"Registration not found."},{status:404});
  const wasCounted=countsAgainstCapacity(before.status),willCount=countsAgainstCapacity(parsed.data.status);
  if(!wasCounted&&willCount){
    const [slot]=await db.update(tournaments).set({registeredCount:sql`registered_count + 1`}).where(and(eq(tournaments.id,id),lt(tournaments.registeredCount,tournaments.capacity))).returning({id:tournaments.id});
    if(!slot)return Response.json({error:"No tournament slots remain for this registration."},{status:409});
  }
  const [after]=await db.update(tournamentRegistrations).set({status:parsed.data.status}).where(eq(tournamentRegistrations.id,registrationId)).returning();
  if(wasCounted&&!willCount)await db.update(tournaments).set({registeredCount:sql`GREATEST(0, registered_count - 1)`}).where(eq(tournaments.id,id));
  const [tournament]=await db.select({title:tournaments.title}).from(tournaments).where(eq(tournaments.id,id)).limit(1);
  let recipient=before.playerId;
  if(before.teamId){
    const [team]=await db.select({captainUserId:teams.captainUserId}).from(teams).where(eq(teams.id,before.teamId)).limit(1);
    recipient=team?.captainUserId??null;
  }
  if(recipient)await db.insert(notifications).values({id:newId(),userId:recipient,title:"Tournament registration updated",body:"Your registration for "+(tournament?.title??"a tournament")+" is now "+parsed.data.status+".",href:"/tournaments"});
  await audit(actor!.id,"tournament.registration_updated","tournament_registration",registrationId,before,after);
  return Response.json({registration:after});
}
