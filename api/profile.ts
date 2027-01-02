import { requireUser, json } from '../src/server/auth'

export default async function handler(request: Request): Promise<Response> {
  const user = await requireUser(request)
  if (!user) return json({ error: 'UNAUTHORIZED' }, 401)

  if (request.method === 'GET') {
    const rows = await user.sql`SELECT user_id, display_name, free_fire_ign, free_fire_uid, avatar_url, bio
      FROM player_profiles WHERE user_id = ${user.id} LIMIT 1` as Array<Record<string, unknown>>
    return json({ profile: rows[0] ?? null, roles: user.roles })
  }

  if (request.method !== 'POST' && request.method !== 'PUT') return json({ error: 'METHOD_NOT_ALLOWED' }, 405)

  let body: { displayName?: string; ign?: string; uid?: string; avatarUrl?: string; bio?: string }
  try { body = await request.json() as typeof body } catch { return json({ error: 'INVALID_JSON' }, 400) }
  const displayName = body.displayName?.trim()
  const ign = body.ign?.trim()
  const uid = body.uid?.trim()
  if (!displayName || displayName.length < 2 || displayName.length > 48) return json({ error: 'INVALID_DISPLAY_NAME' }, 400)
  if (ign && ign.length > 32) return json({ error: 'INVALID_IGN' }, 400)
  if (!uid || !/^\d{6,20}$/.test(uid)) return json({ error: 'INVALID_FREE_FIRE_UID' }, 400)

  try {
    await user.sql`INSERT INTO player_profiles(user_id,display_name,free_fire_ign,free_fire_uid,avatar_url,bio)
      VALUES (${user.id},${displayName},${ign || null},${uid},${body.avatarUrl?.trim() || null},${body.bio?.trim().slice(0,240) || null})
      ON CONFLICT (user_id) DO UPDATE SET display_name=EXCLUDED.display_name,
      free_fire_ign=EXCLUDED.free_fire_ign, free_fire_uid=EXCLUDED.free_fire_uid,
      avatar_url=EXCLUDED.avatar_url, bio=EXCLUDED.bio, updated_at=now()`
    await user.sql`INSERT INTO user_roles(user_id,role) VALUES (${user.id},'player')
      ON CONFLICT (user_id) DO NOTHING`
    return json({ ok: true })
  } catch {
    return json({ error: 'PROFILE_SAVE_FAILED', message: 'Check that your Free Fire UID is not already linked to another profile.' }, 409)
  }
}
