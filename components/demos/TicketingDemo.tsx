'use client'

import { useMemo, useState } from 'react'
import { useLocale } from 'next-intl'
import {
  BarChart3,
  CheckCircle2,
  Clock,
  Forward,
  Hand,
  Lock,
  Mic,
  Paperclip,
  Plus,
  Reply,
  Search,
  Send,
  ShieldAlert,
  Sparkles,
  UserCheck,
  X,
} from 'lucide-react'
import { PulseCrest } from '@/components/PulseCrest'

type TicketStatus = 'open' | 'in_progress' | 'closed'
type Priority = 'urgent' | 'high' | 'normal' | 'low'

interface TicketMessage {
  id: string
  sender: string
  roleLabel: { en: string; fa: string }
  text: { en: string; fa: string }
  time: string
  isVoice?: boolean
  voiceSec?: number
  replyToText?: string
  forwarded?: boolean
}

interface Ticket {
  id: string
  number: string
  title: { en: string; fa: string }
  category: { en: string; fa: string }
  priority: Priority
  status: TicketStatus
  fromDept: string
  toDept: string
  targetPerson: string
  createdBy: string
  claimedBy: string | null
  closedBy: string | null
  createdAt: string
  claimedAt: string | null
  closedAt: string | null
  slaMinutesLeft: number
  retentionDaysLeft: number
  messages: TicketMessage[]
}

const DEPARTMENTS = [
  { id: 'hq', en: 'Head Office', fa: 'دفتر مرکزی' },
  { id: 'design', en: '3D & CAD Studio', fa: 'طراحی و گرافیک سه‌بعدی' },
  { id: 'finance', en: 'Accounting & Finance', fa: 'حسابداری و مالی' },
  { id: 'online', en: 'E-Commerce Team', fa: 'فروشگاه آنلاین' },
  { id: 'gallery_a', en: 'Flagship Gallery', fa: 'گالری مرکزی (شعبه ۱)' },
  { id: 'workshop', en: 'Production Workshop', fa: 'کارگاه تولید و تعمیرات' },
]

const USERS = [
  { id: 'u1', name: { en: 'Elena Vance', fa: 'النا ونس' }, dept: 'hq', role: 'manager' as const, roleName: { en: 'Operations Director (Observer)', fa: 'مدیر عملیات (ناظر)' } },
  { id: 'u2', name: { en: 'Aria Karimi', fa: 'آریا کریمی' }, dept: 'gallery_a', role: 'staff' as const, roleName: { en: 'Boutique Advisor', fa: 'مشاور گالری' } },
  { id: 'u3', name: { en: 'Darius Mehr', fa: 'داریوش مهر' }, dept: 'design', role: 'specialist' as const, roleName: { en: '3D CAD Lead', fa: 'سرپرست طراحی سه‌بعدی' } },
  { id: 'u4', name: { en: 'Mina Farhad', fa: 'مینا فرهاد' }, dept: 'online', role: 'specialist' as const, roleName: { en: 'Online Concierge', fa: 'کارشناس فروش آنلاین' } },
]

const INITIAL_TICKETS: Ticket[] = [
  {
    id: 't1',
    number: 'TK-1042',
    title: { en: 'Ring Resizing 54 → 52 + Express Polish', fa: 'تغییر سایز انگشتر ۵۴ به ۵۲ + پولیش فوری' },
    category: { en: 'Workshop Alteration', fa: 'تغییر سایز و کارگاه' },
    priority: 'urgent',
    status: 'open',
    fromDept: 'gallery_a',
    toDept: 'workshop',
    targetPerson: 'Production Workshop (All)',
    createdBy: 'Aria Karimi',
    claimedBy: null,
    closedBy: null,
    createdAt: '10:12',
    claimedAt: null,
    closedAt: null,
    slaMinutesLeft: 18,
    retentionDaysLeft: 7,
    messages: [
      {
        id: 'm1',
        sender: 'Aria Karimi',
        roleLabel: { en: 'Flagship Gallery', fa: 'گالری مرکزی' },
        text: {
          en: 'VIP client pick-up is at 17:00 today. Ring SKU AP-RNG-104 needs resizing from 54 to 52 with rhodium check.',
          fa: 'مشتری VIP ساعت ۱۷ امروز تحویل می‌گیرد. انگشتر کد AP-RNG-104 نیاز به تغییر سایز از ۵۴ به ۵۲ و بررسی آبکاری دارد.',
        },
        time: '10:12',
      },
      {
        id: 'm2',
        sender: 'Aria Karimi',
        roleLabel: { en: 'Flagship Gallery', fa: 'گالری مرکزی' },
        text: { en: 'Voice note: client prefers matte inside band.', fa: 'پیام صوتی: مشتری ترجیح می‌دهد داخل رینگ مات بماند.' },
        time: '10:13',
        isVoice: true,
        voiceSec: 14,
      },
    ],
  },
  {
    id: 't2',
    number: 'TK-1041',
    title: { en: '3D CAD Render for Custom Emerald Pendant', fa: 'طراحی رندر سه‌بعدی آویز زمرد سفارشی' },
    category: { en: 'Bespoke Design', fa: 'سفارش اختصاصی CAD' },
    priority: 'high',
    status: 'in_progress',
    fromDept: 'online',
    toDept: 'design',
    targetPerson: 'Darius Mehr',
    createdBy: 'Mina Farhad',
    claimedBy: 'Darius Mehr',
    closedBy: null,
    createdAt: '09:05',
    claimedAt: '09:11',
    closedAt: null,
    slaMinutesLeft: 110,
    retentionDaysLeft: 7,
    messages: [
      {
        id: 'm3',
        sender: 'Mina Farhad',
        roleLabel: { en: 'E-Commerce Team', fa: 'فروشگاه آنلاین' },
        text: {
          en: 'Client requested 18K rose gold bezel with 1.8ct oval emerald. Please prepare 2 angles for approval.',
          fa: 'مشتری آویز طلای رزگلد ۱۸ عیار با زمرد اوال ۱.۸ قیراط خواسته است. لطفاً ۲ زاویه رندر آماده کنید.',
        },
        time: '09:05',
      },
      {
        id: 'm4',
        sender: 'Darius Mehr',
        roleLabel: { en: '3D & CAD Studio', fa: 'طراحی سه‌بعدی' },
        text: {
          en: 'Claimed & working on CAD wireframe now. First render will be ready in 25 minutes.',
          fa: 'تیکت باز شد و در حال مدل‌سازی اولیه هستم. رندر اول تا ۲۵ دقیقه دیگر آماده می‌شود.',
        },
        time: '09:11',
      },
    ],
  },
  {
    id: 't3',
    number: 'TK-1038',
    title: { en: 'VAT Credit Note Verification #INV-2088', fa: 'تاییدیه بستانکاری مالیاتی فاکتور INV-2088' },
    category: { en: 'Finance Audit', fa: 'بررسی مالی' },
    priority: 'normal',
    status: 'closed',
    fromDept: 'gallery_a',
    toDept: 'finance',
    targetPerson: 'Accounting Desk',
    createdBy: 'Aria Karimi',
    claimedBy: 'Finance Lead',
    closedBy: 'Finance Lead',
    createdAt: 'Yesterday',
    claimedAt: 'Yesterday',
    closedAt: 'Yesterday',
    slaMinutesLeft: 0,
    retentionDaysLeft: 6,
    messages: [
      {
        id: 'm5',
        sender: 'Aria Karimi',
        roleLabel: { en: 'Flagship Gallery', fa: 'گالری مرکزی' },
        text: {
          en: 'Customer exchanged bracelet for necklace; credit note verified in POS.',
          fa: 'مشتری دستبند را با گردنبند تعویض کرد؛ سند بستانکاری در POS ثبت و بررسی شد.',
        },
        time: '15:20',
      },
      {
        id: 'm6',
        sender: 'Finance Lead',
        roleLabel: { en: 'Accounting & Finance', fa: 'حسابداری و مالی' },
        text: {
          en: 'Ledger balanced and archived. Auto-purges in 6 days per retention policy.',
          fa: 'دفتر تراز و بایگانی شد. طبق سیاست نگهداری، گفتگو تا ۶ روز دیگر پاکسازی می‌شود.',
        },
        time: '15:48',
      },
    ],
  },
]

export function TicketingDemo() {
  const locale = useLocale() as 'en' | 'fa'
  const isRtl = locale === 'fa'

  const [tickets, setTickets] = useState<Ticket[]>(INITIAL_TICKETS)
  const [activeId, setActiveId] = useState<string>('t1')
  const [currentUser, setCurrentUser] = useState(USERS[1]) // Start as staff or switchable
  const [filter, setFilter] = useState<'all' | TicketStatus>('all')
  const [search, setSearch] = useState('')
  const [viewMode, setViewMode] = useState<'desk' | 'analytics'>('desk')

  const [msgText, setMsgText] = useState('')
  const [replyTo, setReplyTo] = useState<string | null>(null)
  const [recording, setRecording] = useState(false)
  const [showNewModal, setShowNewModal] = useState(false)
  const [showForwardModal, setShowForwardModal] = useState<TicketMessage | null>(null)

  const [newTitle, setNewTitle] = useState('')
  const [newDept, setNewDept] = useState('design')
  const [newPriority, setNewPriority] = useState<Priority>('high')
  const [newDesc, setNewDesc] = useState('')

  const activeTicket = useMemo(
    () => tickets.find((t) => t.id === activeId) ?? tickets[0],
    [tickets, activeId]
  )

  const filteredTickets = useMemo(() => {
    return tickets.filter((t) => {
      if (filter !== 'all' && t.status !== filter) return false
      if (!search.trim()) return true
      const q = search.toLowerCase()
      return (
        t.number.toLowerCase().includes(q) ||
        t.title[locale].toLowerCase().includes(q) ||
        t.createdBy.toLowerCase().includes(q)
      )
    })
  }, [tickets, filter, search, locale])

  const stats = useMemo(() => {
    const open = tickets.filter((t) => t.status === 'open').length
    const prog = tickets.filter((t) => t.status === 'in_progress').length
    const closed = tickets.filter((t) => t.status === 'closed').length
    return { total: tickets.length, open, prog, closed }
  }, [tickets])

  const nowTime = () => {
    const d = new Date()
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
  }

  const handleClaim = () => {
    if (!activeTicket || activeTicket.status !== 'open') return
    const tNow = nowTime()
    setTickets((prev) =>
      prev.map((t) =>
        t.id === activeTicket.id
          ? {
              ...t,
              status: 'in_progress',
              claimedBy: currentUser.name[locale],
              claimedAt: tNow,
              messages: [
                ...t.messages,
                {
                  id: `m-${Date.now()}`,
                  sender: currentUser.name[locale],
                  roleLabel: currentUser.roleName,
                  text: {
                    en: `✋ Claimed ticket ("I opened this"). Started work at ${tNow}.`,
                    fa: `✋ تیکت توسط ${currentUser.name.fa} باز شد («من اینو باز کردم»). شروع کار در ساعت ${tNow}.`,
                  },
                  time: tNow,
                },
              ],
            }
          : t
      )
    )
  }

  const handleCloseTicket = () => {
    if (!activeTicket || activeTicket.status === 'closed') return
    const tNow = nowTime()
    setTickets((prev) =>
      prev.map((t) =>
        t.id === activeTicket.id
          ? {
              ...t,
              status: 'closed',
              closedBy: currentUser.name[locale],
              closedAt: tNow,
              messages: [
                ...t.messages,
                {
                  id: `m-${Date.now()}`,
                  sender: currentUser.name[locale],
                  roleLabel: currentUser.roleName,
                  text: {
                    en: `✅ Marked complete & closed at ${tNow}. Messages retained for 7 days for management audit.`,
                    fa: `✅ کار تکمیل و تیکت در ساعت ${tNow} بسته شد. پیام‌ها به مدت ۷ روز جهت نظارت مدیریت نگهداری می‌شوند.`,
                  },
                  time: tNow,
                },
              ],
            }
          : t
      )
    )
  }

  const handleSendMessage = (isVoice = false) => {
    if (!activeTicket) return
    if (!isVoice && !msgText.trim()) return
    const tNow = nowTime()
    const content = isVoice
      ? { en: 'Voice note recorded (0:12)', fa: 'پیام صوتی ضبط شد (۰۰:۱۲)' }
      : { en: msgText.trim(), fa: msgText.trim() }

    setTickets((prev) =>
      prev.map((t) =>
        t.id === activeTicket.id
          ? {
              ...t,
              messages: [
                ...t.messages,
                {
                  id: `m-${Date.now()}`,
                  sender: currentUser.name[locale],
                  roleLabel: currentUser.roleName,
                  text: content,
                  time: tNow,
                  isVoice,
                  voiceSec: isVoice ? 12 : undefined,
                  replyToText: replyTo || undefined,
                },
              ],
            }
          : t
      )
    )
    setMsgText('')
    setReplyTo(null)
    setRecording(false)
  }

  const handleCreateTicket = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newTitle.trim()) return
    const num = `TK-${1043 + tickets.length}`
    const deptObj = DEPARTMENTS.find((d) => d.id === newDept) ?? DEPARTMENTS[0]
    const created: Ticket = {
      id: `t-${Date.now()}`,
      number: num,
      title: { en: newTitle.trim(), fa: newTitle.trim() },
      category: { en: deptObj.en, fa: deptObj.fa },
      priority: newPriority,
      status: 'open',
      fromDept: currentUser.dept,
      toDept: newDept,
      targetPerson: `${deptObj[locale]}`,
      createdBy: currentUser.name[locale],
      claimedBy: null,
      closedBy: null,
      createdAt: nowTime(),
      claimedAt: null,
      closedAt: null,
      slaMinutesLeft: 45,
      retentionDaysLeft: 7,
      messages: [
        {
          id: `m-${Date.now()}`,
          sender: currentUser.name[locale],
          roleLabel: currentUser.roleName,
          text: {
            en: newDesc.trim() || 'Direct ticket sent to department without manager bottleneck.',
            fa: newDesc.trim() || 'تیکت به‌صورت مستقیم (بدون نیاز به تایید مدیر) برای بخش مقصد ارسال شد.',
          },
          time: nowTime(),
        },
      ],
    }
    setTickets((prev) => [created, ...prev])
    setActiveId(created.id)
    setNewTitle('')
    setNewDesc('')
    setShowNewModal(false)
    setViewMode('desk')
  }

  const handleForwardTo = (targetTicketId: string) => {
    if (!showForwardModal) return
    const tNow = nowTime()
    setTickets((prev) =>
      prev.map((t) =>
        t.id === targetTicketId
          ? {
              ...t,
              messages: [
                ...t.messages,
                {
                  id: `m-${Date.now()}`,
                  sender: currentUser.name[locale],
                  roleLabel: currentUser.roleName,
                  text: showForwardModal.text,
                  time: tNow,
                  forwarded: true,
                },
              ],
            }
          : t
      )
    )
    setShowForwardModal(null)
    setActiveId(targetTicketId)
  }

  const deptName = (id: string) =>
    DEPARTMENTS.find((d) => d.id === id)?.[locale] ?? id

  const priorityBadge = (p: Priority) => {
    const map: Record<Priority, { cls: string; en: string; fa: string }> = {
      urgent: { cls: 'bg-red-500/20 text-red-300 border-red-400/30', en: 'Urgent', fa: 'فوری' },
      high: { cls: 'bg-amber-500/20 text-amber-300 border-amber-400/30', en: 'High', fa: 'بالا' },
      normal: { cls: 'bg-sky-500/20 text-sky-300 border-sky-400/30', en: 'Normal', fa: 'عادی' },
      low: { cls: 'bg-slate/20 text-silver border-white/10', en: 'Low', fa: 'کم' },
    }
    return map[p]
  }

  const statusLabel = (s: TicketStatus) => {
    if (s === 'open') return isRtl ? 'در انتظار باز شدن' : 'Awaiting Claim'
    if (s === 'in_progress') return isRtl ? 'در حال انجام' : 'In Progress'
    return isRtl ? 'مختومه (بایگانی ۷ روزه)' : 'Closed (7-Day Audit)'
  }

  return (
    <div className="bg-[#0d141c] text-white min-h-[760px] flex flex-col">
      {/* Top App Bar */}
      <div className="px-4 sm:px-6 py-3.5 bg-[#121d28] border-b border-gold/20 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <PulseCrest size={30} animate={false} />
          <div>
            <div className="text-sm font-semibold text-white">
              {isRtl ? 'میز کار و تیکتینگ امن AIPulse' : 'AIPulse Secure Ticket Desk'}
            </div>
            <div className="text-[11px] text-silver">
              {isRtl
                ? 'ارسال مستقیم به بخش‌ها (مدیر در نقش ناظر) • بدون شماره تلفن'
                : 'Direct-to-department routing (manager observer) • Zero phone calls'}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Role Switcher */}
          <select
            aria-label={isRtl ? 'تغییر کاربر' : 'Switch user'}
            value={currentUser.id}
            onChange={(e) => {
              const u = USERS.find((x) => x.id === e.target.value)
              if (u) setCurrentUser(u)
            }}
            className="bg-deep-navy border border-white/15 rounded-lg px-2.5 py-1.5 text-xs text-white focus:border-gold outline-none"
          >
            {USERS.map((u) => (
              <option key={u.id} value={u.id}>
                {u.name[locale]} — {u.roleName[locale]}
              </option>
            ))}
          </select>

          <button
            onClick={() => setViewMode(viewMode === 'desk' ? 'analytics' : 'desk')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs border transition-colors ${
              viewMode === 'analytics'
                ? 'bg-gold text-deep-navy border-gold font-semibold'
                : 'bg-deep-navy border-white/15 text-silver hover:text-gold'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{isRtl ? 'داشبورد و گزارش هوشمند AI' : 'AI Executive Report'}</span>
          </button>

          <button
            onClick={() => setShowNewModal(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-gold text-deep-navy hover:bg-white transition-colors"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{isRtl ? 'ثبت تیکت جدید' : 'New Ticket'}</span>
          </button>
        </div>
      </div>

      {viewMode === 'analytics' ? (
        <div className="p-6 space-y-6 flex-1">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-ink-navy/70 border border-white/10 rounded-xl p-4">
              <p className="text-xs text-silver">{isRtl ? 'کل تیکت‌های فعال و بسته' : 'Total Tickets'}</p>
              <p className="text-3xl font-display text-white mt-1">{stats.total}</p>
            </div>
            <div className="bg-ink-navy/70 border border-amber-400/20 rounded-xl p-4">
              <p className="text-xs text-amber-300">{isRtl ? 'در انتظار باز شدن' : 'Awaiting Claim'}</p>
              <p className="text-3xl font-display text-amber-300 mt-1">{stats.open}</p>
            </div>
            <div className="bg-ink-navy/70 border border-sky-400/20 rounded-xl p-4">
              <p className="text-xs text-sky-300">{isRtl ? 'در حال انجام' : 'In Progress'}</p>
              <p className="text-3xl font-display text-sky-300 mt-1">{stats.prog}</p>
            </div>
            <div className="bg-ink-navy/70 border border-emerald-400/20 rounded-xl p-4">
              <p className="text-xs text-emerald-300">{isRtl ? 'مختومه (بایگانی ۷ روزه)' : 'Closed (7d Audit)'}</p>
              <p className="text-3xl font-display text-emerald-300 mt-1">{stats.closed}</p>
            </div>
          </div>

          <div className="bg-ink-navy/80 border border-gold/25 rounded-2xl p-6 space-y-4">
            <div className="flex items-center gap-2 text-gold">
              <Sparkles className="w-5 h-5" aria-hidden="true" />
              <h2 className="font-display text-xl">
                {isRtl ? 'خلاصه هوشمند مدیریتی (AI Weekly Executive Digest)' : 'AI Weekly Executive Digest'}
              </h2>
            </div>
            <p className="text-sm text-silver leading-relaxed">
              {isRtl
                ? 'تحلیل خودکار تیکت‌ها نشان می‌دهد میانگین زمان تحویل کار («من اینو باز کردم») ۶ دقیقه و میانگین تکمیل کار ۴۲ دقیقه بوده است. بیشترین حجم درخواست‌ها بین گالری مرکزی و کارگاه تولید است و هیچ تماس تلفنی خارج از سیستم ثبت نشده است.'
                : 'Automated analysis shows average time-to-claim is 6 minutes and average resolution time is 42 minutes. Peak cross-department volume flows between Flagship Gallery and Production Workshop with 100% written audit trail compliance.'}
            </p>
            <div className="grid sm:grid-cols-3 gap-4 pt-2">
              <div className="bg-deep-navy/80 border border-white/10 rounded-xl p-4 text-xs space-y-1">
                <p className="text-gold font-semibold">{isRtl ? 'انطباق SLA' : 'SLA Compliance'}</p>
                <p className="text-2xl text-white font-semibold">96.4%</p>
                <p className="text-silver">{isRtl ? '۱ تیکت نزدیک به مهلت' : '1 ticket nearing deadline'}</p>
              </div>
              <div className="bg-deep-navy/80 border border-white/10 rounded-xl p-4 text-xs space-y-1">
                <p className="text-gold font-semibold">{isRtl ? 'حذف گلوگاه مدیر' : 'Direct Routing'}</p>
                <p className="text-2xl text-white font-semibold">0 Delays</p>
                <p className="text-silver">{isRtl ? 'ارسال مستقیم به بخش بدون معطلی' : 'Direct send, manager observer only'}</p>
              </div>
              <div className="bg-deep-navy/80 border border-white/10 rounded-xl p-4 text-xs space-y-1">
                <p className="text-gold font-semibold">{isRtl ? 'پاکسازی امن' : 'Auto-Purge Policy'}</p>
                <p className="text-2xl text-white font-semibold">7 Days</p>
                <p className="text-silver">{isRtl ? 'پاکسازی خودکار پیام‌ها پس از ۷ روز' : 'Closed media purged after 7 days'}</p>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid lg:grid-cols-[340px_1fr] flex-1 min-h-[680px]">
          {/* Left Ticket List */}
          <aside className="border-e border-white/10 bg-[#0f1720] flex flex-col">
            <div className="p-3.5 space-y-3 border-b border-white/10">
              <div className="relative">
                <Search className="w-4 h-4 text-silver absolute top-1/2 -translate-y-1/2 start-3" aria-hidden="true" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={isRtl ? 'جستجوی شماره تیکت یا موضوع...' : 'Search ticket # or subject...'}
                  className="w-full bg-deep-navy border border-white/10 rounded-xl py-2 ps-9 pe-3 text-xs text-white focus:border-gold outline-none"
                />
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(['all', 'open', 'in_progress', 'closed'] as const).map((f) => (
                  <button
                    key={f}
                    onClick={() => setFilter(f)}
                    className={`px-2.5 py-1 rounded-full text-[11px] border transition-colors ${
                      filter === f
                        ? 'bg-gold text-deep-navy border-gold font-semibold'
                        : 'bg-deep-navy text-silver border-white/10 hover:text-white'
                    }`}
                  >
                    {f === 'all'
                      ? isRtl ? 'همه' : 'All'
                      : f === 'open'
                      ? isRtl ? 'باز' : 'Open'
                      : f === 'in_progress'
                      ? isRtl ? 'در حال انجام' : 'Active'
                      : isRtl ? 'بسته' : 'Closed'}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto divide-y divide-white/5">
              {filteredTickets.map((t) => {
                const pb = priorityBadge(t.priority)
                const selected = t.id === activeTicket?.id
                return (
                  <button
                    key={t.id}
                    onClick={() => setActiveId(t.id)}
                    className={`w-full text-start p-4 transition-colors hover:bg-white/5 ${
                      selected ? 'bg-gold/10 border-s-2 border-gold' : ''
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="text-xs font-mono text-gold font-semibold">{t.number}</span>
                      <span className={`text-[10px] px-2 py-0.5 rounded-full border ${pb.cls}`}>
                        {pb[locale]}
                      </span>
                    </div>
                    <p className="text-sm font-medium text-white line-clamp-1">{t.title[locale]}</p>
                    <div className="flex items-center justify-between text-[11px] text-silver mt-2">
                      <span>{deptName(t.toDept)}</span>
                      <span>{statusLabel(t.status)}</span>
                    </div>
                  </button>
                )
              })}
            </div>
          </aside>

          {/* Main Chat / Ticket Pane */}
          {activeTicket && (
            <div className="flex flex-col bg-[#0b1219]">
              {/* Header */}
              <div className="p-4 sm:p-5 bg-[#121c27] border-b border-white/10 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-gold font-mono font-bold text-sm">{activeTicket.number}</span>
                    <h2 className="text-base sm:text-lg font-medium text-white">
                      {activeTicket.title[locale]}
                    </h2>
                    <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-white/10 text-silver">
                      {statusLabel(activeTicket.status)}
                    </span>
                  </div>
                  <p className="text-xs text-silver mt-1">
                    {isRtl
                      ? `فرستنده: ${activeTicket.createdBy} (${deptName(activeTicket.fromDept)}) ← مقصد: ${deptName(activeTicket.toDept)}`
                      : `From: ${activeTicket.createdBy} (${deptName(activeTicket.fromDept)}) → Direct to: ${deptName(activeTicket.toDept)}`}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {activeTicket.status === 'open' && (
                    <button
                      onClick={handleClaim}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-400 text-deep-navy font-semibold text-xs hover:bg-amber-300 transition-colors"
                    >
                      <Hand className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{isRtl ? 'من اینو باز کردم (شروع به کار)' : 'I Opened This (Claim)'}</span>
                    </button>
                  )}
                  {activeTicket.status !== 'closed' && (
                    <button
                      onClick={handleCloseTicket}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-500 text-deep-navy font-semibold text-xs hover:bg-emerald-400 transition-colors"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{isRtl ? 'انجام شد و بستن تیکت' : 'Complete & Close'}</span>
                    </button>
                  )}
                </div>
              </div>

              {/* SLA / Audit Timing Strip */}
              <div className="px-5 py-2.5 bg-deep-navy/60 border-b border-white/5 flex flex-wrap items-center justify-between gap-3 text-[11px] text-silver">
                <div className="flex flex-wrap items-center gap-4">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-gold" aria-hidden="true" />
                    {isRtl ? `ثبت: ${activeTicket.createdAt}` : `Created: ${activeTicket.createdAt}`}
                  </span>
                  {activeTicket.claimedBy && (
                    <span className="inline-flex items-center gap-1 text-sky-300">
                      <UserCheck className="w-3.5 h-3.5" aria-hidden="true" />
                      {isRtl
                        ? `تحویل: ${activeTicket.claimedBy} (${activeTicket.claimedAt})`
                        : `Claimed: ${activeTicket.claimedBy} (${activeTicket.claimedAt})`}
                    </span>
                  )}
                </div>
                {activeTicket.status === 'closed' ? (
                  <span className="inline-flex items-center gap-1 text-emerald-300">
                    <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                    {isRtl
                      ? `نگهداری جهت نظارت مدیر • پاکسازی تا ${activeTicket.retentionDaysLeft} روز دیگر`
                      : `Manager Audit Mode • Auto-purges in ${activeTicket.retentionDaysLeft} days`}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-amber-300">
                    <ShieldAlert className="w-3.5 h-3.5" aria-hidden="true" />
                    {isRtl
                      ? `مهلت SLA: ${activeTicket.slaMinutesLeft} دقیقه`
                      : `SLA Window: ${activeTicket.slaMinutesLeft} min remaining`}
                  </span>
                )}
              </div>

              {/* Messages */}
              <div className="flex-1 p-5 space-y-4 overflow-y-auto max-h-[420px]">
                {activeTicket.messages.map((m) => (
                  <div
                    key={m.id}
                    className="group bg-[#14202c] border border-white/10 rounded-2xl p-4 space-y-2 max-w-2xl"
                  >
                    <div className="flex items-center justify-between gap-3 text-xs">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-gold">{m.sender}</span>
                        <span className="text-[10px] px-2 py-0.5 rounded bg-white/5 text-silver">
                          {m.roleLabel[locale]}
                        </span>
                        {m.forwarded && (
                          <span className="text-[10px] text-sky-300">
                            {isRtl ? '↪ فوروارد شده' : '↪ Forwarded'}
                          </span>
                        )}
                      </div>
                      <span className="text-[11px] text-silver">{m.time}</span>
                    </div>

                    {m.replyToText && (
                      <div className="text-[11px] text-silver border-s-2 border-gold/60 ps-2.5 py-0.5 bg-deep-navy/60 rounded">
                        {m.replyToText}
                      </div>
                    )}

                    {m.isVoice ? (
                      <div className="flex items-center gap-3 bg-deep-navy/80 border border-gold/25 rounded-xl px-3.5 py-2.5">
                        <Mic className="w-4 h-4 text-gold" aria-hidden="true" />
                        <div className="flex-1 h-1.5 bg-white/10 rounded-full overflow-hidden">
                          <div className="w-2/3 h-full bg-gold rounded-full" />
                        </div>
                        <span className="text-xs font-mono text-gold">0:{m.voiceSec ?? 12}</span>
                        <span className="text-xs text-silver">{m.text[locale]}</span>
                      </div>
                    ) : (
                      <p className="text-sm text-white/95 leading-relaxed">{m.text[locale]}</p>
                    )}

                    <div className="flex items-center gap-3 pt-1 text-[11px] text-silver">
                      <button
                        onClick={() => setReplyTo(m.text[locale])}
                        className="inline-flex items-center gap-1 hover:text-gold transition-colors"
                      >
                        <Reply className="w-3 h-3" aria-hidden="true" />
                        <span>{isRtl ? 'پاسخ' : 'Reply'}</span>
                      </button>
                      <button
                        onClick={() => setShowForwardModal(m)}
                        className="inline-flex items-center gap-1 hover:text-gold transition-colors"
                      >
                        <Forward className="w-3 h-3" aria-hidden="true" />
                        <span>{isRtl ? 'فوروارد به تیکت دیگر' : 'Forward'}</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Input Bar */}
              <div className="p-4 bg-[#121c27] border-t border-white/10 space-y-2">
                {replyTo && (
                  <div className="flex items-center justify-between text-xs bg-deep-navy px-3 py-1.5 rounded-lg border border-gold/30 text-silver">
                    <span className="truncate">
                      {isRtl ? 'پاسخ به:' : 'Replying to:'} {replyTo}
                    </span>
                    <button onClick={() => setReplyTo(null)} className="text-gold">
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setRecording(!recording)}
                    title={isRtl ? 'ضبط پیام صوتی' : 'Record Voice Note'}
                    className={`p-2.5 rounded-xl border transition-colors ${
                      recording
                        ? 'bg-red-500/20 border-red-400 text-red-300 animate-pulse'
                        : 'bg-deep-navy border-white/15 text-silver hover:text-gold'
                    }`}
                  >
                    <Mic className="w-4 h-4" />
                  </button>
                  {recording ? (
                    <div className="flex-1 flex items-center justify-between bg-red-950/30 border border-red-400/30 rounded-xl px-4 py-2 text-xs text-red-200">
                      <span>{isRtl ? 'در حال ضبط پیام صوتی...' : 'Recording voice note...'}</span>
                      <button
                        onClick={() => handleSendMessage(true)}
                        className="px-3 py-1 rounded-lg bg-gold text-deep-navy font-semibold"
                      >
                        {isRtl ? 'ارسال وویس' : 'Send Voice'}
                      </button>
                    </div>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() =>
                          setMsgText((v) =>
                            v ? `${v} [Spec_Sheet.pdf]` : '[Spec_Sheet.pdf]'
                          )
                        }
                        title={isRtl ? 'پیوست فایل نمونه' : 'Attach sample file'}
                        className="p-2.5 rounded-xl bg-deep-navy border border-white/15 text-silver hover:text-gold transition-colors"
                      >
                        <Paperclip className="w-4 h-4" />
                      </button>
                      <input
                        value={msgText}
                        onChange={(e) => setMsgText(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleSendMessage(false)
                        }}
                        placeholder={
                          isRtl
                            ? 'پیام یا توضیح خود را بنویسید...'
                            : 'Type a written update for this ticket...'
                        }
                        className="flex-1 bg-deep-navy border border-white/15 rounded-xl px-4 py-2.5 text-sm text-white focus:border-gold outline-none"
                      />
                      <button
                        onClick={() => handleSendMessage(false)}
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-gold text-deep-navy font-semibold text-xs hover:bg-white transition-colors"
                      >
                        <Send className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{isRtl ? 'ارسال' : 'Send'}</span>
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* New Ticket Modal */}
      {showNewModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateTicket}
            className="w-full max-w-lg bg-ink-navy border border-gold/30 rounded-2xl p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-xl text-white">
                {isRtl ? 'ثبت تیکت مستقیم جدید' : 'Create Direct Department Ticket'}
              </h3>
              <button type="button" onClick={() => setShowNewModal(false)} className="text-silver hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-silver">
              {isRtl
                ? 'تیکت مستقیماً به بخش مقصد ارسال می‌شود (بدون نیاز به تایید مدیر؛ مدیر صرفاً ناظر است).'
                : 'Sent directly to the target department or specialist with zero manager routing delay.'}
            </p>
            <input
              required
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder={isRtl ? 'موضوع تیکت...' : 'Ticket subject...'}
              className="w-full bg-deep-navy border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white"
            />
            <div className="grid grid-cols-2 gap-3">
              <select
                value={newDept}
                onChange={(e) => setNewDept(e.target.value)}
                className="bg-deep-navy border border-white/15 rounded-xl px-3 py-2.5 text-xs text-white"
              >
                {DEPARTMENTS.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d[locale]}
                  </option>
                ))}
              </select>
              <select
                value={newPriority}
                onChange={(e) => setNewPriority(e.target.value as Priority)}
                className="bg-deep-navy border border-white/15 rounded-xl px-3 py-2.5 text-xs text-white"
              >
                <option value="urgent">{isRtl ? 'فوری' : 'Urgent'}</option>
                <option value="high">{isRtl ? 'بالا' : 'High'}</option>
                <option value="normal">{isRtl ? 'عادی' : 'Normal'}</option>
                <option value="low">{isRtl ? 'کم' : 'Low'}</option>
              </select>
            </div>
            <textarea
              rows={3}
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              placeholder={isRtl ? 'جزئیات یا شماره سفارش...' : 'Details, SKU, or deadline...'}
              className="w-full bg-deep-navy border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowNewModal(false)}
                className="px-4 py-2 rounded-xl border border-white/15 text-xs text-silver"
              >
                {isRtl ? 'انصراف' : 'Cancel'}
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-gold text-deep-navy font-semibold text-xs"
              >
                {isRtl ? 'ارسال مستقیم تیکت' : 'Send Ticket'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Forward Modal */}
      {showForwardModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-ink-navy border border-gold/30 rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg text-white">
                {isRtl ? 'فوروارد پیام به تیکت دیگر' : 'Forward Message to Ticket'}
              </h3>
              <button onClick={() => setShowForwardModal(null)} className="text-silver">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2">
              {tickets
                .filter((t) => t.id !== activeTicket?.id)
                .map((t) => (
                  <button
                    key={t.id}
                    onClick={() => handleForwardTo(t.id)}
                    className="w-full text-start p-3 rounded-xl bg-deep-navy border border-white/10 hover:border-gold text-xs space-y-1"
                  >
                    <span className="text-gold font-mono">{t.number}</span>
                    <p className="text-white font-medium">{t.title[locale]}</p>
                  </button>
                ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
