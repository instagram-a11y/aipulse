import { Suspense } from 'react'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { setRequestLocale } from 'next-intl/server'
import { DEMO_COOKIE_NAME, isValidDemoSession } from '@/lib/demoAuth'
import { DemoLoginForm } from '@/components/DemoLoginForm'

export const dynamic = 'force-dynamic'

export default async function LoginPage({ params: { locale } }: { params: { locale: string } }) {
  setRequestLocale(locale)
  const token = cookies().get(DEMO_COOKIE_NAME)?.value
  if (await isValidDemoSession(token)) {
    redirect(`/${locale}/demos`)
  }

  return (
    <Suspense fallback={<div className="min-h-screen bg-deep-navy" />}>
      <DemoLoginForm />
    </Suspense>
  )
}
