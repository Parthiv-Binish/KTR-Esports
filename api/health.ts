import { neon } from '@neondatabase/serverless'

function json(body: Record<string, unknown>, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
    },
  })
}

export default async function handler(request: Request): Promise<Response> {
  if (request.method !== 'GET') {
    return json({ ok: false, error: 'METHOD_NOT_ALLOWED' }, 405)
  }

  const connectionString = process.env.DATABASE_URL
  if (!connectionString) {
    return json({ ok: false, database: 'not_configured' }, 503)
  }

  try {
    const sql = neon(connectionString)
    await sql`select 1`
    return json({ ok: true, database: 'connected' })
  } catch {
    // Do not expose connection strings, provider errors or infrastructure details.
    return json({ ok: false, database: 'unavailable' }, 503)
  }
}
