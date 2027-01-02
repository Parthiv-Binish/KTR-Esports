import { neon, type NeonQueryFunction } from '@neondatabase/serverless'
import { createRemoteJWKSet, jwtVerify } from 'jose'

export type AuthenticatedUser = {
  id: string
  roles: string[]
  sql: NeonQueryFunction<false, false>
}

let cachedJwks: ReturnType<typeof createRemoteJWKSet> | undefined

export async function requireUser(request: Request): Promise<AuthenticatedUser | null> {
  const header = request.headers.get('authorization') || ''
  if (!header.toLowerCase().startsWith('bearer ')) return null
  const baseUrl = process.env.NEON_AUTH_BASE_URL
  const jwksUrl = process.env.NEON_AUTH_JWKS_URL
  const databaseUrl = process.env.DATABASE_URL
  if (!baseUrl || !jwksUrl || !databaseUrl) return null

  try {
    const issuer = new URL(baseUrl).origin
    cachedJwks ??= createRemoteJWKSet(new URL(jwksUrl))
    const { payload } = await jwtVerify(header.slice(7).trim(), cachedJwks, {
      algorithms: ['EdDSA'],
      issuer,
      audience: issuer,
    })
    if (typeof payload.sub !== 'string' || !payload.sub) return null
    const sql = neon(databaseUrl)
    const roleRows = await sql`SELECT role FROM user_roles WHERE user_id = ${payload.sub}`
    return { id: payload.sub, roles: roleRows.map(row => String(row.role)), sql: sql as NeonQueryFunction<false, false> }
  } catch {
    return null
  }
}

export function isAdmin(user: AuthenticatedUser): boolean {
  return user.roles.some(role => ['admin', 'moderator', 'super_admin'].includes(role))
}

export function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  })
}
