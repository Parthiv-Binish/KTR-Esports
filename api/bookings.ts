import { randomUUID } from 'node:crypto'
import { requireUser, json } from '../src/server/auth'
import { decryptRoomCredential } from '../src/server/room-credentials'

export default async function handler(request: Request): Promise<Response> {
  const user = await requireUser(request)
  if (!user) return json({ error: 'UNAUTHORIZED' }, 401)

  if (request.method === 'GET') {
    const [formats, bookings] = await Promise.all([
      user.sql`SELECT id,label,sort_order FROM booking_formats WHERE enabled=true ORDER BY sort_order,label`,
      user.sql`SELECT b.id,b.player_ign,b.player_uid,b.type,b.review_status,b.match_status,b.request_note,
          b.super_chat_reference,b.preferred_at,b.scheduled_at,b.player_decision_note,b.created_at,
          f.label AS format_label,m.id AS match_id,m.title AS match_title,m.scheduled_at AS match_scheduled_at,
          r.outcome,r.published AS result_published,c.room_id,c.room_password,c.instructions
        FROM custom_bookings b
        LEFT JOIN booking_formats f ON f.id=b.format_id
        LEFT JOIN matches m ON m.booking_id=b.id
        LEFT JOIN match_results r ON r.match_id=m.id AND r.published=true
        LEFT JOIN match_room_credentials c ON c.match_id=m.id AND c.published=true
        WHERE b.user_id=${user.id}
        ORDER BY b.created_at DESC LIMIT 100`
    ]) as [Array<Record<string, unknown>>, Array<Record<string, unknown>>]
    const safeBookings = bookings.map(row => ({ ...row, room_id: decryptRoomCredential(row.room_id == null ? null : String(row.room_id)), room_password: decryptRoomCredential(row.room_password == null ? null : String(row.room_password)) }))
    return json({ formats, bookings: safeBookings })
  }

  if (request.method === 'PATCH') {
    let body: { bookingId?: string; action?: string }
    try { body = await request.json() as typeof body } catch { return json({ error: 'INVALID_JSON' }, 400) }
    if (body.action !== 'withdraw' || !body.bookingId) return json({ error: 'INVALID_BOOKING_ACTION' }, 400)
    const changed = await user.sql`UPDATE custom_bookings SET review_status='withdrawn',updated_at=now()
      WHERE id=${body.bookingId} AND user_id=${user.id} AND review_status='pending_review'
      RETURNING id`
    if (!changed[0]) return json({ error: 'ONLY_PENDING_REQUESTS_CAN_BE_WITHDRAWN' }, 409)
    await user.sql.transaction([
      user.sql`INSERT INTO booking_reviews(id,booking_id,reviewer_user_id,decision,internal_note)
        VALUES(${randomUUID()},${body.bookingId},${user.id},'withdrawn','Withdrawn by player')`,
      user.sql`INSERT INTO admin_audit_logs(id,actor_user_id,action,resource_type,resource_id,after_data)
        VALUES(${randomUUID()},${user.id},'player_withdraw_booking','custom_booking',${body.bookingId},${JSON.stringify({reviewStatus:'withdrawn'})})`,
    ])
    return json({ok:true})
  }

  if (request.method !== 'POST') return json({ error: 'METHOD_NOT_ALLOWED' }, 405)
  const profiles = await user.sql`SELECT display_name,free_fire_ign,free_fire_uid FROM player_profiles WHERE user_id=${user.id} LIMIT 1` as Array<Record<string, unknown>>
  if (!profiles[0]?.free_fire_uid) return json({ error: 'PROFILE_REQUIRED' }, 409)

  let body: { formatId?: string; type?: string; note?: string; superChatReference?: string; preferredAt?: string }
  try { body = await request.json() as typeof body } catch { return json({ error: 'INVALID_JSON' }, 400) }
  const formatId = body.formatId?.trim()
  const type = body.type?.toLowerCase()
  if (!formatId || !['free','super_chat'].includes(type || '')) return json({ error: 'INVALID_BOOKING' }, 400)
  const note = body.note?.trim().slice(0,500) || null
  const reference = body.superChatReference?.trim().slice(0,300) || null
  if (type === 'super_chat' && !reference && !note) return json({ error: 'SUPER_CHAT_CONTEXT_REQUIRED' }, 400)
  const preferredAt = body.preferredAt ? new Date(body.preferredAt) : null
  if (preferredAt && Number.isNaN(preferredAt.getTime())) return json({ error: 'INVALID_PREFERRED_TIME' }, 400)

  try {
    const id = randomUUID()
    const rows = await user.sql`INSERT INTO custom_bookings(id,user_id,player_ign,player_uid,format_id,type,request_note,super_chat_reference,preferred_at)
      SELECT ${id},${user.id},${profiles[0].free_fire_ign},${profiles[0].free_fire_uid},f.id,${type}::booking_type,${note},${reference},${preferredAt?.toISOString() ?? null}
      FROM booking_formats f WHERE f.id=${formatId} AND f.enabled=true
      RETURNING id,review_status,match_status,created_at`
    if (!rows.length) return json({ error: 'FORMAT_NOT_AVAILABLE' }, 400)
    return json({ booking: rows[0] }, 201)
  } catch {
    return json({ error: 'BOOKING_CREATE_FAILED' }, 500)
  }
}
