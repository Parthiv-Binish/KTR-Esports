import { authClient } from './auth'

export async function apiRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  const { data, error } = await authClient.token()
  if (error || !data?.token) throw new Error('Please sign in to continue.')
  const headers = new Headers(init.headers)
  headers.set('authorization', `Bearer ${data.token}`)
  if (init.body && !headers.has('content-type')) headers.set('content-type', 'application/json')
  const response = await fetch(path, { ...init, headers })
  const payload = await response.json() as T & { error?: string; message?: string }
  if (!response.ok) throw new Error(payload.message || payload.error || 'Request failed.')
  return payload
}
