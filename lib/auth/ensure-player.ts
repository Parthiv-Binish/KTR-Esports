import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { playerProfiles, userRoles } from "@/db/schema";

type AuthUser = { id: string; name?: string | null; email?: string | null };

export async function ensurePlayerAccount(user: AuthUser) {
  const db = getDb();
  await db.insert(userRoles).values({ userId: user.id, role: "player" }).onConflictDoNothing();
  await db.insert(playerProfiles).values({
    userId: user.id,
    displayName: user.name?.trim() || user.email?.split("@")[0] || "Player",
  }).onConflictDoNothing();

  const [profile] = await db.select().from(playerProfiles).where(eq(playerProfiles.userId, user.id)).limit(1);
  const [role] = await db.select().from(userRoles).where(eq(userRoles.userId, user.id)).limit(1);
  return { profile, role: role?.role ?? "player" };
}