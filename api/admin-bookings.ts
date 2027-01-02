import { randomUUID } from 'node:crypto'
import { requireUser, isAdmin, json } from '../src/server/auth'
import { encryptRoomCredential } from '../src/server/room-credentials'

type AdminAction = 'approve' | 'reject' | 'schedule' | 'start' | 'complete' | 'cancel' | 'save_result' | 'verify_result' | 'publish_result' | 'set_room'

export default async function handler(request: Request): Promise<Response> {
  const user = await requireUser(request)
  if (!user) return json({ error: 'UNAUTHORIZED' }, 401)
  if (!isAdmin(user)) return json({ error: 'FORBIDDEN' }, 403)

  if (request.method === 'GET') {
    const bookings = await user.sql`SELECT b.id,b.user_id,b.player_ign,b.player_uid,b.type,b.review_status,b.match_status,
        b.request_note,b.super_chat_reference,b.preferred_at,b.scheduled_at,b.created_at,
        f.label AS format_label,p.display_name,p.free_fire_ign,p.free_fire_uid,
        r.outcome AS result_outcome,r.verified AS result_verified,r.published AS result_published,c.published AS room_published
      FROM custom_bookings b
      LEFT JOIN booking_formats f ON f.id=b.format_id
      LEFT JOIN player_profiles p ON p.user_id=b.user_id
      LEFT JOIN matches m ON m.booking_id=b.id
      LEFT JOIN match_results r ON r.match_id=m.id
      LEFT JOIN match_room_credentials c ON c.match_id=m.id
      ORDER BY CASE WHEN b.review_status='pending_review' THEN 0 ELSE 1 END,b.created_at ASC
      LIMIT 200`
    return json({ bookings })
  }

  if (request.method !== 'PATCH' && request.method !== 'POST') return json({ error: 'METHOD_NOT_ALLOWED' }, 405)
  let body: { bookingId?: string; action?: AdminAction; internalNote?: string; playerNote?: string; scheduledAt?: string; outcome?: string; reason?: string; roomId?: string; roomPassword?: string; roomInstructions?: string; publishRoom?: boolean }
  try { body = await request.json() as typeof body } catch { return json({ error: 'INVALID_JSON' }, 400) }
  const bookingId = body.bookingId?.trim()
  const action = body.action
  if (!bookingId || !action) return json({ error: 'BOOKING_AND_ACTION_REQUIRED' }, 400)

  const currentRows = await user.sql`SELECT id,user_id,review_status,match_status,scheduled_at,player_ign,format_id
    FROM custom_bookings WHERE id=${bookingId} LIMIT 1`
  const current = currentRows[0]
  if (!current) return json({ error: 'BOOKING_NOT_FOUND' }, 404)
  const auditId = randomUUID()
  const nowState = { action, bookingId, internalNote: body.internalNote?.slice(0,1000) || null, playerNote: body.playerNote?.slice(0,500) || null }

  try {
    if (action === 'approve' || action === 'reject') {
      if (current.review_status !== 'pending_review') return json({ error: 'BOOKING_ALREADY_REVIEWED' }, 409)
      const decision = action === 'approve' ? 'approved' : 'rejected'
      const reviewRows = await user.sql`WITH changed AS (
          UPDATE custom_bookings SET review_status=${decision}::booking_review_status,
            player_decision_note=${body.playerNote?.trim().slice(0,500) || null},updated_at=now()
          WHERE id=${bookingId} AND review_status='pending_review'
          RETURNING id
        )
        INSERT INTO booking_reviews(id,booking_id,reviewer_user_id,decision,internal_note)
        SELECT ${randomUUID()},id,${user.id},${decision}::booking_review_status,${body.internalNote?.trim().slice(0,1000) || null}
        FROM changed RETURNING booking_id`
      if (!reviewRows[0]) return json({ error: 'BOOKING_ALREADY_REVIEWED' }, 409)
      await user.sql`INSERT INTO admin_audit_logs(id,actor_user_id,action,resource_type,resource_id,before_data,after_data,reason)
        VALUES (${auditId},${user.id},${action},'custom_booking',${bookingId},${JSON.stringify(current)},${JSON.stringify(nowState)},${body.internalNote?.trim().slice(0,1000) || null})`
      await user.sql`INSERT INTO notifications(id,user_id,title,body,href)
        SELECT ${randomUUID()},user_id,${decision==='approved'?'Custom room request approved':'Custom room request declined'},${body.playerNote?.trim().slice(0,500)||'Your custom-room request has been reviewed by the KTR team.'},'/account/bookings'
        FROM custom_bookings WHERE id=${bookingId}`
      return json({ ok: true, reviewStatus: decision })
    }

    if (action === 'schedule') {
      if (current.review_status !== 'approved') return json({ error: 'BOOKING_MUST_BE_APPROVED' }, 409)
      const scheduled = body.scheduledAt ? new Date(body.scheduledAt) : null
      if (!scheduled || Number.isNaN(scheduled.getTime())) return json({ error: 'VALID_SCHEDULE_REQUIRED' }, 400)
      const formatRows = await user.sql`SELECT label FROM booking_formats WHERE id=${current.format_id}`
      const matchId = randomUUID()
      await user.sql.transaction([
        user.sql`UPDATE custom_bookings SET match_status='upcoming',scheduled_at=${scheduled.toISOString()},updated_at=now() WHERE id=${bookingId}`,
        user.sql`INSERT INTO matches(id,booking_id,title,scheduled_at,status,created_by)
          VALUES (${matchId},${bookingId},${(formatRows[0]?.label || 'Custom') + ' custom match'},${scheduled.toISOString()},'upcoming',${user.id})
          ON CONFLICT (booking_id) DO UPDATE SET scheduled_at=EXCLUDED.scheduled_at,status='upcoming'`,
        user.sql`INSERT INTO admin_audit_logs(id,actor_user_id,action,resource_type,resource_id,before_data,after_data,reason)
          VALUES (${auditId},${user.id},'schedule','custom_booking',${bookingId},${JSON.stringify(current)},${JSON.stringify({scheduledAt:scheduled.toISOString(),matchId})},${body.reason?.slice(0,1000) || null})`,
      ])
      await user.sql`INSERT INTO notifications(id,user_id,title,body,href)
        SELECT ${randomUUID()},user_id,'Custom match scheduled','Your custom match has been scheduled. Check your booking page for the time and room updates.','/account/bookings' FROM custom_bookings WHERE id=${bookingId}`
      return json({ ok: true, matchStatus: 'upcoming' })
    }

    if (action === 'start' || action === 'complete' || action === 'cancel') {
      if (current.review_status !== 'approved') return json({ error: 'BOOKING_MUST_BE_APPROVED' }, 409)
      if (action !== 'cancel' && !['upcoming','in_progress'].includes(String(current.match_status))) return json({ error: 'INVALID_MATCH_TRANSITION' }, 409)
      if (action === 'start' && current.match_status !== 'upcoming') return json({ error: 'MATCH_MUST_BE_UPCOMING' }, 409)
      if (action === 'complete' && current.match_status !== 'in_progress') return json({ error: 'MATCH_MUST_BE_IN_PROGRESS' }, 409)
      const next = action === 'start' ? 'in_progress' : action === 'complete' ? 'completed' : 'cancelled'
      await user.sql.transaction([
        user.sql`UPDATE custom_bookings SET match_status=${next}::match_status,updated_at=now() WHERE id=${bookingId}`,
        user.sql`UPDATE matches SET status=${next}::match_status WHERE booking_id=${bookingId}`,
        user.sql`INSERT INTO admin_audit_logs(id,actor_user_id,action,resource_type,resource_id,before_data,after_data,reason)
          VALUES (${auditId},${user.id},${action},'custom_booking',${bookingId},${JSON.stringify(current)},${JSON.stringify({matchStatus:next})},${body.reason?.slice(0,1000) || null})`,
      ])
      await user.sql`INSERT INTO notifications(id,user_id,title,body,href)
        SELECT ${randomUUID()},user_id,${action==='start'?'Custom match is live':action==='complete'?'Custom match completed':'Custom match cancelled'},
          ${action==='start'?'Your custom match is now in progress.':action==='complete'?'Your custom match has been marked complete.':'Your custom match has been cancelled.'},'/account/bookings'
        FROM custom_bookings WHERE id=${bookingId}`
      return json({ ok: true, matchStatus: next })
    }

    if (action === 'set_room') {
      const matchRows = await user.sql`SELECT id FROM matches WHERE booking_id=${bookingId} LIMIT 1`
      if (!matchRows[0]) return json({ error: 'MATCH_NOT_SCHEDULED' }, 409)
      const roomId = body.roomId?.trim()
      const roomPassword = body.roomPassword?.trim()
      if (!roomId || roomId.length > 80 || !roomPassword || roomPassword.length > 80) return json({ error: 'INVALID_ROOM_CREDENTIALS' }, 400)
      const roomIdCipher = encryptRoomCredential(roomId)
      const passwordCipher = encryptRoomCredential(roomPassword)
      const publish = body.publishRoom === true
      await user.sql.transaction([
        user.sql`INSERT INTO match_room_credentials(match_id,room_id,room_password,instructions,published,published_at)
          VALUES(${matchRows[0].id},${roomIdCipher},${passwordCipher},${body.roomInstructions?.trim().slice(0,500)||null},${publish},CASE WHEN ${publish} THEN now() ELSE null END)
          ON CONFLICT(match_id) DO UPDATE SET room_id=EXCLUDED.room_id,room_password=EXCLUDED.room_password,
            instructions=EXCLUDED.instructions,published=EXCLUDED.published,published_at=EXCLUDED.published_at`,
        user.sql`INSERT INTO admin_audit_logs(id,actor_user_id,action,resource_type,resource_id,after_data,reason)
          VALUES(${randomUUID()},${user.id},'set_room_credentials','custom_match',${matchRows[0].id},${JSON.stringify({published:publish})},${body.internalNote?.slice(0,1000)||null})`,
      ])
      if(publish)await user.sql`INSERT INTO notifications(id,user_id,title,body,href)
        SELECT ${randomUUID()},user_id,'Custom room access is ready','The KTR team published your room ID and password. Open your booking page to view them.','/account/bookings'
        FROM custom_bookings WHERE id=${bookingId}`
      return json({ ok: true, roomPublished: publish })
    }

    if (action === 'save_result' || action === 'verify_result' || action === 'publish_result') {
      const matchRows = await user.sql`SELECT id FROM matches WHERE booking_id=${bookingId} LIMIT 1`
      if (!matchRows[0]) return json({ error: 'MATCH_NOT_SCHEDULED' }, 409)
      const matchId = String(matchRows[0].id)
      if (action === 'save_result') {
        const outcome = body.outcome?.toLowerCase()
        if (!['booyah','defeat','draw','no_result'].includes(outcome || '')) return json({ error: 'INVALID_RESULT_OUTCOME' }, 400)
        const oldRows = await user.sql`SELECT outcome,notes,published,verified,version FROM match_results WHERE match_id=${matchId} LIMIT 1`
        const old = oldRows[0] ?? null
        const nextVersion = old ? Number(old.version) + 1 : 1
        const notes = body.reason?.trim().slice(0,1000) || null
        const after = { outcome, notes, version: nextVersion }
        await user.sql.transaction([
          user.sql`INSERT INTO match_results(match_id,outcome,notes,published,updated_by,updated_at,verified,verified_by,verified_at,version)
            VALUES (${matchId},${outcome}::match_outcome,${notes},false,${user.id},now(),false,null,null,${nextVersion})
            ON CONFLICT (match_id) DO UPDATE SET outcome=EXCLUDED.outcome,notes=EXCLUDED.notes,published=false,
              verified=false,verified_by=null,verified_at=null,version=EXCLUDED.version,updated_by=EXCLUDED.updated_by,updated_at=now()`,
          user.sql`INSERT INTO match_result_revisions(id,match_id,version,before_data,after_data,correction_reason,changed_by)
            VALUES (${randomUUID()},${matchId},${nextVersion},${old ? JSON.stringify(old) : null}::jsonb,${JSON.stringify(after)}::jsonb,${body.reason?.trim().slice(0,1000) || null},${user.id})`,
          user.sql`INSERT INTO admin_audit_logs(id,actor_user_id,action,resource_type,resource_id,before_data,after_data,reason)
            VALUES (${auditId},${user.id},'save_result','custom_match',${matchId},${old ? JSON.stringify(old) : null},${JSON.stringify(after)},${body.reason?.slice(0,1000) || null})`,
        ])
        return json({ ok: true, resultStatus: 'draft', version: nextVersion })
      }
      if (action === 'verify_result') {
        const verified = await user.sql`UPDATE match_results SET verified=true,verified_by=${user.id},verified_at=now(),updated_by=${user.id},updated_at=now()
          WHERE match_id=${matchId} RETURNING outcome,version`
        if (!verified[0]) return json({ error: 'RESULT_NOT_ENTERED' }, 409)
        await user.sql`INSERT INTO admin_audit_logs(id,actor_user_id,action,resource_type,resource_id,after_data,reason)
          VALUES (${auditId},${user.id},'verify_result','custom_match',${matchId},${JSON.stringify({outcome:verified[0].outcome,version:verified[0].version,verified:true})},${body.reason?.slice(0,1000) || null})`
        return json({ ok: true, resultStatus: 'verified' })
      }
      const published = await user.sql`UPDATE match_results SET published=true,updated_by=${user.id},updated_at=now()
        WHERE match_id=${matchId} AND verified=true RETURNING outcome,version`
      if (!published[0]) return json({ error: 'RESULT_MUST_BE_VERIFIED_BEFORE_PUBLICATION' }, 409)
      await user.sql`INSERT INTO admin_audit_logs(id,actor_user_id,action,resource_type,resource_id,after_data,reason)
        VALUES (${auditId},${user.id},'publish_result','custom_match',${matchId},${JSON.stringify({outcome:published[0].outcome,version:published[0].version,published:true})},${body.reason?.slice(0,1000) || null})`
      await user.sql`INSERT INTO notifications(id,user_id,title,body,href)
        SELECT ${randomUUID()},b.user_id,'Official match result published',
          'Your custom match result is now public: '||${String(published[0].outcome)}||'.','/account/bookings'
        FROM custom_bookings b WHERE b.id=${bookingId}`
      return json({ ok: true, resultStatus: 'published' })
    }

    return json({ error: 'UNSUPPORTED_ACTION' }, 400)
  } catch {
    return json({ error: 'ADMIN_ACTION_FAILED', message: 'The operation could not be completed. Refresh the record and try again.' }, 500)
  }
}
