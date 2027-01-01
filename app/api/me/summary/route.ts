import { and,desc,eq,inArray,isNull,count,or,sum } from "drizzle-orm";
import { getDb } from "@/db";
import { customBookings,matchPlayerStats,notifications,teamInvitations,teamMembers,teams,tournamentMatches,tournamentRegistrations,tournaments } from "@/db/schema";
import { requireActor } from "@/lib/access";

export async function GET(){
  const {actor,response}=await requireActor();
  if(response)return response;
  try{
    const db=getDb(),userId=actor!.id;
    const memberships=await db.select({teamId:teamMembers.teamId}).from(teamMembers).where(eq(teamMembers.userId,userId));
    const teamIds=memberships.map(row=>row.teamId);
    const registrationFilter=teamIds.length?or(eq(tournamentRegistrations.playerId,userId),inArray(tournamentRegistrations.teamId,teamIds)):eq(tournamentRegistrations.playerId,userId);
    const [bookingRows,registrationRows,teamRows,inviteRows,unreadRows,statRows,historyRows]=await Promise.all([
      db.select().from(customBookings).where(eq(customBookings.userId,userId)).orderBy(desc(customBookings.createdAt)).limit(5),
      db.select({id:tournamentRegistrations.id,status:tournamentRegistrations.status,title:tournaments.title,mode:tournaments.mode,format:tournaments.format,createdAt:tournamentRegistrations.createdAt}).from(tournamentRegistrations).innerJoin(tournaments,eq(tournaments.id,tournamentRegistrations.tournamentId)).where(registrationFilter).orderBy(desc(tournamentRegistrations.createdAt)).limit(5),
      db.select({id:teams.id,name:teams.name,tag:teams.tag,role:teamMembers.role}).from(teamMembers).innerJoin(teams,eq(teams.id,teamMembers.teamId)).where(eq(teamMembers.userId,userId)),
      db.select({id:teamInvitations.id,teamId:teams.id,teamName:teams.name,createdAt:teamInvitations.createdAt}).from(teamInvitations).innerJoin(teams,eq(teams.id,teamInvitations.teamId)).where(and(eq(teamInvitations.inviteeUserId,userId),eq(teamInvitations.status,"pending"))).orderBy(desc(teamInvitations.createdAt)),
      db.select({value:count()}).from(notifications).where(and(eq(notifications.userId,userId),isNull(notifications.readAt))),
      db.select({kills:sum(matchPlayerStats.kills),points:sum(matchPlayerStats.totalPoints),matches:count()}).from(matchPlayerStats).innerJoin(tournamentMatches,eq(tournamentMatches.id,matchPlayerStats.tournamentMatchId)).where(and(eq(matchPlayerStats.playerId,userId),eq(matchPlayerStats.verified,true),eq(tournamentMatches.resultPublished,true))),
      db.select({id:matchPlayerStats.id,title:tournamentMatches.title,tournamentTitle:tournaments.title,scheduledAt:tournamentMatches.scheduledAt,kills:matchPlayerStats.kills,points:matchPlayerStats.totalPoints,placement:matchPlayerStats.placement}).from(matchPlayerStats).innerJoin(tournamentMatches,eq(tournamentMatches.id,matchPlayerStats.tournamentMatchId)).innerJoin(tournaments,eq(tournaments.id,tournamentMatches.tournamentId)).where(and(eq(matchPlayerStats.playerId,userId),eq(matchPlayerStats.verified,true),eq(tournamentMatches.resultPublished,true))).orderBy(desc(tournamentMatches.scheduledAt)).limit(5),
    ]);
    const stats=statRows[0]??{kills:"0",points:"0",matches:0};
    return Response.json({
      stats:{kills:Number(stats.kills??0),points:Number(stats.points??0),matches:Number(stats.matches??0),unreadNotifications:unreadRows[0]?.value??0},
      recentBookings:bookingRows,
      registrations:registrationRows,
      teams:teamRows,
      invitations:inviteRows,
      matchHistory:historyRows,
    });
  }catch{
    return Response.json({error:"Unable to load your player overview."},{status:503});
  }
}
