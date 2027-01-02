import { randomUUID } from 'node:crypto'
import { requireUser, json } from '../src/server/auth'
import { decryptRoomCredential } from '../src/server/room-credentials'

export default async function handler(request: Request): Promise<Response> {
  const user = await requireUser(request)
  if (!user) return json({ error: 'UNAUTHORIZED' }, 401)

  if (request.method === 'GET') {
    const registrations = await user.sql`SELECT r.id,r.tournament_id,r.player_id,r.team_id,r.status,r.checked_in_at,r.created_at,
      t.title,t.slug,t.mode,t.format,t.starts_at,t.roster_locked,t.checkin_required,t.checkin_opens_at,t.checkin_closes_at,tm.id AS match_id,tm.title AS match_title,tm.scheduled_at AS match_scheduled_at,tm.room_id,tm.room_password
      FROM tournament_registrations r JOIN tournaments t ON t.id=r.tournament_id
      LEFT JOIN tournament_matches tm ON tm.tournament_id=t.id AND tm.room_published=true
      WHERE r.player_id=${user.id} OR r.team_id IN (SELECT team_id FROM team_members WHERE user_id=${user.id})
      ORDER BY r.created_at DESC LIMIT 100`
    const safeRegistrations = registrations.map(row => ({ ...row, room_id: decryptRoomCredential(row.room_id == null ? null : String(row.room_id)), room_password: decryptRoomCredential(row.room_password == null ? null : String(row.room_password)) }))
    return json({ registrations: safeRegistrations })
  }
  if (request.method === 'PATCH') {
    let body: { action?: string; registrationId?: string }
    try { body = await request.json() as typeof body } catch { return json({ error: 'INVALID_JSON' }, 400) }
    if (body.action !== 'check_in' || !body.registrationId) return json({ error: 'INVALID_REGISTRATION_ACTION' }, 400)
    const rows = await user.sql`SELECT r.id,r.status,t.checkin_required,t.checkin_opens_at,t.checkin_closes_at
      FROM tournament_registrations r JOIN tournaments t ON t.id=r.tournament_id
      WHERE r.id=${body.registrationId} AND (r.player_id=${user.id} OR r.team_id IN (SELECT team_id FROM team_members WHERE user_id=${user.id})) LIMIT 1`
    const registration=rows[0]
    if(!registration||registration.status!=='approved')return json({error:'APPROVED_REGISTRATION_REQUIRED'},409)
    if(!registration.checkin_required)return json({error:'CHECKIN_NOT_REQUIRED'},409)
    const now=Date.now()
    if(registration.checkin_opens_at&&now<new Date(String(registration.checkin_opens_at)).getTime())return json({error:'CHECKIN_NOT_OPEN'},409)
    if(registration.checkin_closes_at&&now>new Date(String(registration.checkin_closes_at)).getTime())return json({error:'CHECKIN_CLOSED'},409)
    const updated=await user.sql`UPDATE tournament_registrations SET checked_in_at=COALESCE(checked_in_at,now()) WHERE id=${body.registrationId} RETURNING checked_in_at`
    return json({ok:true,checkedInAt:updated[0]?.checked_in_at})
  }
  if (request.method !== 'POST') return json({ error: 'METHOD_NOT_ALLOWED' }, 405)

  let body: { tournamentId?: string; participation?: string; teamId?: string; waitlist?: boolean }
  try { body = await request.json() as typeof body } catch { return json({ error: 'INVALID_JSON' }, 400) }
  const tournamentId = body.tournamentId?.trim()
  const participation = body.participation?.toLowerCase() || 'solo'
  if (!tournamentId || !['solo','team'].includes(participation)) return json({ error: 'INVALID_REGISTRATION' }, 400)

  const tournamentRows = await user.sql`SELECT id,status,format,capacity,registered_count,require_approval,roster_locked,
    registration_open_at,registration_close_at FROM tournaments WHERE id=${tournamentId} LIMIT 1`
  const tournament = tournamentRows[0]
  if (!tournament) return json({ error: 'TOURNAMENT_NOT_FOUND' }, 404)
  if (tournament.status !== 'published') return json({ error: 'REGISTRATION_NOT_OPEN' }, 409)
  if (tournament.roster_locked) return json({ error: 'ROSTER_LOCKED' }, 409)
  if (tournament.registration_open_at && new Date(String(tournament.registration_open_at)).getTime() > Date.now()) return json({ error: 'REGISTRATION_NOT_OPEN' }, 409)
  if (tournament.registration_close_at && new Date(String(tournament.registration_close_at)).getTime() <= Date.now()) return json({ error: 'REGISTRATION_CLOSED' }, 409)
  const isFull = Number(tournament.registered_count) >= Number(tournament.capacity)
  if (isFull && body.waitlist !== true) return json({ error: 'TOURNAMENT_FULL' }, 409)

  let playerId: string | null = null
  let teamId: string | null = null
  let rosterSnapshot: string | null = null
  if (participation === 'solo') {
    const profile = await user.sql`SELECT user_id FROM player_profiles WHERE user_id=${user.id} LIMIT 1`
    if (!profile[0]) return json({ error: 'PROFILE_REQUIRED' }, 409)
    if (tournament.format !== 'solo') return json({ error: 'TEAM_REGISTRATION_REQUIRED' }, 400)
    playerId = user.id
  } else {
    teamId = body.teamId?.trim() || null
    if (!teamId || tournament.format === 'solo') return json({ error: 'INVALID_TEAM_REGISTRATION' }, 400)
    const team = await user.sql`SELECT id,name FROM teams WHERE id=${teamId} AND captain_user_id=${user.id} LIMIT 1`
    if (!team[0]) return json({ error: 'TEAM_CAPTAIN_REQUIRED' }, 403)
    const members = await user.sql`SELECT user_id FROM team_members WHERE team_id=${teamId} ORDER BY joined_at`
    const requiredSize = tournament.format === 'duo' ? 2 : tournament.format === 'squad' ? 4 : 1
    if (members.length !== requiredSize) return json({ error: 'TEAM_ROSTER_SIZE_MISMATCH', message: `This format requires exactly ${requiredSize} registered team member(s).` }, 409)
    rosterSnapshot = JSON.stringify({ team: team[0].name, members: members.map(m => m.user_id) })
  }

  const id = randomUUID()
  if (isFull) {
    try {
      const rows = await user.sql`INSERT INTO tournament_registrations(id,tournament_id,player_id,team_id,status,roster_snapshot)
        VALUES(${id},${tournamentId},${playerId},${teamId},'waitlisted'::registration_status,${rosterSnapshot}::jsonb)
        RETURNING id,status`
      return json({ registration: rows[0] }, 201)
    } catch {
      return json({ error: 'REGISTRATION_FAILED', message: 'You may already be registered or waitlisted.' }, 409)
    }
  }
  try {
    const rows = await user.sql`WITH capacity AS (
        UPDATE tournaments SET registered_count=registered_count+1,updated_at=now()
        WHERE id=${tournamentId} AND status='published' AND registered_count<capacity
          AND (registration_open_at IS NULL OR registration_open_at<=now())
          AND (registration_close_at IS NULL OR registration_close_at>now())
        RETURNING require_approval
      )
      INSERT INTO tournament_registrations(id,tournament_id,player_id,team_id,status,roster_snapshot)
      SELECT ${id},${tournamentId},${playerId},${teamId},
        CASE WHEN require_approval THEN 'pending'::registration_status ELSE 'approved'::registration_status END,
        ${rosterSnapshot}::jsonb
      FROM capacity
      RETURNING id,status`
    if (!rows[0]) return json({ error: 'REGISTRATION_CLOSED_OR_FULL' }, 409)
    return json({ registration: rows[0] }, 201)
  } catch {
    return json({ error: 'REGISTRATION_FAILED', message: 'The slot may be full or you may already be registered.' }, 409)
  }
}
