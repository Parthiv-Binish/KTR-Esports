import { randomUUID } from "node:crypto";
import { getDb } from "@/db";
import { adminAuditLogs } from "@/db/schema";

type AuditInput = {
  actorUserId: string;
  action: string;
  resourceType: string;
  resourceId?: string | null;
  before?: unknown;
  after?: unknown;
  reason?: string | null;
};

export async function recordAdminAudit(input: AuditInput) {
  await getDb().insert(adminAuditLogs).values({
    id: randomUUID(),
    actorUserId: input.actorUserId,
    action: input.action,
    resourceType: input.resourceType,
    resourceId: input.resourceId ?? null,
    beforeData: input.before === undefined ? null : JSON.stringify(input.before),
    afterData: input.after === undefined ? null : JSON.stringify(input.after),
    reason: input.reason ?? null,
  });
}