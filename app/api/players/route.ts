import { desc,eq } from "drizzle-orm";
import { getDb } from "@/db";
import { playerProfiles,teamMembers,teams } from "@/db/schema";
export async function GET(){try{const db=getDb(),players=await db.select().from(playerProfiles).orderBy(desc(playerProfiles.updatedAt)).limit(100);const data=await Promise.all(players.map(async p=>({playerId:p.userId,displayName:p.displayName,freeFireIgn:p.freeFireIgn,avatarUrl:p.avatarUrl,bio:p.bio,teams:await db.select({name:teams.name,tag:teams.tag}).from(teamMembers).innerJoin(teams,eq(teams.id,teamMembers.teamId)).where(eq(teamMembers.userId,p.userId))})));return Response.json({players:data});}catch{return Response.json({error:"Unable to load player directory."},{status:503});}}
