import "server-only";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { userRoles } from "@/db/schema";
import { ensurePlayerAccount } from "@/lib/auth/ensure-player";
import { auth, requireAuthConfiguration } from "@/lib/auth/server";
export type Actor={id:string;name?:string|null;email?:string|null;role:"player"|"moderator"|"admin"|"super_admin"};
const levels={player:0,moderator:1,admin:2,super_admin:3} as const;
export async function getActor():Promise<Actor|null>{if(!auth)return null;const {data}=await requireAuthConfiguration().getSession();if(!data?.user)return null;await ensurePlayerAccount(data.user);const [row]=await getDb().select({role:userRoles.role}).from(userRoles).where(eq(userRoles.userId,data.user.id)).limit(1);return {id:data.user.id,name:data.user.name,email:data.user.email,role:row?.role??"player"};}
export async function requireActor(minimum:"player"|"moderator"|"admin"|"super_admin"="player"){const actor=await getActor();if(!actor)return {actor:null,response:Response.json({error:"Sign in to continue."},{status:401})};if(levels[actor.role]<levels[minimum])return {actor:null,response:Response.json({error:"You do not have permission to perform this action."},{status:403})};return {actor,response:null};}
export function sameOrigin(request:Request){const origin=request.headers.get("origin");return !!origin&&origin===new URL(request.url).origin;}
