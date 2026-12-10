'use client'

import { useMemo, useState } from 'react'
import { useLocale } from 'next-intl'
import { CheckCircle2, Gem, Sparkles, X } from 'lucide-react'
import { PulseCrest } from '@/components/PulseCrest'

type Shape =
  | 'round'
  | 'princess'
  | 'cushion'
  | 'oval'
  | 'emerald'
  | 'pear'
  | 'radiant'
  | 'asscher'
  | 'marquise'
  | 'heart'

const SHAPES: Array<{ id: Shape; label: string }> = [
  { id: 'round', label: 'Round' },
  { id: 'princess', label: 'Princess' },
  { id: 'cushion', label: 'Cushion' },
  { id: 'oval', label: 'Oval' },
  { id: 'emerald', label: 'Emerald' },
  { id: 'pear', label: 'Pear' },
  { id: 'radiant', label: 'Radiant' },
  { id: 'asscher', label: 'Asscher' },
  { id: 'marquise', label: 'Marquise' },
  { id: 'heart', label: 'Heart' },
]

const COLORS = ['D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M'] as const
const CLARITIES = ['FL', 'IF', 'VVS1', 'VVS2', 'VS1', 'VS2', 'SI1', 'SI2'] as const
const GRADES = ['Excellent', 'Very Good', 'Good'] as const
const FLUOR = ['None', 'Faint', 'Medium', 'Strong'] as const

function DiamondShapeSvg({ shape, size = 84 }: { shape: Shape; size?: number }) {
  const shapes: Record<Shape, React.ReactNode> = {
    round: (
      <>
        <circle cx="50" cy="50" r="38" fill="url(#gemGrad)" stroke="#C6A15B" strokeWidth="2" />
        <polygon points="50,20 71,35 71,65 50,80 29,65 29,35" fill="none" stroke="#fff" strokeOpacity="0.6" strokeWidth="1.2" />
      </>
    ),
    princess: (
      <>
        <rect x="16" y="16" width="68" height="68" rx="4" fill="url(#gemGrad)" stroke="#C6A15B" strokeWidth="2" />
        <rect x="28" y="28" width="44" height="44" fill="none" stroke="#fff" strokeOpacity="0.6" strokeWidth="1.2" />
      </>
    ),
    cushion: (
      <>
        <rect x="16" y="18" width="68" height="64" rx="18" fill="url(#gemGrad)" stroke="#C6A15B" strokeWidth="2" />
        <rect x="28" y="30" width="44" height="40" rx="10" fill="none" stroke="#fff" strokeOpacity="0.6" strokeWidth="1.2" />
      </>
    ),
    oval: (
      <>
        <ellipse cx="50" cy="50" rx="28" ry="40" fill="url(#gemGrad)" stroke="#C6A15B" strokeWidth="2" />
        <ellipse cx="50" cy="50" rx="16" ry="25" fill="none" stroke="#fff" strokeOpacity="0.6" strokeWidth="1.2" />
      </>
    ),
    emerald: (
      <>
        <polygon points="28,14 72,14 82,24 82,76 72,86 28,86 18,76 18,24" fill="url(#gemGrad)" stroke="#C6A15B" strokeWidth="2" />
        <polygon points="34,26 66,26 72,32 72,68 66,74 34,74 28,68 28,32" fill="none" stroke="#fff" strokeOpacity="0.6" strokeWidth="1.2" />
      </>
    ),
    pear: (
      <>
        <path d="M50 10 C68 35, 80 55, 76 70 C72 84, 62 90, 50 90 C38 90, 28 84, 24 70 C20 55, 32 35, 50 10 Z" fill="url(#gemGrad)" stroke="#C6A15B" strokeWidth="2" />
      </>
    ),
    radiant: (
      <>
        <polygon points="24,14 76,14 84,24 84,76 76,86 24,86 16,76 16,24" fill="url(#gemGrad)" stroke="#C6A15B" strokeWidth="2" />
        <line x1="24" y1="14" x2="76" y2="86" stroke="#fff" strokeOpacity="0.45" strokeWidth="1" />
        <line x1="76" y1="14" x2="24" y2="86" stroke="#fff" strokeOpacity="0.45" strokeWidth="1" />
      </>
    ),
    asscher: (
      <>
        <polygon points="28,16 72,16 84,28 84,72 72,84 28,84 16,72 16,28" fill="url(#gemGrad)" stroke="#C6A15B" strokeWidth="2" />
        <rect x="32" y="32" width="36" height="36" fill="none" stroke="#fff" strokeOpacity="0.6" strokeWidth="1.2" />
      </>
    ),
    marquise: (
      <>
        <path d="M50 8 C74 30, 74 70, 50 92 C26 70, 26 30, 50 8 Z" fill="url(#gemGrad)" stroke="#C6A15B" strokeWidth="2" />
      </>
    ),
    heart: (
      <>
        <path d="M50 86 C20 65, 10 42, 22 25 C31 13, 45 18, 50 28 C55 18, 69 13, 78 25 C90 42, 80 65, 50 86 Z" fill="url(#gemGrad)" stroke="#C6A15B" strokeWidth="2" />
      </>
    ),
  }

  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
      <defs>
        <radialGradient id="gemGrad" cx="35%" cy="30%" r="75%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="45%" stopColor="#dbeafe" />
          <stop offset="100%" stopColor="#93c5fd" />
        </radialGradient>
      </defs>
      {shapes[shape]}
    </svg>
  )
}

export function DiamondCalculatorDemo() {
  const locale = useLocale() as 'en' | 'fa'
  const isRtl = locale === 'fa'

  const [shape, setShape] = useState<Shape>('round')
  const [carat, setCarat] = useState(1.2)
  const [color, setColor] = useState<(typeof COLORS)[number]>('F')
  const [clarity, setClarity] = useState<(typeof CLARITIES)[number]>('VS1')
  const [cut, setCut] = useState<(typeof GRADES)[number]>('Excellent')
  const [polish, setPolish] = useState<(typeof GRADES)[number]>('Excellent')
  const [symmetry, setSymmetry] = useState<(typeof GRADES)[number]>('Excellent')
  const [fluor, setFluor] = useState<(typeof FLUOR)[number]>('None')
  const [currency, setCurrency] = useState<'USD' | 'AED' | 'CAD'>('USD')
  const [quoteSent, setQuoteSent] = useState(false)
  const [quoteModal, setQuoteModal] = useState(false)

  // Synthetic deterministic demo pricing model (no proprietary Rapaport data)
  const valuation = useMemo(() => {
    const shapeMult: Record<Shape, number> = {
      round: 1.18,
      princess: 0.94,
      cushion: 0.96,
      oval: 1.04,
      emerald: 0.98,
      pear: 0.95,
      radiant: 0.93,
      asscher: 0.92,
      marquise: 0.9,
      heart: 0.97,
    }
    const colorIdx = COLORS.indexOf(color)
    const clarityIdx = CLARITIES.indexOf(clarity)
    const colorMult = Math.max(0.55, 1.35 - colorIdx * 0.08)
    const clarityMult = Math.max(0.55, 1.4 - clarityIdx * 0.1)
    const cutMult = cut === 'Excellent' ? 1.08 : cut === 'Very Good' ? 1.0 : 0.92
    const fluorMult = fluor === 'None' ? 1.0 : fluor === 'Faint' ? 0.98 : fluor === 'Medium' ? 0.94 : 0.89
    const tierFactor = Math.pow(carat, 1.65)
    const basePerCarat = 4200

    const usd = Math.round(basePerCarat * tierFactor * shapeMult[shape] * colorMult * clarityMult * cutMult * fluorMult)
    const rates = { USD: 1, AED: 3.6725, CAD: 1.38 }
    const converted = Math.round(usd * rates[currency])
    const perCarat = Math.round(converted / carat)
    return { usd, converted, perCarat }
  }, [shape, carat, color, clarity, cut, fluor, currency])

  const formatMoney = (n: number) =>
    `${n.toLocaleString()} ${currency}`

  return (
    <div className="bg-[#FAF8F4] text-[#141414] min-h-[760px] p-4 sm:p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#e5dfd2] pb-5">
          <div className="flex items-center gap-3">
            <PulseCrest size={34} variant="light" animate={false} />
            <div>
              <h2 className="font-display text-2xl sm:text-3xl text-[#071A2E]">
                {isRtl ? 'محاسبه‌گر هوشمند قیمت الماس AIPulse' : 'AIPulse Bespoke Diamond Configurator'}
              </h2>
              <p className="text-xs text-[#666]">
                {isRtl
                  ? 'ماتریس قیمت‌گذاری دموی غیرواقعی جهت نمایش عملکرد وب‌سرویس Shopify و 4Cs'
                  : 'Synthetic demo valuation matrix • Instant 4Cs + Optical Grade + Multi-Currency'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 bg-white border border-[#ded7c8] rounded-xl p-1">
            {(['USD', 'AED', 'CAD'] as const).map((cur) => (
              <button
                key={cur}
                onClick={() => setCurrency(cur)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  currency === cur ? 'bg-[#071A2E] text-gold' : 'text-[#555] hover:text-[#071A2E]'
                }`}
              >
                {cur}
              </button>
            ))}
          </div>
        </div>

        <div className="grid lg:grid-cols-[1.25fr_0.9fr] gap-6">
          {/* Left Controls */}
          <div className="space-y-6 bg-white border border-[#e5dfd2] rounded-2xl p-6 shadow-sm">
            {/* Shape Grid */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#071A2E] mb-3">
                1. {isRtl ? 'انتخاب برش (Shape)' : 'Select Diamond Shape'}
              </label>
              <div className="grid grid-cols-5 gap-2">
                {SHAPES.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => setShape(s.id)}
                    className={`p-2 rounded-xl border flex flex-col items-center gap-1 transition-all ${
                      shape === s.id
                        ? 'border-[#C6A15B] bg-[#faf4e8] ring-1 ring-[#C6A15B]'
                        : 'border-[#ebe5d9] hover:border-[#C6A15B]/50'
                    }`}
                  >
                    <DiamondShapeSvg shape={s.id} size={36} />
                    <span className="text-[11px] font-medium text-[#071A2E]">{s.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Carat Slider */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-bold uppercase tracking-wider text-[#071A2E]">
                  2. {isRtl ? 'وزن قیراط (Carat)' : 'Carat Weight'}
                </label>
                <span className="font-mono text-sm font-bold text-[#8a651f]">
                  {carat.toFixed(2)} ct
                </span>
              </div>
              <input
                type="range"
                min={0.3}
                max={5.0}
                step={0.05}
                value={carat}
                onChange={(e) => setCarat(parseFloat(e.target.value))}
                className="w-full accent-[#071A2E]"
              />
              <div className="flex gap-2 mt-2">
                {[0.5, 1.0, 1.5, 2.0, 3.0].map((v) => (
                  <button
                    key={v}
                    onClick={() => setCarat(v)}
                    className={`px-2.5 py-1 rounded-lg text-xs border ${
                      Math.abs(carat - v) < 0.01
                        ? 'bg-[#071A2E] text-gold border-[#071A2E]'
                        : 'border-[#e5dfd2] text-[#555]'
                    }`}
                  >
                    {v.toFixed(2)} ct
                  </button>
                ))}
              </div>
            </div>

            {/* Color */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#071A2E] mb-2">
                3. {isRtl ? 'درجه رنگ (Color)' : 'Color Grade'}
              </label>
              <div className="grid grid-cols-10 gap-1.5">
                {COLORS.map((c) => (
                  <button
                    key={c}
                    onClick={() => setColor(c)}
                    className={`py-2 rounded-lg text-xs font-bold border transition-colors ${
                      color === c
                        ? 'bg-[#071A2E] text-gold border-[#071A2E]'
                        : 'border-[#e5dfd2] text-[#333] hover:border-[#C6A15B]'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>

            {/* Clarity */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#071A2E] mb-2">
                4. {isRtl ? 'درجه پاکی (Clarity)' : 'Clarity Grade'}
              </label>
              <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5">
                {CLARITIES.map((cl) => (
                  <button
                    key={cl}
                    onClick={() => setClarity(cl)}
                    className={`py-2 rounded-lg text-xs font-bold border transition-colors ${
                      clarity === cl
                        ? 'bg-[#071A2E] text-gold border-[#071A2E]'
                        : 'border-[#e5dfd2] text-[#333] hover:border-[#C6A15B]'
                    }`}
                  >
                    {cl}
                  </button>
                ))}
              </div>
            </div>

            {/* Cut / Polish / Symmetry / Fluorescence */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
              {[
                { label: 'Cut', val: cut, set: setCut, opts: GRADES },
                { label: 'Polish', val: polish, set: setPolish, opts: GRADES },
                { label: 'Symmetry', val: symmetry, set: setSymmetry, opts: GRADES },
                { label: 'Fluorescence', val: fluor, set: setFluor, opts: FLUOR },
              ].map((field) => (
                <div key={field.label}>
                  <label className="block text-[11px] font-semibold text-[#555] mb-1">
                    {field.label}
                  </label>
                  <select
                    value={field.val}
                    onChange={(e) => (field.set as (v: string) => void)(e.target.value)}
                    className="w-full border border-[#dfd8ca] rounded-lg px-2.5 py-2 text-xs bg-[#FAF8F4]"
                  >
                    {field.opts.map((o) => (
                      <option key={o} value={o}>
                        {o}
                      </option>
                    ))}
                  </select>
                </div>
              ))}
            </div>
          </div>

          {/* Right Live Valuation Card */}
          <div className="bg-[#071A2E] text-white rounded-2xl p-6 sm:p-8 flex flex-col justify-between shadow-xl border border-gold/30">
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <span className="text-[11px] uppercase tracking-widest text-gold font-semibold">
                  {isRtl ? 'ارزش تخمینی الماس' : 'Live Valuation'}
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] text-emerald-300">
                  <Sparkles className="w-3.5 h-3.5" />
                  Server-Calculated
                </span>
              </div>

              <div className="flex items-center justify-center py-4 bg-ink-navy/60 rounded-2xl border border-white/10">
                <DiamondShapeSvg shape={shape} size={130} />
              </div>

              <div className="text-center space-y-1">
                <p className="text-xs text-silver">
                  {carat.toFixed(2)} ct {shape.toUpperCase()} • {color} / {clarity} • {cut}
                </p>
                <p className="text-4xl font-display text-gold font-light">
                  {formatMoney(valuation.converted)}
                </p>
                <p className="text-xs text-silver font-mono">
                  ({formatMoney(valuation.perCarat)} / ct)
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2.5 text-xs bg-ink-navy/70 border border-white/10 rounded-xl p-4">
                <div><span className="text-silver">Cut:</span> <strong className="text-white">{cut}</strong></div>
                <div><span className="text-silver">Polish:</span> <strong className="text-white">{polish}</strong></div>
                <div><span className="text-silver">Symmetry:</span> <strong className="text-white">{symmetry}</strong></div>
                <div><span className="text-silver">Fluor:</span> <strong className="text-white">{fluor}</strong></div>
              </div>
            </div>

            <div className="pt-6 space-y-3">
              <button
                onClick={() => {
                  setQuoteSent(false)
                  setQuoteModal(true)
                }}
                className="w-full py-3.5 rounded-xl bg-gold text-deep-navy font-semibold text-xs uppercase tracking-wider hover:bg-white transition-colors inline-flex items-center justify-center gap-2"
              >
                <Gem className="w-4 h-4" />
                <span>{isRtl ? 'ثبت درخواست این الماس' : 'Request Custom Sourcing'}</span>
              </button>
              <p className="text-[11px] text-center text-silver/80">
                {isRtl
                  ? 'در نسخه تولیدی، این درخواست مستقیم به پیش‌فاکتور Shopify تبدیل می‌شود.'
                  : 'In production, creates an instant Shopify Draft Order in AED.'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {quoteModal && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="bg-white text-[#141414] w-full max-w-md rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-xl text-[#071A2E]">
                {isRtl ? 'درخواست تامین الماس سفارشی' : 'Custom Diamond Request'}
              </h3>
              <button onClick={() => setQuoteModal(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            {quoteSent ? (
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 text-xs text-emerald-900 flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />
                <span>
                  {isRtl
                    ? 'درخواست آزمایشی با موفقیت ثبت شد! کد پیگیری: REQ-9021'
                    : 'Demo quote submitted! Reference #REQ-9021'}
                </span>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  setQuoteSent(true)
                }}
                className="space-y-3"
              >
                <div className="text-xs bg-[#FAF8F4] border border-[#e5dfd2] rounded-xl p-3">
                  <strong>Spec:</strong> {carat.toFixed(2)} ct {shape.toUpperCase()} • {color}/{clarity} • {formatMoney(valuation.converted)}
                </div>
                <input
                  required
                  placeholder={isRtl ? 'نام شما' : 'Client Name'}
                  className="w-full border border-[#ddd] rounded-xl px-3 py-2 text-xs"
                />
                <input
                  required
                  type="email"
                  placeholder="client@example.com"
                  className="w-full border border-[#ddd] rounded-xl px-3 py-2 text-xs"
                />
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-[#071A2E] text-white text-xs font-semibold"
                >
                  {isRtl ? 'ارسال درخواست' : 'Submit Request'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
