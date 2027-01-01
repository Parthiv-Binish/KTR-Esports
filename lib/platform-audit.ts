import "server-only";
import { randomUUID } from "node:crypto";
import { recordAdminAudit } from "@/lib/audit";
export async function audit(actorUserId:string,action:string,resourceType:string,resourceId?:string,before?:unknown,after?:unknown,reason?:string){await recordAdminAudit({actorUserId,action,resourceType,resourceId,before,after,reason});}
export const newId=()=>randomUUID();
