'use client'

import { useState } from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { Link } from '@/i18n/navigation'
import {
  ArrowRight,
  CheckCircle2,
  FileSignature,
  Gem,
  GraduationCap,
  LogOut,
  MessageSquareCode,
  ShieldCheck,
  Smartphone,
  Store,
  TicketCheck,
} from 'lucide-react'
import { DEMOS_CATALOG, type DemoCategory, type DemoItem } from '@/lib/demosCatalog'
import { PulseCrest } from '@/components/PulseCrest'
import { Wordmark } from '@/components/Wordmark'

const ICON_MAP: Record<DemoItem['iconName'], React.ElementType> = {
  TicketCheck,
  MessageSquareCode,
  Smartphone,
  Gem,
  Store,
  GraduationCap,
  FileSignature,
}

export function DemoHubClient() {
  const locale = useLocale() as 'en' | 'fa'
  const isRtl = locale === 'fa'
  const t = useTranslations('demos')
  const [filter, setFilter] = useState<'all' | DemoCategory>('all')
  const [signingOut, setSigningOut] = useState(false)

  const items =
    filter === 'all'
      ? DEMOS_CATALOG
      : DEMOS_CATALOG.filter((item) => item.category === filter)

  const categories: Array<{ id: 'all' | DemoCategory; label: string }> = [
    { id: 'all', label: t('categories.all') },
    { id: 'commerce', label: t('categories.commerce') },
    { id: 'ops', label: t('categories.ops') },
    { id: 'ai', label: t('categories.ai') },
    { id: 'edtech', label: t('categories.edtech') },
  ]

  const handleSignOut = async () => {
    setSigningOut(true)
    try {
      await fetch('/api/demo-auth', { method: 'DELETE' })
      window.location.href = `/${locale}/login`
    } finally {
      setSigningOut(false)
    }
  }

  return (
    <div className="min-h-screen bg-deep-navy text-white pt-28 pb-24 px-4 sm:px-6 lg:px-12 relative overflow-hidden">
      <div
        className="absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[420px] rounded-full bg-gold/5 blur-[140px] pointer-events-none"
        aria-hidden="true"
      />

      <div className="max-w-7xl mx-auto relative z-10 space-y-12">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-white/10 pb-8">
          <div className="space-y-4 max-w-3xl">
            <div className="inline-flex items-center gap-3 px-3.5 py-1.5 rounded-full bg-ink-navy border border-gold/30">
              <PulseCrest size={20} animate={false} />
              <span className="text-[11px] uppercase tracking-widest text-gold font-semibold">
                {t('hub_label')}
              </span>
            </div>
            <h1 className="font-display font-light text-4xl sm:text-5xl lg:text-6xl text-white leading-tight">
              {t('hub_title')}
            </h1>
            <p className="text-silver text-sm sm:text-base leading-relaxed">
              {t('hub_sub')}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 shrink-0">
            <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-500/10 border border-emerald-400/25 text-emerald-300 text-xs">
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              <span>{t('sandbox_note')}</span>
            </div>
            <button
              onClick={handleSignOut}
              disabled={signingOut}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-ink-navy border border-white/15 text-xs text-silver hover:text-white hover:border-red-400/50 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t('sign_out')}</span>
            </button>
          </div>
        </div>

        {/* Category Filters */}
        <div className="flex flex-wrap gap-2.5">
          {categories.map((cat) => {
            const active = filter === cat.id
            return (
              <button
                key={cat.id}
                onClick={() => setFilter(cat.id)}
                className={`px-4 py-2 rounded-full text-xs sm:text-sm font-medium transition-all border ${
                  active
                    ? 'bg-gold text-deep-navy border-gold shadow-[0_0_20px_rgba(198,161,91,0.3)]'
                    : 'bg-ink-navy/70 text-silver border-white/10 hover:border-gold/40 hover:text-white'
                }`}
              >
                {cat.label}
              </button>
            )
          })}
        </div>

        {/* Cards Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((item) => {
            const Icon = ICON_MAP[item.iconName]
            return (
              <div
                key={item.slug}
                className="group relative rounded-3xl bg-ink-navy/75 backdrop-blur-xl border border-white/10 hover:border-gold/45 p-7 flex flex-col justify-between transition-all duration-300 hover:-translate-y-1 shadow-xl overflow-hidden"
              >
                <div
                  className={`absolute inset-0 bg-gradient-to-br ${item.accent} opacity-40 group-hover:opacity-70 transition-opacity pointer-events-none`}
                  aria-hidden="true"
                />

                <div className="relative z-10 space-y-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="w-14 h-14 rounded-2xl bg-deep-navy/90 border border-gold/25 flex items-center justify-center shadow-inner group-hover:scale-105 transition-transform">
                      <Icon className="w-7 h-7 text-gold" aria-hidden="true" />
                    </div>
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-deep-navy/80 border border-white/10 text-[10px] text-silver">
                      <PulseCrest size={14} animate={false} />
                      <Wordmark onDark size="sm" />
                    </div>
                  </div>

                  <div>
                    <h2 className="font-display text-2xl text-white font-light mb-1.5">
                      {item.title[locale]}
                    </h2>
                    <p className="text-xs text-gold/90 font-medium">
                      {item.subtitle[locale]}
                    </p>
                  </div>

                  <p className="text-sm text-silver leading-relaxed">
                    {item.summary[locale]}
                  </p>

                  <ul className="space-y-2 pt-1">
                    {item.highlights[locale].map((h) => (
                      <li key={h} className="flex items-start gap-2 text-xs text-white/85">
                        <CheckCircle2
                          className="w-3.5 h-3.5 text-gold shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="relative z-10 pt-6 mt-6 border-t border-white/10 flex flex-col gap-4">
                  <div className="flex flex-wrap gap-1.5">
                    {item.stack.map((s) => (
                      <span
                        key={s}
                        className="text-[10px] px-2 py-0.5 rounded bg-deep-navy/80 border border-white/10 text-silver"
                      >
                        {s}
                      </span>
                    ))}
                  </div>

                  <Link
                    href={`/demos/${item.slug}`}
                    className="w-full inline-flex items-center justify-center gap-2 bg-gold text-deep-navy font-semibold text-xs uppercase tracking-wider py-3 px-4 rounded-xl hover:bg-white transition-colors shadow-[0_0_20px_rgba(198,161,91,0.2)]"
                  >
                    <span>{t('launch')}</span>
                    <ArrowRight
                      className={`w-4 h-4 ${isRtl ? 'rotate-180' : ''}`}
                      aria-hidden="true"
                    />
                  </Link>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
