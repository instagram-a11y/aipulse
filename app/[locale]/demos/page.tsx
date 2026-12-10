import { setRequestLocale } from 'next-intl/server'
import { DemoHubClient } from '@/components/demos/DemoHubClient'

export const metadata = {
  title: 'Live Demos',
  robots: { index: false, follow: false },
}

export default function DemosHubPage({ params: { locale } }: { params: { locale: string } }) {
  setRequestLocale(locale)
  return <DemoHubClient />
}
