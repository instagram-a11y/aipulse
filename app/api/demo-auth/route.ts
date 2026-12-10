import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import {
  DEMO_COOKIE_NAME,
  DEMO_SESSION_MAX_AGE,
  createDemoSessionToken,
  isDemoConfigured,
  isValidDemoLogin,
  isValidDemoSession,
} from '@/lib/demoAuth'

export const dynamic = 'force-dynamic'

export async function GET() {
  const token = cookies().get(DEMO_COOKIE_NAME)?.value
  return NextResponse.json({ authenticated: await isValidDemoSession(token) })
}

export async function POST(request: Request) {
  if (!isDemoConfigured()) {
    console.error('Demo portal is not configured: set DEMO_USERNAME, DEMO_PASSWORD and DEMO_SESSION_SECRET (32+ chars).')
    return NextResponse.json({ error: 'Demo portal unavailable' }, { status: 503 })
  }

  let username = ''
  let password = ''
  try {
    const body = await request.json()
    username = typeof body?.username === 'string' ? body.username.slice(0, 200) : ''
    password = typeof body?.password === 'string' ? body.password.slice(0, 200) : ''
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
  }

  if (!(await isValidDemoLogin(username, password))) {
    return NextResponse.json({ error: 'Invalid demo credentials' }, { status: 401 })
  }

  const token = await createDemoSessionToken()
  if (!token) {
    return NextResponse.json({ error: 'Demo portal unavailable' }, { status: 503 })
  }

  cookies().set(DEMO_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: DEMO_SESSION_MAX_AGE,
  })
  return NextResponse.json({ success: true })
}

export async function DELETE() {
  cookies().delete(DEMO_COOKIE_NAME)
  return NextResponse.json({ success: true })
}
