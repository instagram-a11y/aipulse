'use client'

import { useState } from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { Link } from '@/i18n/navigation'
import {
  ArrowLeft,
  ArrowRight,
  LogOut,
  ShieldCheck,
  Sparkles,
} from 'lucide-react'
import { PulseCrest } from '@/components/PulseCrest'
import { Wordmark } from '@/components/Wordmark'

interface DemoShellProps {
  title: string
  subtitle: string
  stack: string[]
  children: React.ReactNode
}

export function DemoShell({ title, subtitle, stack, children }: DemoShellProps) {
  const locale = useLocale()
  const t = useTranslations('demos')
  const isRtl = locale === 'fa'
  const [signingOut, setSigningOut] = useState(false)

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
    <div className="min-h-screen bg-deep-navy text-white pt-24 pb-16 px-4 sm:px-6 lg:px-10">
      <div className="max-w-[1440px] mx-auto space-y-6">
        {/* Top Demo Control Bar */}
        <div className="bg-ink-navy/85 backdrop-blur-xl border border-gold/25 rounded-2xl p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 shadow-xl">
          <div className="flex flex-wrap items-center gap-3 sm:gap-4">
            <Link
              href="/demos"
              className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider px-3.5 py-2 rounded-xl bg-deep-navy border border-white/10 text-silver hover:text-gold hover:border-gold/40 transition-colors"
            >
              {isRtl ? (
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span>{t('back_to_hub')}</span>
            </Link>

            <div className="flex items-center gap-2.5">
              <PulseCrest size={28} animate={false} />
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="font-display text-xl sm:text-2xl text-white font-light">
                    {title}
                  </h1>
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-gold/15 border border-gold/30 text-gold text-[10px] tracking-wider uppercase">
                    <Sparkles className="w-3 h-3" aria-hidden="true" />
                    <Wordmark onDark size="sm" />
                  </span>
                </div>
                <p className="text-xs text-silver mt-0.5">{subtitle}</p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 justify-between lg:justify-end">
            <div className="hidden xl:flex items-center gap-1.5">
              {stack.map((s) => (
                <span
                  key={s}
                  className="text-[11px] px-2.5 py-1 rounded-lg bg-deep-navy/80 border border-white/10 text-silver"
                >
                  {s}
                </span>
              ))}
            </div>

            <div className="inline-flex items-center gap-1.5 text-[11px] px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-400/25 text-emerald-300">
              <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t('sandbox_note')}</span>
            </div>

            <button
              onClick={handleSignOut}
              disabled={signingOut}
              className="inline-flex items-center gap-1.5 text-xs px-3 py-2 rounded-xl border border-white/15 text-silver hover:text-white hover:border-red-400/50 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t('sign_out')}</span>
            </button>
          </div>
        </div>

        {/* Interactive Demo Workspace */}
        <div className="rounded-2xl border border-white/10 bg-ink-navy/40 shadow-2xl overflow-hidden">
          {children}
        </div>
      </div>
    </div>
  )
}
