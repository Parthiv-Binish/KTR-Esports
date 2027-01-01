import { getActor } from "@/lib/access";
export async function GET(){try{const actor=await getActor();return Response.json({actor:actor?{id:actor.id,name:actor.name,email:actor.email,role:actor.role}:null});}catch{return Response.json({actor:null});}}
