import { setRequestLocale } from 'next-intl/server'
import { DemoHubClient } from '@/components/demos/DemoHubClient'

export default function DemosHubPage({ params: { locale } }: { params: { locale: string } }) {
  setRequestLocale(locale)
  return <DemoHubClient />
}
