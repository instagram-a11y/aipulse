import { Suspense } from 'react'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { setRequestLocale } from 'next-intl/server'
import { DEMO_COOKIE_NAME, getDemoSessionToken } from '@/lib/demoAuth'
import { DemoLoginForm } from '@/components/DemoLoginForm'

export const dynamic = 'force-dynamic'

export default function LoginPage({ params: { locale } }: { params: { locale: string } }) {
  setRequestLocale(locale)
  const token = cookies().get(DEMO_COOKIE_NAME)?.value
  if (token === getDemoSessionToken()) {
    redirect(`/${locale}/demos`)
  }

  return (
    <Suspense fallback={<div className="min-h-screen bg-deep-navy" />}>
      <DemoLoginForm />
    </Suspense>
  )
}
