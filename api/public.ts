import { neon } from '@neondatabase/serverless'

function response(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'public, max-age=30, stale-while-revalidate=60',
    },
  })
}

export default async function handler(request: Request): Promise<Response> {
  if (request.method !== 'GET') return response({ error: 'METHOD_NOT_ALLOWED' }, 405)

  const connectionString = process.env.DATABASE_URL
  if (!connectionString) return response({ error: 'DATABASE_NOT_CONFIGURED' }, 503)

  try {
    const sql = neon(connectionString)
    const [tournaments, matches, teams, leaderboard] = await Promise.all([
      sql`SELECT id, title, slug, description, mode, format, status, capacity, registered_count, starts_at, registration_open_at, registration_close_at
          FROM tournaments
          WHERE status <> 'draft' AND status <> 'archived'
          ORDER BY starts_at ASC NULLS LAST
          LIMIT 24`,
      sql`SELECT m.id, m.title, m.mode, m.scheduled_at, m.status, r.outcome, r.published
          FROM matches m
          LEFT JOIN match_results r ON r.match_id = m.id AND r.published = true
          WHERE m.status <> 'cancelled'
          ORDER BY m.scheduled_at DESC NULLS LAST
          LIMIT 30`,
      sql`SELECT t.id, t.name, t.tag, t.description, t.captain_user_id,
                 COUNT(tm.user_id)::int AS member_count
          FROM teams t LEFT JOIN team_members tm ON tm.team_id = t.id
          GROUP BY t.id
          ORDER BY t.name ASC LIMIT 40`,
      sql`SELECT p.user_id, p.display_name, p.free_fire_ign, p.avatar_url,
                 SUM(s.kills)::int AS kills,
                 SUM(s.total_points)::int AS points
          FROM match_player_stats s
          JOIN player_profiles p ON p.user_id = s.player_id
          JOIN tournament_matches tm ON tm.id = s.tournament_match_id
          WHERE s.verified = true AND tm.result_published = true
          GROUP BY p.user_id, p.display_name, p.free_fire_ign, p.avatar_url
          ORDER BY points DESC, kills DESC
          LIMIT 20`,
    ])
    return response({ tournaments, matches, teams, leaderboard })
  } catch {
    return response({ error: 'PUBLIC_DATA_UNAVAILABLE' }, 503)
  }
}
