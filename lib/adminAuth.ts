import { hmacHex, safeEqual } from './sessionToken'

export const ADMIN_COOKIE_NAME = 'admin_token'

function adminPassword(): string {
  return process.env.ADMIN_PASSWORD || process.env.Admin_password || ''
}

// Signing key: a dedicated ADMIN_SESSION_SECRET if set, otherwise derived from
// the admin password itself, so the cookie can't be forged without knowing it.
async function expectedAdminToken(): Promise<string | null> {
  const password = adminPassword()
  if (!password) return null
  const key = process.env.ADMIN_SESSION_SECRET || password
  return hmacHex(key, `admin-session:v1:${password}`)
}

export async function createAdminSessionToken(): Promise<string | null> {
  return expectedAdminToken()
}

export async function isValidAdminSession(token: string | undefined): Promise<boolean> {
  if (!token) return false
  const expected = await expectedAdminToken()
  return !!expected && safeEqual(token, expected)
}

export function getAdminPassword(): string {
  return adminPassword()
}
