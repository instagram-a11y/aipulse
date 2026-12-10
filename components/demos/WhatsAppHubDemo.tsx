'use client'

import { useMemo, useState } from 'react'
import { useLocale } from 'next-intl'
import {
  Bot,
  CheckCheck,
  Lock,
  MessageCircle,
  Search,
  Send,
  Shield,
  Tag,
  UserPlus,
} from 'lucide-react'
import { PulseCrest } from '@/components/PulseCrest'

type BranchId =
  | 'online'
  | 'flagship'
  | 'harbor'
  | 'avenue'
  | 'airport'
  | 'downtown'
  | 'palm'

interface WaMessage {
  id: string
  from: 'customer' | 'agent' | 'bot' | 'note'
  senderName: string
  text: string
  time: string
}

interface WaConversation {
  id: string
  customerName: string
  phoneMasked: string
  branch: BranchId
  assignee: string
  status: 'open' | 'resolved'
  tags: string[]
  boundPermanently: boolean
  messages: WaMessage[]
}

const BRANCHES: Array<{ id: BranchId; en: string; fa: string; agent: string }> = [
  { id: 'online', en: 'Online Store Team', fa: 'فروشگاه آنلاین', agent: 'Tina F.' },
  { id: 'flagship', en: 'Flagship Gallery', fa: 'گالری مرکزی', agent: 'Reza K.' },
  { id: 'harbor', en: 'Harbor Boutique', fa: 'گالری بندر', agent: 'Saman P.' },
  { id: 'avenue', en: 'Avenue Suite', fa: 'گالری اونیو', agent: 'Nadia R.' },
  { id: 'airport', en: 'CIP Lounge Gallery', fa: 'گالری CIP', agent: 'Aria M.' },
  { id: 'downtown', en: 'Downtown Plaza', fa: 'گالری پلازا', agent: 'Saina T.' },
  { id: 'palm', en: 'Marina Mall', fa: 'گالری مارینا', agent: 'Sadaf N.' },
]

const INITIAL_CONVERSATIONS: WaConversation[] = [
  {
    id: 'c1',
    customerName: 'Layla Al-Mansoor',
    phoneMasked: '+971 50 *** 4821',
    branch: 'online',
    assignee: 'Tina F.',
    status: 'open',
    tags: ['order-price', 'vip-inquiry'],
    boundPermanently: true,
    messages: [
      { id: 'w1', from: 'customer', senderName: 'Layla', text: 'سلام، قیمت دستبند کلکسیون جدید چقدره؟', time: '11:02' },
      {
        id: 'w2',
        from: 'bot',
        senderName: 'AIPulse Menu Bot',
        text: 'Welcome ✨\n1. Order Tracking | پیگیری سفارش\n2. Price, Info & Order | استعلام قیمت و ثبت سفارش',
        time: '11:02',
      },
      { id: 'w3', from: 'customer', senderName: 'Layla', text: '2', time: '11:03' },
      {
        id: 'w4',
        from: 'bot',
        senderName: 'AIPulse Menu Bot',
        text: 'پیام شما ثبت شد؛ کارشناس فروش آنلاین در اولین فرصت با شما گفتگو خواهد کرد. 🙏',
        time: '11:03',
      },
      {
        id: 'w5',
        from: 'note',
        senderName: 'Tina F. (Private Note)',
        text: 'Checked SKU AP-BRC-209 in POS — 1 unit in stock at Marina Mall.',
        time: '11:05',
      },
    ],
  },
  {
    id: 'c2',
    customerName: 'Parsa Rahimi',
    phoneMasked: '+98 912 *** 7710',
    branch: 'flagship',
    assignee: 'Reza K.',
    status: 'open',
    tags: ['order-tracking', 'flagship'],
    boundPermanently: true,
    messages: [
      { id: 'w6', from: 'customer', senderName: 'Parsa', text: 'سلام وقت بخیر، وضعیت سفارش رینگ من چی شد؟', time: '10:20' },
      {
        id: 'w7',
        from: 'bot',
        senderName: 'AIPulse Menu Bot',
        text: 'Selected: 1 (Order Tracking) → 2 (Flagship Gallery). Bound permanently to Flagship Gallery.',
        time: '10:21',
      },
      {
        id: 'w8',
        from: 'agent',
        senderName: 'Reza K.',
        text: 'سلام آقای رحیمی، حلقه در مرحله پولیش نهایی است و ساعت ۱۷ آماده تحویل در گالری می‌باشد.',
        time: '10:26',
      },
    ],
  },
]

const QUICK_REPLIES = [
  {
    label: { en: 'Price & Spec', fa: 'ارسال قیمت و مشخصات' },
    text: 'This piece is crafted in 18K Gold with VVS1 diamonds. Price: 14,800 AED (VAT incl.). Shall we reserve it for viewing?',
  },
  {
    label: { en: 'Ready for Pickup', fa: 'آماده تحویل در شعبه' },
    text: 'سفارش شما آماده تحویل در گالری است. با در دست داشتن کد پیگیری می‌توانید تشریف بیاورید. 🙏',
  },
]

export function WhatsAppHubDemo() {
  const locale = useLocale() as 'en' | 'fa'
  const isRtl = locale === 'fa'

  const [convs, setConvs] = useState<WaConversation[]>(INITIAL_CONVERSATIONS)
  const [activeId, setActiveId] = useState<string>('c1')
  const [roleView, setRoleView] = useState<'admin' | 'online' | 'flagship'>('admin')
  const [search, setSearch] = useState('')
  const [replyMode, setReplyMode] = useState<'agent' | 'note'>('agent')
  const [draft, setDraft] = useState('')

  // Bot Simulator state
  const [botStep, setBotStep] = useState<'idle' | 'main_menu' | 'branch_menu' | 'routed'>('idle')
  const [simCustomerMsg, setSimCustomerMsg] = useState('')
  const [simLog, setSimLog] = useState<Array<{ who: 'user' | 'bot'; text: string }>>([])

  const visibleConvs = useMemo(() => {
    return convs.filter((c) => {
      if (roleView === 'flagship' && c.branch !== 'flagship') return false
      if (!search.trim()) return true
      const q = search.toLowerCase()
      return c.customerName.toLowerCase().includes(q) || c.phoneMasked.includes(q)
    })
  }, [convs, roleView, search])

  const activeConv = convs.find((c) => c.id === activeId) ?? visibleConvs[0] ?? convs[0]

  const sendReply = () => {
    if (!draft.trim() || !activeConv) return
    const now = new Date()
    const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
    setConvs((prev) =>
      prev.map((c) =>
        c.id === activeConv.id
          ? {
              ...c,
              messages: [
                ...c.messages,
                {
                  id: `m-${Date.now()}`,
                  from: replyMode,
                  senderName:
                    replyMode === 'note'
                      ? `${c.assignee} (Private Note)`
                      : c.assignee,
                  text: draft.trim(),
                  time,
                },
              ],
            }
          : c
      )
    )
    setDraft('')
  }

  const handleBotSimSend = (inputOverride?: string) => {
    const val = (inputOverride ?? simCustomerMsg).trim()
    if (!val) return
    const nextLog: Array<{ who: 'user' | 'bot'; text: string }> = [
      ...simLog,
      { who: 'user', text: val },
    ]

    if (botStep === 'idle') {
      nextLog.push({
        who: 'bot',
        text: 'سلام، به گالری خوش آمدید ✨\nWelcome to AIPulse Luxury Concierge.\n1. پیگیری سفارش | Order Tracking\n2. استعلام قیمت و ثبت سفارش | Price & Order',
      })
      setBotStep('main_menu')
    } else if (botStep === 'main_menu') {
      if (val === '2') {
        nextLog.push({
          who: 'bot',
          text: '✅ Routed permanently to Online Store Team (Tina F.) with tags [order-price]. Future messages skip menus!',
        })
        setBotStep('routed')
        const newConv: WaConversation = {
          id: `c-${Date.now()}`,
          customerName: 'New Guest (Bot Demo)',
          phoneMasked: '+971 55 *** 9012',
          branch: 'online',
          assignee: 'Tina F.',
          status: 'open',
          tags: ['order-price', 'auto-routed'],
          boundPermanently: true,
          messages: nextLog.map((item, idx) => ({
            id: `sim-${idx}`,
            from: item.who === 'user' ? 'customer' : 'bot',
            senderName: item.who === 'user' ? 'New Guest' : 'AIPulse Menu Bot',
            text: item.text,
            time: 'Now',
          })),
        }
        setConvs((prev) => [newConv, ...prev])
        setActiveId(newConv.id)
      } else {
        nextLog.push({
          who: 'bot',
          text: 'سفارش خود را در کدام شعبه ثبت کرده‌اید؟\n1. Online Store\n2. Flagship Gallery\n3. Harbor Boutique',
        })
        setBotStep('branch_menu')
      }
    } else if (botStep === 'branch_menu') {
      const target: BranchId = val === '2' ? 'flagship' : val === '3' ? 'harbor' : 'online'
      const b = BRANCHES.find((x) => x.id === target)!
      nextLog.push({
        who: 'bot',
        text: `✅ Bound permanently to ${b[locale]} (${b.agent}). Ticket opened in shared console!`,
      })
      setBotStep('routed')
      const newConv: WaConversation = {
        id: `c-${Date.now()}`,
        customerName: 'New Guest (Branch Bound)',
        phoneMasked: '+971 52 *** 3344',
        branch: target,
        assignee: b.agent,
        status: 'open',
        tags: ['order-tracking', target],
        boundPermanently: true,
        messages: nextLog.map((item, idx) => ({
          id: `sim-${idx}`,
          from: item.who === 'user' ? 'customer' : 'bot',
          senderName: item.who === 'user' ? 'New Guest' : 'AIPulse Menu Bot',
          text: item.text,
          time: 'Now',
        })),
      }
      setConvs((prev) => [newConv, ...prev])
      setActiveId(newConv.id)
    } else {
      nextLog.push({
        who: 'bot',
        text: 'ℹ️ Customer already bound to branch — menu suppressed, message delivered directly to assigned agent.',
      })
    }

    setSimLog(nextLog)
    setSimCustomerMsg('')
  }

  return (
    <div className="bg-[#0b141a] text-[#e9edef] min-h-[760px] flex flex-col">
      {/* Top Bar */}
      <div className="px-4 sm:px-6 py-3.5 bg-[#202c33] border-b border-[#222e35] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <PulseCrest size={28} animate={false} />
          <div>
            <div className="text-sm font-semibold text-white flex items-center gap-2">
              <span>{isRtl ? 'پنل مشترک واتساپ شعب AIPulse' : 'AIPulse Shared WhatsApp Hub'}</span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#25d366]/15 text-[#25d366] border border-[#25d366]/30">
                Single Business Number
              </span>
            </div>
            <p className="text-[11px] text-[#8696a0]">
              {isRtl
                ? 'پاسخگویی بدون VPN • تخصیص خودکار به ۷ شعبه • بدون انتقال خط شخصی'
                : 'Centralized web inbox • 7-branch routing bot • Permanent customer ownership'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Shield className="w-4 h-4 text-gold" aria-hidden="true" />
          <select
            aria-label={isRtl ? 'نمای دسترسی نقش' : 'Role Access Scope'}
            value={roleView}
            onChange={(e) => setRoleView(e.target.value as 'admin' | 'online' | 'flagship')}
            className="bg-[#111b21] border border-white/15 rounded-lg px-3 py-1.5 text-xs text-white outline-none"
          >
            <option value="admin">{isRtl ? 'مدیر کل (همه شعب)' : 'Admin View (All Branches)'}</option>
            <option value="online">{isRtl ? 'تیم آنلاین (همه برای پیگیری)' : 'Online Team (Full Oversight)'}</option>
            <option value="flagship">{isRtl ? 'کارشناس گالری مرکزی (فقط شعبه خود)' : 'Flagship Staff (Branch-Only)'}</option>
          </select>
        </div>
      </div>

      {/* Main 3-Column Console: Conversations | Chat | Menu Bot Simulator */}
      <div className="grid lg:grid-cols-[290px_1fr_320px] flex-1">
        {/* Conversations List */}
        <aside className="bg-[#111b21] border-e border-[#222e35] flex flex-col">
          <div className="p-3 border-b border-[#222e35]">
            <div className="relative">
              <Search className="w-4 h-4 text-[#8696a0] absolute top-1/2 -translate-y-1/2 start-3" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={isRtl ? 'جستجوی مشتری یا شماره...' : 'Search customer or phone...'}
                className="w-full bg-[#202c33] rounded-lg py-2 ps-9 pe-3 text-xs text-white outline-none"
              />
            </div>
          </div>
          <div className="flex-1 overflow-y-auto divide-y divide-[#222e35]">
            {visibleConvs.map((c) => {
              const branchLabel = BRANCHES.find((b) => b.id === c.branch)?.[locale] ?? c.branch
              const lastMsg = c.messages[c.messages.length - 1]
              return (
                <button
                  key={c.id}
                  onClick={() => setActiveId(c.id)}
                  className={`w-full text-start p-3.5 transition-colors hover:bg-[#202c33] ${
                    activeConv?.id === c.id ? 'bg-[#2a3942]' : ''
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium text-sm text-white truncate">{c.customerName}</span>
                    <span className="text-[10px] text-[#8696a0]">{lastMsg?.time}</span>
                  </div>
                  <div className="text-[11px] text-gold mt-0.5">{branchLabel} • {c.assignee}</div>
                  <p className="text-xs text-[#8696a0] truncate mt-1">{lastMsg?.text}</p>
                </button>
              )
            })}
          </div>
        </aside>

        {/* Active Chat */}
        {activeConv && (
          <div className="flex flex-col bg-[#0b141a]">
            <div className="px-4 py-3 bg-[#202c33] border-b border-[#222e35] flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-sm font-semibold text-white flex items-center gap-2">
                  <span>{activeConv.customerName}</span>
                  <span className="text-[11px] font-mono text-[#8696a0]">{activeConv.phoneMasked}</span>
                </div>
                <div className="flex flex-wrap items-center gap-2 mt-1">
                  {activeConv.tags.map((tg) => (
                    <span key={tg} className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded bg-gold/15 text-gold">
                      <Tag className="w-2.5 h-2.5" />
                      {tg}
                    </span>
                  ))}
                  {activeConv.boundPermanently && (
                    <span className="text-[10px] text-[#25d366]">
                      {isRtl ? '• مشتری دائمی شعبه (بدون تکرار ربات)' : '• Permanently bound (menu skipped)'}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <UserPlus className="w-3.5 h-3.5 text-gold" />
                <select
                  aria-label="Assign Branch"
                  value={activeConv.branch}
                  onChange={(e) => {
                    const bId = e.target.value as BranchId
                    const b = BRANCHES.find((x) => x.id === bId)!
                    setConvs((prev) =>
                      prev.map((c) =>
                        c.id === activeConv.id ? { ...c, branch: bId, assignee: b.agent } : c
                      )
                    )
                  }}
                  className="bg-[#111b21] border border-white/10 rounded-lg px-2.5 py-1 text-xs text-white"
                >
                  {BRANCHES.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b[locale]} ({b.agent})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex-1 p-4 space-y-3 overflow-y-auto max-h-[450px]">
              {activeConv.messages.map((m) => {
                const isRight = m.from === 'agent' || m.from === 'bot' || m.from === 'note'
                const bubbleCls =
                  m.from === 'note'
                    ? 'bg-amber-950/60 border border-amber-400/40 text-amber-100'
                    : m.from === 'bot'
                    ? 'bg-[#1b2b34] border border-sky-400/30 text-white'
                    : m.from === 'agent'
                    ? 'bg-[#005c4b] text-white'
                    : 'bg-[#202c33] text-white'
                return (
                  <div key={m.id} className={`flex ${isRight ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-xs space-y-1 shadow ${bubbleCls}`}>
                      <div className="flex items-center justify-between gap-4 text-[10px] opacity-80">
                        <span className="font-semibold flex items-center gap-1">
                          {m.from === 'note' && <Lock className="w-3 h-3 text-amber-300" />}
                          {m.from === 'bot' && <Bot className="w-3 h-3 text-sky-300" />}
                          {m.senderName}
                        </span>
                        <span>{m.time}</span>
                      </div>
                      <p className="whitespace-pre-wrap leading-relaxed text-[13px]">{m.text}</p>
                      {m.from === 'agent' && (
                        <div className="flex justify-end">
                          <CheckCheck className="w-3.5 h-3.5 text-sky-300" />
                        </div>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>

            {/* Quick Replies + Input */}
            <div className="p-3 bg-[#202c33] border-t border-[#222e35] space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex gap-1.5">
                  <button
                    onClick={() => setReplyMode('agent')}
                    className={`px-3 py-1 rounded-lg text-[11px] font-semibold ${
                      replyMode === 'agent' ? 'bg-[#00a884] text-deep-navy' : 'bg-[#111b21] text-[#8696a0]'
                    }`}
                  >
                    {isRtl ? 'پاسخ در واتساپ' : 'Reply on WhatsApp'}
                  </button>
                  <button
                    onClick={() => setReplyMode('note')}
                    className={`px-3 py-1 rounded-lg text-[11px] font-semibold ${
                      replyMode === 'note' ? 'bg-amber-400 text-deep-navy' : 'bg-[#111b21] text-[#8696a0]'
                    }`}
                  >
                    {isRtl ? 'یادداشت محرمانه تیم' : 'Private Staff Note'}
                  </button>
                </div>
                <div className="flex gap-1.5">
                  {QUICK_REPLIES.map((qr) => (
                    <button
                      key={qr.label.en}
                      onClick={() => setDraft(qr.text)}
                      className="text-[10px] px-2.5 py-1 rounded-full bg-[#111b21] border border-white/10 text-gold hover:border-gold"
                    >
                      {qr.label[locale]}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <input
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') sendReply()
                  }}
                  placeholder={
                    replyMode === 'note'
                      ? isRtl ? 'یادداشت داخلی (مشتری نمی‌بیند)...' : 'Internal private note (hidden from client)...'
                      : isRtl ? 'پیام پاسخ به مشتری در واتساپ...' : 'Type WhatsApp reply...'
                  }
                  className="flex-1 bg-[#111b21] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white outline-none focus:border-gold"
                />
                <button
                  onClick={sendReply}
                  className="px-4 py-2.5 rounded-xl bg-[#00a884] text-deep-navy font-semibold text-xs inline-flex items-center gap-1.5 hover:bg-[#25d366]"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{isRtl ? 'ارسال' : 'Send'}</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Right: Live Bilingual Bot Simulator */}
        <aside className="bg-[#111b21] border-s border-[#222e35] flex flex-col">
          <div className="p-4 border-b border-[#222e35] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <MessageCircle className="w-4 h-4 text-[#25d366]" />
              <span className="text-xs font-semibold text-white">
                {isRtl ? 'شبیه‌ساز ربات منوساز مشتری' : 'Live Menu Bot Simulator'}
              </span>
            </div>
            <button
              onClick={() => {
                setBotStep('idle')
                setSimLog([])
              }}
              className="text-[11px] text-gold hover:underline"
            >
              {isRtl ? 'شروع مجدد' : 'Reset'}
            </button>
          </div>

          <div className="flex-1 p-3.5 space-y-2.5 overflow-y-auto max-h-[380px]">
            {simLog.length === 0 ? (
              <div className="text-xs text-[#8696a0] bg-[#202c33] rounded-xl p-3.5 leading-relaxed">
                {isRtl
                  ? 'فرض کنید یک مشتری جدید برای اولین بار به شماره واتساپ بیزینس پیام می‌دهد. روی «سلام» کلیک کنید تا منوی دوزبانه و تخصیص خودکار به شعب را ببینید:'
                  : 'Simulate a brand-new customer texting the single business WhatsApp number. Send "Hello" to test the bilingual routing menu:'}
              </div>
            ) : (
              simLog.map((item, idx) => (
                <div
                  key={idx}
                  className={`p-2.5 rounded-xl text-xs whitespace-pre-wrap leading-relaxed ${
                    item.who === 'user'
                      ? 'bg-[#005c4b] text-white ms-6'
                      : 'bg-[#202c33] text-[#e9edef] me-6 border border-white/5'
                  }`}
                >
                  {item.text}
                </div>
              ))
            )}
          </div>

          <div className="p-3 border-t border-[#222e35] space-y-2">
            <div className="flex flex-wrap gap-1.5">
              {botStep === 'idle' && (
                <button
                  onClick={() => handleBotSimSend('سلام')}
                  className="text-[11px] px-2.5 py-1 rounded-lg bg-[#25d366]/20 text-[#25d366] border border-[#25d366]/40"
                >
                  {isRtl ? 'ارسال «سلام»' : 'Send "سلام"'}
                </button>
              )}
              {botStep === 'main_menu' && (
                <>
                  <button
                    onClick={() => handleBotSimSend('1')}
                    className="text-[11px] px-2.5 py-1 rounded-lg bg-gold/20 text-gold border border-gold/40"
                  >
                    1 (Order Tracking)
                  </button>
                  <button
                    onClick={() => handleBotSimSend('2')}
                    className="text-[11px] px-2.5 py-1 rounded-lg bg-gold/20 text-gold border border-gold/40"
                  >
                    2 (Price & Order)
                  </button>
                </>
              )}
              {botStep === 'branch_menu' && (
                <>
                  <button onClick={() => handleBotSimSend('1')} className="text-[11px] px-2 py-1 rounded-lg bg-gold/20 text-gold">1. Online</button>
                  <button onClick={() => handleBotSimSend('2')} className="text-[11px] px-2 py-1 rounded-lg bg-gold/20 text-gold">2. Flagship</button>
                  <button onClick={() => handleBotSimSend('3')} className="text-[11px] px-2 py-1 rounded-lg bg-gold/20 text-gold">3. Harbor</button>
                </>
              )}
            </div>
            <div className="flex gap-1.5">
              <input
                value={simCustomerMsg}
                onChange={(e) => setSimCustomerMsg(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleBotSimSend()
                }}
                placeholder={isRtl ? 'پیام آزمایشی مشتری...' : 'Simulate customer reply...'}
                className="flex-1 bg-[#202c33] rounded-lg px-3 py-2 text-xs text-white outline-none"
              />
              <button
                onClick={() => handleBotSimSend()}
                className="px-3 py-2 rounded-lg bg-gold text-deep-navy text-xs font-semibold"
              >
                Go
              </button>
            </div>
          </div>
        </aside>
      </div>
    </div>
  )
}
