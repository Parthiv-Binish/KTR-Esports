import { eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db";
import { playerProfiles } from "@/db/schema";
import { ensurePlayerAccount } from "@/lib/auth/ensure-player";
import { requireAuthConfiguration } from "@/lib/auth/server";

export const runtime = "nodejs";

const profileInput = z.object({
  displayName: z.string().trim().min(2).max(60),
  freeFireIgn: z.string().trim().max(40).optional().nullable(),
  freeFireUid: z.string().trim().regex(/^\d{6,20}$/).optional().nullable(),
  avatarUrl: z.string().trim().url().max(500).refine((value) => /^https?:\/\//i.test(value)).optional().nullable(),
  bio: z.string().trim().max(240).optional().nullable(),
}).strict();

async function currentUser() {
  const { data } = await requireAuthConfiguration().getSession();
  if (!data?.user) return null;
  await ensurePlayerAccount(data.user);
  return data.user;
}

export async function GET() {
  try {
    const user = await currentUser();
    if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });
    const db = getDb();
    const [profile] = await db.select().from(playerProfiles).where(eq(playerProfiles.userId, user.id)).limit(1);
    return Response.json({ profile });
  } catch {
    return Response.json({ error: "Profile service is not configured." }, { status: 503 });
  }
}

export async function PATCH(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin || origin !== new URL(request.url).origin) {
    return Response.json({ error: "Cross-origin profile updates are not allowed." }, { status: 403 });
  }
  try {
    const user = await currentUser();
    if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });
    const parsed = profileInput.safeParse(await request.json());
    if (!parsed.success) return Response.json({ error: "Invalid profile details.", fields: parsed.error.flatten().fieldErrors }, { status: 400 });

    const db = getDb();
    const values = {
      displayName: parsed.data.displayName,
      freeFireIgn: parsed.data.freeFireIgn || null,
      freeFireUid: parsed.data.freeFireUid || null,
      avatarUrl: parsed.data.avatarUrl || null,
      bio: parsed.data.bio || null,
      updatedAt: new Date(),
    };
    const [profile] = await db.update(playerProfiles).set(values).where(eq(playerProfiles.userId, user.id)).returning();
    return Response.json({ profile });
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    if (message.includes("player_profiles_free_fire_uid_unique") || message.includes("player_profiles_ign_lower_unique")) {
      return Response.json({ error: "That Free Fire UID or IGN is already linked to another player." }, { status: 409 });
    }
    return Response.json({ error: "Unable to save your profile." }, { status: 500 });
  }
}