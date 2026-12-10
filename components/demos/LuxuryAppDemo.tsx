'use client'

import { useEffect, useState } from 'react'
import { useLocale } from 'next-intl'
import {
  Bookmark,
  Crown,
  Gift,
  Globe,
  Home,
  MessageCircle,
  QrCode,
  Search,
  ShoppingBag,
  Sparkles,
  ToggleLeft,
  ToggleRight,
  X,
} from 'lucide-react'
import { PulseCrest } from '@/components/PulseCrest'

type AppLang = 'en' | 'fa' | 'ar'
type Region = 'dubai' | 'tehran'
type Tab = 'home' | 'shop' | 'saved'

interface Product {
  id: string
  sku: string
  category: 'rings' | 'bracelets' | 'necklaces'
  title: { en: string; fa: string; ar: string }
  metal: string
  priceAed: number
  carat: string
}

const PRODUCTS: Product[] = [
  {
    id: 'p1',
    sku: 'AP-RNG-101',
    category: 'rings',
    title: { en: 'Solstice Diamond Ring', fa: 'انگشتر سولستیس الماس', ar: 'خاتم سولستيس الماس' },
    metal: '18K Rose Gold',
    priceAed: 18500,
    carat: '1.20 ct VS1',
  },
  {
    id: 'p2',
    sku: 'AP-BRC-204',
    category: 'bracelets',
    title: { en: 'Aurora Pavé Bangle', fa: 'دستبند آرورا پاوِه', ar: 'سوار أورورا مرصع' },
    metal: '18K Yellow Gold',
    priceAed: 24900,
    carat: '1.85 ct VVS2',
  },
  {
    id: 'p3',
    sku: 'AP-NCK-309',
    category: 'necklaces',
    title: { en: 'Celestial Emerald Pendant', fa: 'گردنبند زمرد سلستیال', ar: 'قلادة الزمرد السماوية' },
    metal: '18K White Gold',
    priceAed: 31200,
    carat: '2.10 ct Emerald',
  },
  {
    id: 'p4',
    sku: 'AP-RNG-118',
    category: 'rings',
    title: { en: 'Horizon Band 18K', fa: 'حلقه هورایزن ۱۸ عیار', ar: 'خاتم هورايزون ذهب ١٨' },
    metal: '18K Champagne Gold',
    priceAed: 9400,
    carat: '0.45 ct IF',
  },
]

export function LuxuryAppDemo() {
  const siteLocale = useLocale() as 'en' | 'fa'
  const isSiteRtl = siteLocale === 'fa'

  const [appLang, setAppLang] = useState<AppLang>(siteLocale)
  const [region, setRegion] = useState<Region>('dubai')
  const [tab, setTab] = useState<Tab>('home')
  const [catFilter, setCatFilter] = useState<'all' | 'rings' | 'bracelets' | 'necklaces'>('all')
  const [search, setSearch] = useState('')
  const [savedIds, setSavedIds] = useState<string[]>(['p1'])
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const [qrTick, setQrTick] = useState(60)
  const [qrToken, setQrToken] = useState('AP-VIP-9482-DUBAI')

  // Admin panel states
  const [offerActive, setOfferActive] = useState(true)
  const [offerTitle, setOfferTitle] = useState('Private Preview: 15% Early Access on Autumn Vault')
  const [popupShown, setPopupShown] = useState(false)
  const [conciergeToast, setConciergeToast] = useState('')

  useEffect(() => {
    const timer = setInterval(() => {
      setQrTick((t) => {
        if (t <= 1) {
          setQrToken(
            `AP-VIP-${Math.floor(1000 + Math.random() * 9000)}-${region.toUpperCase()}`
          )
          return 60
        }
        return t - 1
      })
    }, 1000)
    return () => clearInterval(timer)
  }, [region])

  const appRtl = appLang === 'fa' || appLang === 'ar'

  const filteredProducts = PRODUCTS.filter((p) => {
    if (catFilter !== 'all' && p.category !== catFilter) return false
    if (!search.trim()) return true
    return (
      p.title[appLang].toLowerCase().includes(search.toLowerCase()) ||
      p.sku.toLowerCase().includes(search.toLowerCase())
    )
  })

  const toggleSave = (id: string) => {
    setSavedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
  }

  return (
    <div className="bg-[#09121d] text-white p-4 sm:p-8 min-h-[760px]">
      <div className="max-w-6xl mx-auto grid lg:grid-cols-[400px_1fr] gap-8 items-start">
        {/* Left: Interactive Mobile Phone Frame */}
        <div className="mx-auto w-full max-w-[380px] rounded-[42px] border-[6px] border-[#263648] bg-[#FAF8F4] text-[#141414] shadow-[0_25px_70px_rgba(0,0,0,0.6)] overflow-hidden flex flex-col h-[700px] relative">
          {/* Status Notch */}
          <div className="bg-[#111923] text-white px-5 py-2.5 flex items-center justify-between text-[10px]">
            <span className="font-mono">09:41</span>
            <div className="w-20 h-4 bg-black rounded-full" />
            <span className="uppercase font-semibold text-gold">{region}</span>
          </div>

          {/* App Header */}
          <div
            dir={appRtl ? 'rtl' : 'ltr'}
            className="bg-white border-b border-[#ece7dc] px-4 py-3 flex items-center justify-between"
          >
            <div className="flex items-center gap-2">
              <PulseCrest size={22} variant="light" animate={false} />
              <span className="font-display font-semibold text-base tracking-wide text-[#071A2E]">
                AIPulse Atelier
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              {(['en', 'fa', 'ar'] as AppLang[]).map((l) => (
                <button
                  key={l}
                  onClick={() => setAppLang(l)}
                  className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                    appLang === l
                      ? 'bg-[#071A2E] text-gold'
                      : 'bg-[#f1ede4] text-[#555]'
                  }`}
                >
                  {l}
                </button>
              ))}
            </div>
          </div>

          {/* Phone Body */}
          <div
            dir={appRtl ? 'rtl' : 'ltr'}
            className="flex-1 overflow-y-auto p-4 space-y-4"
          >
            {tab === 'home' && (
              <>
                {/* VIP Card with Live Rotating QR */}
                <div className="rounded-2xl bg-gradient-to-br from-[#071A2E] via-[#102A43] to-[#1a3a58] text-white p-4 shadow-lg border border-gold/40 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Crown className="w-4 h-4 text-gold" />
                      <span className="text-xs font-semibold text-gold uppercase tracking-wider">
                        {region === 'dubai' ? 'Royal Gold • Dubai' : 'Private Tier • Tehran'}
                      </span>
                    </div>
                    <span className="text-[10px] font-mono text-silver">
                      QR {qrTick}s
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-xs text-silver">
                        {appLang === 'fa' ? 'عضو ویژه' : appLang === 'ar' ? 'عضو مميز' : 'VIP Member'}
                      </p>
                      <p className="text-base font-display font-semibold">Nadia Mansouri</p>
                      <p className="text-xs text-gold mt-1 font-mono">
                        {region === 'dubai' ? '12,450 PTS' : '8,200 PTS (Isolated)'}
                      </p>
                    </div>
                    <div className="bg-white p-2 rounded-xl text-[#071A2E] flex flex-col items-center">
                      <QrCode className="w-12 h-12" />
                      <span className="text-[8px] font-mono mt-0.5">{qrToken.slice(-6)}</span>
                    </div>
                  </div>
                </div>

                {/* Live Offer Banner (Synced with Admin Toggle) */}
                {offerActive && (
                  <button
                    onClick={() => setPopupShown(true)}
                    className="w-full text-start rounded-2xl bg-[#efe6d2] border border-[#C6A15B] p-3.5 flex items-center justify-between gap-3 hover:bg-[#e8dcc0] transition-colors"
                  >
                    <div className="flex items-center gap-2.5">
                      <Gift className="w-5 h-5 text-[#8a651f] shrink-0" />
                      <div>
                        <p className="text-[10px] uppercase tracking-wider font-bold text-[#8a651f]">
                          {appLang === 'fa' ? 'پیشنهاد ویژه VIP' : 'VIP Privilege'}
                        </p>
                        <p className="text-xs font-semibold text-[#1f1a12]">{offerTitle}</p>
                      </div>
                    </div>
                    <Sparkles className="w-4 h-4 text-[#8a651f] shrink-0" />
                  </button>
                )}

                {/* Collections Grid */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-[#071A2E]">
                      {appLang === 'fa' ? 'کلکسیون‌های منتخب' : 'Curated Collections'}
                    </h3>
                    <button
                      onClick={() => setTab('shop')}
                      className="text-[11px] font-semibold text-[#8a651f]"
                    >
                      {appLang === 'fa' ? 'مشاهده همه' : 'Explore →'}
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    {(['rings', 'bracelets'] as const).map((cat) => (
                      <button
                        key={cat}
                        onClick={() => {
                          setCatFilter(cat)
                          setTab('shop')
                        }}
                        className="rounded-xl bg-white border border-[#e6dfd1] p-3 text-start hover:border-[#C6A15B] transition-colors"
                      >
                        <div className="h-16 rounded-lg bg-gradient-to-br from-[#071A2E] to-[#1a334d] flex items-center justify-center mb-2">
                          <Sparkles className="w-6 h-6 text-gold" />
                        </div>
                        <p className="text-xs font-semibold capitalize text-[#071A2E]">{cat}</p>
                        <p className="text-[10px] text-[#777]">18K Signature</p>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Concierge Button */}
                <button
                  onClick={() =>
                    setConciergeToast(
                      region === 'dubai'
                        ? 'Connecting to Dubai Boutique Concierge...'
                        : 'Connecting to Tehran Private Concierge...'
                    )
                  }
                  className="w-full rounded-xl bg-[#071A2E] text-white py-3 px-4 text-xs font-semibold flex items-center justify-center gap-2"
                >
                  <MessageCircle className="w-4 h-4 text-gold" />
                  <span>
                    {appLang === 'fa'
                      ? 'گفتگو با مشاور اختصاصی'
                      : 'Private Concierge WhatsApp'}
                  </span>
                </button>
                {conciergeToast && (
                  <p className="text-[11px] text-center text-emerald-700 font-medium">
                    {conciergeToast}
                  </p>
                )}
              </>
            )}

            {tab === 'shop' && (
              <div className="space-y-3">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-gray-400 absolute top-1/2 -translate-y-1/2 start-3" />
                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder={appLang === 'fa' ? 'جستجوی جواهر یا کد...' : 'Search pieces or SKU...'}
                    className="w-full bg-white border border-[#e6dfd1] rounded-xl py-2 ps-8 pe-3 text-xs"
                  />
                </div>
                <div className="flex gap-1.5 overflow-x-auto pb-1">
                  {(['all', 'rings', 'bracelets', 'necklaces'] as const).map((c) => (
                    <button
                      key={c}
                      onClick={() => setCatFilter(c)}
                      className={`px-3 py-1 rounded-full text-[10px] font-semibold capitalize shrink-0 ${
                        catFilter === c
                          ? 'bg-[#071A2E] text-gold'
                          : 'bg-white border border-[#e6dfd1] text-[#555]'
                      }`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  {filteredProducts.map((p) => {
                    const isSaved = savedIds.includes(p.id)
                    return (
                      <div
                        key={p.id}
                        className="bg-white border border-[#e6dfd1] rounded-xl p-2.5 flex flex-col justify-between space-y-2"
                      >
                        <button
                          onClick={() => setSelectedProduct(p)}
                          className="text-start space-y-1.5"
                        >
                          <div className="h-20 rounded-lg bg-[#0b1c2e] flex items-center justify-center">
                            <Sparkles className="w-6 h-6 text-gold" />
                          </div>
                          <p className="text-[10px] font-mono text-[#8a651f]">{p.sku}</p>
                          <p className="text-xs font-semibold text-[#071A2E] leading-snug">
                            {p.title[appLang]}
                          </p>
                          <p className="text-[11px] font-bold text-[#333]">
                            {region === 'dubai'
                              ? `${p.priceAed.toLocaleString()} AED`
                              : 'Private Inquiry'}
                          </p>
                        </button>
                        <button
                          onClick={() => toggleSave(p.id)}
                          className={`text-[10px] py-1 rounded-lg border font-medium ${
                            isSaved
                              ? 'bg-gold/20 border-gold text-[#6c4f17]'
                              : 'border-[#e6dfd1] text-[#666]'
                          }`}
                        >
                          {isSaved ? '★ Saved' : '☆ Save'}
                        </button>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}

            {tab === 'saved' && (
              <div className="space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#071A2E]">
                  {appLang === 'fa' ? 'آیتم‌های ذخیره‌شده' : 'Saved Pieces'} ({savedIds.length})
                </h3>
                {PRODUCTS.filter((p) => savedIds.includes(p.id)).map((p) => (
                  <div
                    key={p.id}
                    className="bg-white border border-[#e6dfd1] rounded-xl p-3 flex items-center justify-between"
                  >
                    <div>
                      <p className="text-xs font-semibold text-[#071A2E]">{p.title[appLang]}</p>
                      <p className="text-[10px] text-[#777]">
                        {p.metal} • {p.carat}
                      </p>
                    </div>
                    <button
                      onClick={() => toggleSave(p.id)}
                      className="text-xs text-red-600 font-semibold"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Bottom Tab Bar */}
          <div className="bg-white border-t border-[#e6dfd1] px-4 py-2 grid grid-cols-3 gap-1">
            {[
              { id: 'home', icon: Home, label: 'Home' },
              { id: 'shop', icon: ShoppingBag, label: 'Jewelry' },
              { id: 'saved', icon: Bookmark, label: `Saved (${savedIds.length})` },
            ].map((tItem) => {
              const Icon = tItem.icon
              const active = tab === tItem.id
              return (
                <button
                  key={tItem.id}
                  onClick={() => setTab(tItem.id as Tab)}
                  className={`flex flex-col items-center py-1 rounded-lg text-[10px] font-semibold ${
                    active ? 'text-[#071A2E]' : 'text-gray-400'
                  }`}
                >
                  <Icon className={`w-4 h-4 mb-0.5 ${active ? 'text-[#C6A15B]' : ''}`} />
                  <span>{tItem.label}</span>
                </button>
              )
            })}
          </div>

          {/* Product Detail Overlay inside Phone */}
          {selectedProduct && (
            <div className="absolute inset-0 bg-black/50 flex items-end z-20">
              <div className="bg-white w-full rounded-t-3xl p-5 space-y-3 text-[#141414]">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono text-[#8a651f]">{selectedProduct.sku}</span>
                  <button onClick={() => setSelectedProduct(null)}>
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <h4 className="font-display text-xl font-semibold text-[#071A2E]">
                  {selectedProduct.title[appLang]}
                </h4>
                <p className="text-xs text-[#555]">
                  {selectedProduct.metal} • {selectedProduct.carat}
                </p>
                <p className="text-base font-bold text-[#071A2E]">
                  {region === 'dubai'
                    ? `${selectedProduct.priceAed.toLocaleString()} AED`
                    : 'Showroom Viewing Only'}
                </p>
                <button
                  onClick={() => {
                    setSelectedProduct(null)
                    setConciergeToast(`Requested private viewing for ${selectedProduct.sku}`)
                    setTab('home')
                  }}
                  className="w-full py-2.5 rounded-xl bg-[#071A2E] text-white text-xs font-semibold"
                >
                  Request Private Viewing
                </button>
              </div>
            </div>
          )}

          {/* Offer Popup */}
          {popupShown && (
            <div className="absolute inset-0 bg-black/60 flex items-center justify-center p-5 z-30">
              <div className="bg-white rounded-2xl p-5 space-y-3 text-center">
                <Crown className="w-8 h-8 text-gold mx-auto" />
                <h4 className="font-display text-lg font-bold text-[#071A2E]">VIP Invitation</h4>
                <p className="text-xs text-[#444]">{offerTitle}</p>
                <button
                  onClick={() => setPopupShown(false)}
                  className="w-full py-2 rounded-xl bg-[#071A2E] text-white text-xs font-semibold"
                >
                  Close
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right: Region Isolation + Live Admin Offer Panel */}
        <div className="space-y-6">
          <div className="bg-ink-navy/80 border border-gold/25 rounded-2xl p-6 space-y-4">
            <div className="flex items-center gap-2 text-gold">
              <Globe className="w-5 h-5" />
              <h2 className="font-display text-2xl text-white">
                {isSiteRtl
                  ? 'کنترل منطقه و همگام‌سازی زنده پنل ادمین'
                  : 'Region Isolation & Live Admin Offer CMS'}
              </h2>
            </div>
            <p className="text-sm text-silver leading-relaxed">
              {isSiteRtl
                ? 'این اپلیکیشن موبایل (iOS/Android) دو منطقه کاملاً مجزا دارد: در حالت دبی، باشگاه مشتریان به فروشگاه آنلاین متصل است و قیمت‌ها به درهم نمایش داده می‌شوند؛ در حالت تهران، سیستم وفاداری کاملاً ایزوله و مستقل است.'
                : 'Built with React Native (Expo) + TypeScript backend. Switch the home region below or toggle VIP offers from the Admin CMS and watch the mobile app update live.'}
            </p>

            {/* Region Switcher */}
            <div className="space-y-2">
              <label className="text-xs text-silver uppercase tracking-wider">
                {isSiteRtl ? 'منطقه مشتری (Home Region)' : 'Customer Home Region'}
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => setRegion('dubai')}
                  className={`p-3.5 rounded-xl border text-start transition-all ${
                    region === 'dubai'
                      ? 'bg-gold/15 border-gold text-white'
                      : 'bg-deep-navy border-white/10 text-silver'
                  }`}
                >
                  <p className="font-semibold text-sm">Dubai (AED + E-Commerce)</p>
                  <p className="text-[11px] opacity-80 mt-0.5">
                    {isSiteRtl ? 'نمایش قیمت درهم و خرید آنلاین' : 'Synced loyalty & live store prices'}
                  </p>
                </button>
                <button
                  onClick={() => setRegion('tehran')}
                  className={`p-3.5 rounded-xl border text-start transition-all ${
                    region === 'tehran'
                      ? 'bg-gold/15 border-gold text-white'
                      : 'bg-deep-navy border-white/10 text-silver'
                  }`}
                >
                  <p className="font-semibold text-sm">Tehran (Isolated Loyalty)</p>
                  <p className="text-[11px] opacity-80 mt-0.5">
                    {isSiteRtl ? 'باشگاه وفاداری مجزا بدون سینک آنلاین' : 'Isolated club tier, showroom-only prices'}
                  </p>
                </button>
              </div>
            </div>
          </div>

          {/* Admin Offer Controls */}
          <div className="bg-ink-navy/80 border border-white/10 rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-xl text-white">
                {isSiteRtl ? 'مدیریت زنده پیشنهادهای VIP (/admin)' : 'Live Admin Offer Manager (/admin)'}
              </h3>
              <button
                onClick={() => setOfferActive(!offerActive)}
                className="inline-flex items-center gap-2 text-xs font-semibold text-gold"
              >
                {offerActive ? (
                  <ToggleRight className="w-7 h-7 text-emerald-400" />
                ) : (
                  <ToggleLeft className="w-7 h-7 text-silver" />
                )}
                <span>{offerActive ? 'Active' : 'Hidden'}</span>
              </button>
            </div>
            <div>
              <label className="block text-xs text-silver mb-1.5">
                {isSiteRtl ? 'متن بنر پیشنهاد ویژه در اپلیکیشن:' : 'Live In-App Offer Headline:'}
              </label>
              <input
                value={offerTitle}
                onChange={(e) => setOfferTitle(e.target.value)}
                className="w-full bg-deep-navy border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white focus:border-gold outline-none"
              />
            </div>
            <div className="grid sm:grid-cols-3 gap-3 pt-2 text-xs">
              <div className="bg-deep-navy/80 border border-white/10 rounded-xl p-3">
                <p className="text-gold font-semibold">Dynamic QR Security</p>
                <p className="text-silver mt-1">Rotates every 60s to prevent screenshot sharing at POS.</p>
              </div>
              <div className="bg-deep-navy/80 border border-white/10 rounded-xl p-3">
                <p className="text-gold font-semibold">OTP + Biometrics</p>
                <p className="text-silver mt-1">Email OTP login + Face ID / Fingerprint guard.</p>
              </div>
              <div className="bg-deep-navy/80 border border-white/10 rounded-xl p-3">
                <p className="text-gold font-semibold">Trilingual UI</p>
                <p className="text-silver mt-1">Instant EN / FA / AR switching with RTL mirroring.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
