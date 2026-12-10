import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { ADMIN_COOKIE_NAME, createAdminSessionToken, getAdminPassword } from '@/lib/adminAuth'
import { safeEqualStrings } from '@/lib/sessionToken'

export async function POST(request: Request) {
  try {
    const { password } = await request.json()
    const correctPassword = getAdminPassword()

    if (!correctPassword) {
      console.error('ADMIN_PASSWORD or Admin_password is not set in environment variables.')
      return NextResponse.json({ error: 'Server misconfiguration' }, { status: 500 })
    }

    const ok =
      typeof password === 'string' &&
      (await safeEqualStrings(correctPassword, password, correctPassword))

    if (ok) {
      const token = await createAdminSessionToken()
      // Signed, HTTP-only cookie (previously a fixed, forgeable value)
      cookies().set(ADMIN_COOKIE_NAME, token as string, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
        maxAge: 60 * 60 * 24 * 7, // 1 week
      })

      return NextResponse.json({ success: true })
    }

    return NextResponse.json({ error: 'Invalid password' }, { status: 401 })
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
  }
}
