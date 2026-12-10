'use client'

import { useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { useTranslations, useLocale } from 'next-intl'
import { Lock, User, ArrowRight, ShieldCheck } from 'lucide-react'
import { PulseCrest } from '@/components/PulseCrest'
import { FadeUp } from '@/components/FadeUp'

export function DemoLoginForm() {
  const t = useTranslations('auth')
  const locale = useLocale()
  const isRtl = locale === 'fa'
  const searchParams = useSearchParams()
  const nextPath = searchParams.get('next')

  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const res = await fetch('/api/demo-auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      })

      if (res.ok) {
        const target =
          nextPath && nextPath.startsWith(`/${locale}/demos`)
            ? nextPath
            : `/${locale}/demos`
        window.location.href = target
      } else if (res.status === 401) {
        setError(t('error_invalid'))
      } else {
        setError(t('error_generic'))
      }
    } catch {
      setError(t('error_generic'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="bg-deep-navy min-h-screen flex items-center justify-center px-6 py-32 relative overflow-hidden">
      <div
        className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[520px] h-[520px] rounded-full bg-gold/5 blur-[120px] pointer-events-none"
        aria-hidden="true"
      />
      <FadeUp className="w-full max-w-md relative z-10">
        <div className="text-center mb-8">
          <div className="flex justify-center mb-6">
            <PulseCrest size={56} animate={false} />
          </div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gold/10 border border-gold/25 text-gold text-[11px] tracking-widest uppercase mb-4">
            <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t('badge')}</span>
          </div>
          <h1 className="font-display font-light text-white text-3xl sm:text-4xl mb-3">
            {t('login_heading')}
          </h1>
          <div className="gold-rule w-12 mx-auto mb-4" />
          <p className="text-sm text-silver leading-relaxed">{t('login_sub')}</p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-ink-navy/90 backdrop-blur-xl border border-gold/25 rounded-2xl p-8 shadow-2xl space-y-5"
        >
          <div>
            <label
              htmlFor="demo-username"
              className="block text-xs text-silver uppercase tracking-wider mb-2"
            >
              {t('username_label')}
            </label>
            <div className="relative">
              <User
                className={`w-4 h-4 text-gold/70 absolute top-1/2 -translate-y-1/2 ${
                  isRtl ? 'right-3.5' : 'left-3.5'
                }`}
                aria-hidden="true"
              />
              <input
                id="demo-username"
                type="text"
                autoComplete="username"
                placeholder={t('username_placeholder')}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                dir="ltr"
                className={`w-full bg-deep-navy border border-white/15 rounded-xl py-3 text-white text-sm focus:outline-none focus:border-gold transition-colors ${
                  isRtl ? 'pr-10 pl-4' : 'pl-10 pr-4'
                }`}
                required
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="demo-password"
              className="block text-xs text-silver uppercase tracking-wider mb-2"
            >
              {t('password_label')}
            </label>
            <div className="relative">
              <Lock
                className={`w-4 h-4 text-gold/70 absolute top-1/2 -translate-y-1/2 ${
                  isRtl ? 'right-3.5' : 'left-3.5'
                }`}
                aria-hidden="true"
              />
              <input
                id="demo-password"
                type="password"
                autoComplete="current-password"
                placeholder={t('password_placeholder')}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                dir="ltr"
                className={`w-full bg-deep-navy border border-white/15 rounded-xl py-3 text-white text-sm focus:outline-none focus:border-gold transition-colors ${
                  isRtl ? 'pr-10 pl-4' : 'pl-10 pr-4'
                }`}
                required
              />
            </div>
          </div>

          {error && (
            <p className="text-red-300 bg-red-950/40 border border-red-500/30 rounded-lg px-3 py-2 text-xs">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 bg-gold text-deep-navy font-semibold tracking-wider uppercase text-xs sm:text-sm py-3.5 rounded-xl hover:bg-white transition-all duration-300 disabled:opacity-50 shadow-[0_0_25px_rgba(198,161,91,0.25)]"
          >
            <span>{loading ? t('verifying') : t('submit')}</span>
            <ArrowRight className={`w-4 h-4 ${isRtl ? 'rotate-180' : ''}`} aria-hidden="true" />
          </button>
        </form>
      </FadeUp>
    </section>
  )
}
