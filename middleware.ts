import { NextRequest, NextResponse } from 'next/server'
import createIntlMiddleware from 'next-intl/middleware'
import { routing } from './i18n/routing'
import { DEMO_COOKIE_NAME, getDemoSessionToken } from './lib/demoAuth'

const intlMiddleware = createIntlMiddleware(routing)

export default function middleware(req: NextRequest) {
  const { pathname, search } = req.nextUrl

  if (pathname.includes('/admin') && !pathname.includes('/admin/login')) {
    const token = req.cookies.get('admin_token')
    if (!token || token.value !== 'authenticated') {
      // Strip any trailing slashes to form a clean URL
      const cleanPath = pathname.endsWith('/') ? pathname.slice(0, -1) : pathname
      const loginUrl = new URL(cleanPath + '/login', req.url)
      return NextResponse.redirect(loginUrl)
    }
  }

  // Protect interactive client demo hub & individual demo routes
  const demoMatch = pathname.match(/^\/(en|fa)\/demos(\/.*)?$/)
  if (demoMatch) {
    const locale = demoMatch[1]
    const demoCookie = req.cookies.get(DEMO_COOKIE_NAME)?.value
    if (demoCookie !== getDemoSessionToken()) {
      const loginUrl = new URL(`/${locale}/login`, req.url)
      loginUrl.searchParams.set('next', pathname + search)
      return NextResponse.redirect(loginUrl)
    }
  }

  return intlMiddleware(req)
}

export const config = {
  matcher: ['/', '/(en|fa)/:path*', '/((?!api|_next|_vercel|.*\\..*).*)'],
}
