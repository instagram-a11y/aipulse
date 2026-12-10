import { notFound } from 'next/navigation'
import { setRequestLocale } from 'next-intl/server'
import { DEMOS_CATALOG, type DemoItem } from '@/lib/demosCatalog'
import { DemoShell } from '@/components/demos/DemoShell'
import { TicketingDemo } from '@/components/demos/TicketingDemo'
import { WhatsAppHubDemo } from '@/components/demos/WhatsAppHubDemo'
import { CorrespondenceDemo } from '@/components/demos/CorrespondenceDemo'
import { LuxuryAppDemo } from '@/components/demos/LuxuryAppDemo'
import { DiamondCalculatorDemo } from '@/components/demos/DiamondCalculatorDemo'
import { PosDemo } from '@/components/demos/PosDemo'
import { EdTechDemo } from '@/components/demos/EdTechDemo'

const DEMO_COMPONENTS: Record<DemoItem['slug'], React.ComponentType> = {
  ticketing: TicketingDemo,
  'whatsapp-hub': WhatsAppHubDemo,
  correspondence: CorrespondenceDemo,
  'luxury-app': LuxuryAppDemo,
  'diamond-calculator': DiamondCalculatorDemo,
  pos: PosDemo,
  'edtech-world': EdTechDemo,
}

export const metadata = {
  robots: { index: false, follow: false },
}

export default function DemoPage({
  params: { locale, slug },
}: {
  params: { locale: string; slug: string }
}) {
  setRequestLocale(locale)
  const item = DEMOS_CATALOG.find((d) => d.slug === slug)
  if (!item) notFound()

  const lang = locale === 'fa' ? 'fa' : 'en'
  const Demo = DEMO_COMPONENTS[item.slug]

  return (
    <DemoShell title={item.title[lang]} subtitle={item.subtitle[lang]} stack={item.stack}>
      <Demo />
    </DemoShell>
  )
}
