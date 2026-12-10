import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import {
  DEMO_COOKIE_NAME,
  getDemoSessionToken,
  isValidDemoLogin,
} from '@/lib/demoAuth'

export async function GET() {
  const cookieStore = cookies()
  const token = cookieStore.get(DEMO_COOKIE_NAME)?.value
  const authenticated = token === getDemoSessionToken()
  return NextResponse.json({ authenticated })
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const username = typeof body?.username === 'string' ? body.username : ''
    const password = typeof body?.password === 'string' ? body.password : ''

    if (!isValidDemoLogin(username, password)) {
      return NextResponse.json(
        { error: 'Invalid demo credentials' },
        { status: 401 }
      )
    }

    const cookieStore = cookies()
    cookieStore.set(DEMO_COOKIE_NAME, getDemoSessionToken(), {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 7,
    })

    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
  }
}

export async function DELETE() {
  const cookieStore = cookies()
  cookieStore.delete(DEMO_COOKIE_NAME)
  return NextResponse.json({ success: true })
}
