import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { userRoles, type AppRole } from "@/db/schema";
import { ensurePlayerAccount } from "@/lib/auth/ensure-player";
import { requireAuthConfiguration } from "@/lib/auth/server";

const roleRank: Record<AppRole, number> = {
  player: 10,
  moderator: 20,
  admin: 30,
  super_admin: 40,
};

export async function getCurrentActor() {
  const { data } = await requireAuthConfiguration().getSession();
  if (!data?.user) return null;
  const account = await ensurePlayerAccount(data.user);
  return { user: data.user, role: account.role };
}

export async function authorizeMinimumRole(minimumRole: AppRole) {
  const actor = await getCurrentActor();
  if (!actor) {
    return { ok: false as const, response: Response.json({ error: "Unauthorized" }, { status: 401 }) };
  }
  if (roleRank[actor.role] < roleRank[minimumRole]) {
    return { ok: false as const, response: Response.json({ error: "Forbidden" }, { status: 403 }) };
  }
  return { ok: true as const, actor };
}

export async function getRoleForUser(userId: string) {
  const [role] = await getDb().select({ role: userRoles.role }).from(userRoles).where(eq(userRoles.userId, userId)).limit(1);
  return role?.role ?? "player";
}