import { and,desc,eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db";
import { notifications,playerProfiles,teamInvitations,teamMembers,teams } from "@/db/schema";
import { getActor,requireActor,sameOrigin } from "@/lib/access";
import { audit,newId } from "@/lib/platform-audit";

type Ctx={params:Promise<{id:string}>};
const input=z.discriminatedUnion("action",[
  z.object({action:z.literal("invite"),inviteeUserId:z.string().min(1)}),
  z.object({action:z.literal("accept"),invitationId:z.string().min(1)}),
  z.object({action:z.literal("decline"),invitationId:z.string().min(1)}),
  z.object({action:z.literal("cancel"),invitationId:z.string().min(1)}),
]);

export async function GET(_r:Request,c:Ctx){
  const {id}=await c.params,actor=await getActor();
  if(!actor)return Response.json({error:"Sign in to view team operations."},{status:401});
  const db=getDb(),[team]=await db.select().from(teams).where(eq(teams.id,id)).limit(1);
  if(!team)return Response.json({error:"Team not found."},{status:404});
  const members=await db.select().from(teamMembers).where(eq(teamMembers.teamId,id));
  const invitations=team.captainUserId===actor.id
    ?await db.select().from(teamInvitations).where(eq(teamInvitations.teamId,id)).orderBy(desc(teamInvitations.createdAt))
    :await db.select().from(teamInvitations).where(and(eq(teamInvitations.teamId,id),eq(teamInvitations.inviteeUserId,actor.id))).orderBy(desc(teamInvitations.createdAt));
  return Response.json({team,members,invitations});
}

export async function POST(r:Request,c:Ctx){
  if(!sameOrigin(r))return Response.json({error:"Cross-origin request blocked."},{status:403});
  const {actor,response}=await requireActor();
  if(response)return response;
  const parsed=input.safeParse(await r.json().catch(()=>null));
  if(!parsed.success)return Response.json({error:"Invalid team action."},{status:400});
  const {id}=await c.params,db=getDb();
  const [team]=await db.select().from(teams).where(eq(teams.id,id)).limit(1);
  if(!team)return Response.json({error:"Team not found."},{status:404});

  if(parsed.data.action==="invite"){
    if(team.captainUserId!==actor!.id)return Response.json({error:"Only the team captain can invite players."},{status:403});
    if(parsed.data.inviteeUserId===actor!.id)return Response.json({error:"You are already the captain."},{status:409});
    const [player]=await db.select({userId:playerProfiles.userId}).from(playerProfiles).where(eq(playerProfiles.userId,parsed.data.inviteeUserId)).limit(1);
    if(!player)return Response.json({error:"That player account could not be found."},{status:404});
    const members=await db.select().from(teamMembers).where(eq(teamMembers.teamId,id));
    if(members.some(member=>member.userId===parsed.data.inviteeUserId))return Response.json({error:"That player is already in your squad."},{status:409});
    if(members.length>=4)return Response.json({error:"Your squad is full. Remove a member before inviting someone else."},{status:409});
    const [existing]=await db.select().from(teamInvitations).where(and(eq(teamInvitations.teamId,id),eq(teamInvitations.inviteeUserId,parsed.data.inviteeUserId),eq(teamInvitations.status,"pending"))).limit(1);
    if(existing)return Response.json({error:"That player already has a pending invitation."},{status:409});
    const [invite]=await db.insert(teamInvitations).values({id:newId(),teamId:id,inviterUserId:actor!.id,inviteeUserId:parsed.data.inviteeUserId}).returning();
    await db.insert(notifications).values({id:newId(),userId:parsed.data.inviteeUserId,title:"Team invitation",body:"You have been invited to join "+team.name+".",href:"/teams"});
    await audit(actor!.id,"team.invitation_sent","team",id,undefined,invite);
    return Response.json({invitation:invite},{status:201});
  }

  if(parsed.data.action==="cancel"){
    if(team.captainUserId!==actor!.id)return Response.json({error:"Only the team captain can withdraw invitations."},{status:403});
    const [invite]=await db.select().from(teamInvitations).where(and(eq(teamInvitations.id,parsed.data.invitationId),eq(teamInvitations.teamId,id),eq(teamInvitations.status,"pending"))).limit(1);
    if(!invite)return Response.json({error:"Pending invitation not found."},{status:404});
    const [updated]=await db.update(teamInvitations).set({status:"cancelled"}).where(eq(teamInvitations.id,invite.id)).returning();
    await db.insert(notifications).values({id:newId(),userId:invite.inviteeUserId,title:"Team invitation withdrawn",body:"The invitation to join "+team.name+" was withdrawn by the captain.",href:"/teams"});
    await audit(actor!.id,"team.invitation_cancelled","team",id,invite,updated);
    return Response.json({status:"cancelled"});
  }

  const [invite]=await db.select().from(teamInvitations).where(and(eq(teamInvitations.id,parsed.data.invitationId),eq(teamInvitations.teamId,id),eq(teamInvitations.inviteeUserId,actor!.id),eq(teamInvitations.status,"pending"))).limit(1);
  if(!invite)return Response.json({error:"This invitation is no longer available."},{status:404});
  const status=parsed.data.action==="accept"?"accepted":"declined";
  if(status==="accepted"){
    const members=await db.select().from(teamMembers).where(eq(teamMembers.teamId,id));
    if(members.some(member=>member.userId===actor!.id))return Response.json({error:"You are already a member of this squad."},{status:409});
    if(members.length>=4)return Response.json({error:"This squad is already full. Ask the captain to make space."},{status:409});
    await db.insert(teamMembers).values({teamId:id,userId:actor!.id,role:"member"}).onConflictDoNothing();
  }
  const [updated]=await db.update(teamInvitations).set({status}).where(eq(teamInvitations.id,invite.id)).returning();
  await db.insert(notifications).values({id:newId(),userId:invite.inviterUserId,title:status==="accepted"?"Player joined your squad":"Team invitation declined",body:status==="accepted"?"A player accepted the invitation to join "+team.name+".":"A player declined the invitation to join "+team.name+".",href:"/teams"});
  await audit(actor!.id,"team.invitation_"+status,"team",id,invite,updated);
  return Response.json({status});
}
