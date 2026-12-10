'use client'

import { useRef, useState } from 'react'
import { useLocale } from 'next-intl'
import {
  AlertTriangle,
  CheckCircle2,
  FileText,
  FolderKanban,
  Inbox,
  PenTool,
  ScanText,
  Send,
  Sparkles,
  Stamp,
} from 'lucide-react'
import { PulseCrest } from '@/components/PulseCrest'

interface Letter {
  id: string
  refNo: string
  date: string
  subject: { en: string; fa: string }
  fromUnit: { en: string; fa: string }
  toUnit: { en: string; fa: string }
  body: { en: string; fa: string }
  status: 'needs_action' | 'signed' | 'draft'
  overdueDays?: number
  signedDataUrl?: string | null
  stamped?: boolean
}

const ORG_UNITS = [
  { id: 'exec', en: 'Executive Board (CEO)', fa: 'هیئت مدیره و مدیرعامل' },
  { id: 'tech', en: 'Engineering & Technical', fa: 'واحد فنی و مهندسی' },
  { id: 'finance', en: 'Treasury & Guarantees', fa: 'امور مالی و ضمانت‌نامه‌ها' },
  { id: 'legal', en: 'Legal & Contracts', fa: 'امور حقوقی و قراردادها' },
  { id: 'pmo', en: 'PMO & Contractor Control', fa: 'دفتر مدیریت پروژه (MC)' },
]

const INITIAL_LETTERS: Letter[] = [
  {
    id: 'l1',
    refNo: 'AP-1405-0842',
    date: '2026-12-08',
    subject: {
      en: 'Approval of Phase 2 Infrastructure Milestone & Bank Guarantee Release',
      fa: 'تایید صورت‌وضعیت فاز ۲ زیرساخت و آزادسازی ضمانت‌نامه بانکی',
    },
    fromUnit: { en: 'PMO & Contractor Control', fa: 'دفتر مدیریت پروژه (MC)' },
    toUnit: { en: 'Executive Board (CEO)', fa: 'هیئت مدیره و مدیرعامل' },
    body: {
      en: 'Following technical inspection by the Consulting Engineer, Phase 2 deliverables meet all ISO-9001 benchmarks. Kindly authorize the Treasury unit to release Tranche B guarantee certificate and route notification to Legal.',
      fa: 'با سلام و احترام؛ پیرو بازرسی فنی مهندس مشاور، تحویل‌شدنی‌های فاز دوم مطابق استانداردهای قرارداد تایید گردید. خواهشمند است دستور فرمایید واحد امور مالی نسبت به آزادسازی ضمانت‌نامه بخش دوم اقدام و رونوشت به امور حقوقی ارجاع شود.',
    },
    status: 'needs_action',
    overdueDays: 2,
    stamped: false,
  },
  {
    id: 'l2',
    refNo: 'AP-1405-0839',
    date: '2026-12-06',
    subject: {
      en: 'Annual Vendor Compliance & Audit Notice',
      fa: 'ابلاغیه انطباق سالانه پیمانکاران و حسابرسی اسناد',
    },
    fromUnit: { en: 'Legal & Contracts', fa: 'امور حقوقی و قراردادها' },
    toUnit: { en: 'Engineering & Technical', fa: 'واحد فنی و مهندسی' },
    body: {
      en: 'All active sub-contractors are required to upload renewed insurance certificates to the Governance Portal by December 20.',
      fa: 'کلیه پیمانکاران فعال موظفند تا پایان ماه جاری گواهی‌نامه‌های به‌روزرسانی‌شده خود را در سامانه حاکمیت سازمانی بارگذاری نمایند.',
    },
    status: 'signed',
    stamped: true,
  },
]

export function CorrespondenceDemo() {
  const locale = useLocale() as 'en' | 'fa'
  const isRtl = locale === 'fa'

  const [tab, setTab] = useState<'kartabl' | 'compose' | 'ocr' | 'projects'>('kartabl')
  const [letters, setLetters] = useState<Letter[]>(INITIAL_LETTERS)
  const [selectedId, setSelectedId] = useState<string>('l1')
  const [routeTarget, setRouteTarget] = useState<string>('finance')
  const [ccUnit, setCcUnit] = useState<string>('legal')

  // Compose & AI Draft
  const [aiPrompt, setAiPrompt] = useState('')
  const [draftSubject, setDraftSubject] = useState('')
  const [draftTo, setDraftTo] = useState('finance')
  const [draftBody, setDraftBody] = useState('')

  // Signature Canvas
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const drawingRef = useRef(false)
  const [ocrDone, setOcrDone] = useState(false)

  const selected = letters.find((l) => l.id === selectedId) ?? letters[0]

  const startDraw = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const rect = canvas.getBoundingClientRect()
    drawingRef.current = true
    ctx.strokeStyle = '#071A2E'
    ctx.lineWidth = 2.4
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo(
      ((e.clientX - rect.left) / rect.width) * canvas.width,
      ((e.clientY - rect.top) / rect.height) * canvas.height
    )
  }

  const moveDraw = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const rect = canvas.getBoundingClientRect()
    ctx.lineTo(
      ((e.clientX - rect.left) / rect.width) * canvas.width,
      ((e.clientY - rect.top) / rect.height) * canvas.height
    )
    ctx.stroke()
  }

  const endDraw = () => {
    drawingRef.current = false
  }

  const clearCanvas = () => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    ctx?.clearRect(0, 0, canvas.width, canvas.height)
  }

  const applySignatureAndStamp = () => {
    if (!selected) return
    const dataUrl = canvasRef.current?.toDataURL('image/png') ?? null
    setLetters((prev) =>
      prev.map((l) =>
        l.id === selected.id
          ? { ...l, status: 'signed', stamped: true, signedDataUrl: dataUrl, overdueDays: 0 }
          : l
      )
    )
  }

  const generateAiDraft = () => {
    const topic = aiPrompt.trim() || (isRtl ? 'تمدید قرارداد مشاوره' : 'Contract Extension Approval')
    setDraftSubject(topic)
    setDraftBody(
      isRtl
        ? `با سلام و احترام؛\n\nپیرو بررسی‌های به‌عمل‌آمده درخصوص «${topic}»، بدین‌وسیله مراتب جهت بررسی کارشناسی و صدور دستور مقتضی ارسال می‌گردد. خواهشمند است نتیجه ظرف ۴۸ ساعت در کارتابل سامانه ثبت شود.\n\nبا تقدیم احترام — واحد مدیریت اجرایی`
        : `Dear Colleagues,\n\nPursuant to the executive review regarding "${topic}", please find the formal directive routed for immediate financial and legal verification. Kindly register clearance within 48 hours.\n\nRespectfully,\nExecutive Secretariat`
    )
  }

  const submitNewLetter = (e: React.FormEvent) => {
    e.preventDefault()
    if (!draftSubject.trim() || !draftBody.trim()) return
    const unit = ORG_UNITS.find((u) => u.id === draftTo) ?? ORG_UNITS[0]
    const created: Letter = {
      id: `l-${Date.now()}`,
      refNo: `AP-1405-${843 + letters.length}`,
      date: '2026-12-09',
      subject: { en: draftSubject, fa: draftSubject },
      fromUnit: { en: 'Executive Board (CEO)', fa: 'هیئت مدیره و مدیرعامل' },
      toUnit: { en: unit.en, fa: unit.fa },
      body: { en: draftBody, fa: draftBody },
      status: 'needs_action',
    }
    setLetters((prev) => [created, ...prev])
    setSelectedId(created.id)
    setTab('kartabl')
    setDraftSubject('')
    setDraftBody('')
    setAiPrompt('')
  }

  return (
    <div className="bg-[#f5f4f0] text-[#17211b] min-h-[760px] flex flex-col">
      {/* Top Bar */}
      <div className="px-4 sm:px-6 py-3.5 bg-[#071A2E] text-white border-b border-gold/30 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <PulseCrest size={28} animate={false} />
          <div>
            <div className="text-sm font-semibold">
              {isRtl ? 'سامانه مکاتبات، کارتابل و حاکمیت AIPulse' : 'AIPulse Executive Correspondence Suite'}
            </div>
            <div className="text-[11px] text-silver">
              {isRtl
                ? 'چارت سازمانی • سربرگ و امضای دستی • پیش‌نویس AI • اسکن OCR'
                : 'Org-Chart Routing • Official Letterhead & Signature • AI Draft • OCR Scan'}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'kartabl', icon: Inbox, en: 'Kartabl & Letterhead', fa: 'کارتابل و سربرگ' },
            { id: 'compose', icon: Sparkles, en: 'Compose + AI Draft', fa: 'نامه جدید + AI' },
            { id: 'ocr', icon: ScanText, en: 'OCR Document Scan', fa: 'اسکن OCR سند' },
            { id: 'projects', icon: FolderKanban, en: 'Projects & Ledger', fa: 'پروژه‌ها و دفاتر' },
          ].map((item) => {
            const Icon = item.icon
            const active = tab === item.id
            return (
              <button
                key={item.id}
                onClick={() => setTab(item.id as typeof tab)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs transition-colors ${
                  active ? 'bg-gold text-deep-navy font-semibold' : 'bg-ink-navy text-silver hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{item[locale]}</span>
              </button>
            )
          })}
        </div>
      </div>

      {/* KPI Tiles */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 p-4 sm:px-6 bg-white border-b border-[#e5e2d8]">
        <div className="rounded-xl border border-amber-400/50 bg-amber-50 p-3.5">
          <span className="text-xs text-amber-800">{isRtl ? 'نیازمند اقدام شما' : 'Needs Action'}</span>
          <b className="block text-2xl text-[#071A2E] mt-0.5">
            {letters.filter((l) => l.status === 'needs_action').length}
          </b>
        </div>
        <div className="rounded-xl border border-[#e5e2d8] bg-[#faf9f5] p-3.5">
          <span className="text-xs text-[#5d6760]">{isRtl ? 'امضا و ممهور شده' : 'Signed & Sealed'}</span>
          <b className="block text-2xl text-emerald-700 mt-0.5">
            {letters.filter((l) => l.status === 'signed').length}
          </b>
        </div>
        <div className="rounded-xl border border-[#e5e2d8] bg-[#faf9f5] p-3.5">
          <span className="text-xs text-[#5d6760]">{isRtl ? 'واحدهای چارت سازمانی' : 'Org-Chart Units'}</span>
          <b className="block text-2xl text-[#071A2E] mt-0.5">{ORG_UNITS.length}</b>
        </div>
        <div className="rounded-xl border border-red-200 bg-red-50 p-3.5">
          <span className="text-xs text-red-700">{isRtl ? 'هشدار تاخیر پاسخ' : 'Overdue Alerts'}</span>
          <b className="block text-2xl text-red-700 mt-0.5">
            {letters.filter((l) => (l.overdueDays ?? 0) > 0).length}
          </b>
        </div>
      </div>

      {tab === 'kartabl' && (
        <div className="grid lg:grid-cols-[340px_1fr] flex-1 gap-4 p-4 sm:p-6">
          {/* Letters list */}
          <div className="space-y-2.5">
            {letters.map((l) => (
              <button
                key={l.id}
                onClick={() => setSelectedId(l.id)}
                className={`w-full text-start p-4 rounded-xl border transition-all bg-white ${
                  selected?.id === l.id
                    ? 'border-[#C6A15B] ring-2 ring-[#C6A15B]/25'
                    : 'border-[#e5e2d8] hover:border-[#071A2E]/30'
                }`}
              >
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="font-mono font-bold text-[#071A2E]">{l.refNo}</span>
                  {l.status === 'signed' ? (
                    <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-semibold">
                      {isRtl ? 'امضا شده' : 'Signed'}
                    </span>
                  ) : (
                    <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-semibold">
                      {isRtl ? 'منتظر امضا' : 'Pending'}
                    </span>
                  )}
                </div>
                <p className="text-sm font-semibold text-[#17211b] line-clamp-2">{l.subject[locale]}</p>
                <p className="text-xs text-[#5d6760] mt-1.5">
                  {l.fromUnit[locale]} → {l.toUnit[locale]}
                </p>
                {(l.overdueDays ?? 0) > 0 && (
                  <p className="text-[11px] text-red-600 flex items-center gap-1 mt-1.5 font-medium">
                    <AlertTriangle className="w-3 h-3" />
                    {isRtl ? `${l.overdueDays} روز بدون پاسخ` : `${l.overdueDays}d overdue SLA`}
                  </p>
                )}
              </button>
            ))}
          </div>

          {/* Authentic Letterhead Paper + Signature Pad */}
          {selected && (
            <div className="space-y-4">
              <div className="bg-white border border-[#d8d3c5] rounded-xl p-6 sm:p-10 shadow-md relative overflow-hidden">
                {/* Subtle Watermark */}
                <div className="pointer-events-none select-none absolute inset-0 flex items-center justify-center opacity-[0.04] -rotate-12 text-5xl font-display font-bold tracking-widest text-[#071A2E]">
                  AIPulse EXECUTIVE
                </div>

                {/* Letterhead Header */}
                <div className="flex flex-wrap items-center justify-between gap-4 border-b-2 border-[#C6A15B] pb-4 mb-6 relative z-10">
                  <div className="flex items-center gap-3">
                    <PulseCrest size={40} variant="light" animate={false} />
                    <div>
                      <div className="font-display text-lg font-bold text-[#071A2E]">
                        AIPulse Executive Secretariat
                      </div>
                      <div className="text-xs text-[#5d6760]">
                        {isRtl ? 'دبیرخانه مرکزی و حاکمیت اسناد' : 'Corporate Governance & Official Correspondence'}
                      </div>
                    </div>
                  </div>
                  <div className="text-xs space-y-1 text-[#333]">
                    <div>
                      <strong>{isRtl ? 'شماره نامه:' : 'Ref:'}</strong>{' '}
                      <span className="font-mono">{selected.refNo}</span>
                    </div>
                    <div>
                      <strong>{isRtl ? 'تاریخ:' : 'Date:'}</strong> {selected.date}
                    </div>
                  </div>
                </div>

                {/* Subject & Routing */}
                <div className="space-y-3 relative z-10">
                  <div className="text-xs text-[#5d6760]">
                    <strong>{isRtl ? 'از:' : 'From:'}</strong> {selected.fromUnit[locale]} &nbsp;|&nbsp;{' '}
                    <strong>{isRtl ? 'به:' : 'To:'}</strong> {selected.toUnit[locale]}
                  </div>
                  <h3 className="text-lg font-bold text-[#071A2E]">{selected.subject[locale]}</h3>
                  <p className="text-sm leading-8 text-[#1f2937] whitespace-pre-wrap pt-2">
                    {selected.body[locale]}
                  </p>
                </div>

                {/* Signature & Stamp Display */}
                <div className="mt-10 pt-4 flex justify-end items-end gap-6 relative z-10">
                  {selected.stamped && (
                    <div className="border-2 border-[#071A2E] text-[#071A2E] rounded-full w-24 h-24 flex flex-col items-center justify-center text-[10px] font-bold -rotate-12 opacity-80">
                      <span>AIPulse</span>
                      <span>VERIFIED</span>
                      <span className="font-mono">{selected.refNo.slice(-4)}</span>
                    </div>
                  )}
                  <div className="text-center min-w-[160px]">
                    {selected.signedDataUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={selected.signedDataUrl} alt="Signature" className="h-16 mx-auto object-contain" />
                    ) : selected.status === 'signed' ? (
                      <div className="font-display italic text-2xl text-[#071A2E]">G. Resalei</div>
                    ) : (
                      <div className="h-14 border-b border-dashed border-gray-300" />
                    )}
                    <p className="text-xs text-[#5d6760] mt-1">
                      {isRtl ? 'امضا و تایید مقام مسئول' : 'Authorized Executive Sign-off'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Action & Canvas Sign Pad */}
              <div className="bg-white border border-[#e5e2d8] rounded-xl p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-sm font-semibold text-[#071A2E]">
                    <PenTool className="w-4 h-4 text-[#C6A15B]" />
                    <span>{isRtl ? 'امضای دستی و ارجاع در چارت سازمانی' : 'Handwritten Canvas Sign & Route'}</span>
                  </div>
                  <button onClick={clearCanvas} className="text-xs text-red-600 hover:underline">
                    {isRtl ? 'پاک کردن امضا' : 'Clear Pad'}
                  </button>
                </div>

                <canvas
                  ref={canvasRef}
                  width={460}
                  height={120}
                  onPointerDown={startDraw}
                  onPointerMove={moveDraw}
                  onPointerUp={endDraw}
                  onPointerLeave={endDraw}
                  className="w-full max-w-md h-28 bg-[#faf9f5] border-2 border-dashed border-[#c9c3b4] rounded-xl touch-none cursor-crosshair"
                />

                <div className="flex flex-wrap items-center gap-3">
                  <select
                    value={routeTarget}
                    onChange={(e) => setRouteTarget(e.target.value)}
                    className="border border-[#d8d3c5] rounded-lg px-3 py-2 text-xs bg-white"
                  >
                    {ORG_UNITS.map((u) => (
                      <option key={u.id} value={u.id}>
                        {isRtl ? `ارجاع به: ${u.fa}` : `Route to: ${u.en}`}
                      </option>
                    ))}
                  </select>
                  <select
                    value={ccUnit}
                    onChange={(e) => setCcUnit(e.target.value)}
                    className="border border-[#d8d3c5] rounded-lg px-3 py-2 text-xs bg-white"
                  >
                    {ORG_UNITS.map((u) => (
                      <option key={u.id} value={u.id}>
                        {isRtl ? `رونوشت: ${u.fa}` : `CC: ${u.en}`}
                      </option>
                    ))}
                  </select>
                  <button
                    onClick={applySignatureAndStamp}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#071A2E] text-white text-xs font-semibold hover:bg-[#102A43]"
                  >
                    <Stamp className="w-3.5 h-3.5 text-gold" />
                    <span>{isRtl ? 'ثبت امضا، مهر و ارجاع' : 'Sign, Stamp & Route'}</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {tab === 'compose' && (
        <div className="p-6 max-w-3xl mx-auto w-full space-y-5">
          <div className="bg-[#eaf3ec] border border-emerald-700/20 rounded-xl p-4 space-y-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-emerald-900">
              <Sparkles className="w-4 h-4" />
              <span>{isRtl ? 'پیش‌نویس هوشمند با AI' : 'AI Smart Letter Drafter'}</span>
            </div>
            <div className="flex gap-2">
              <input
                value={aiPrompt}
                onChange={(e) => setAiPrompt(e.target.value)}
                placeholder={isRtl ? 'موضوع کوتاه بنویسید (مثلاً: تمدید قرارداد و تایید بودجه)...' : 'Describe the letter topic in one line...'}
                className="flex-1 bg-white border border-emerald-700/20 rounded-lg px-3 py-2 text-xs"
              />
              <button
                type="button"
                onClick={generateAiDraft}
                className="px-4 py-2 rounded-lg bg-[#071A2E] text-white text-xs font-semibold"
              >
                {isRtl ? 'تولید پیش‌نویس' : 'Generate Draft'}
              </button>
            </div>
          </div>

          <form onSubmit={submitNewLetter} className="bg-white border border-[#e5e2d8] rounded-xl p-6 space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <input
                required
                value={draftSubject}
                onChange={(e) => setDraftSubject(e.target.value)}
                placeholder={isRtl ? 'موضوع نامه رسمی...' : 'Official letter subject...'}
                className="border border-[#d8d3c5] rounded-lg px-3 py-2.5 text-sm"
              />
              <select
                value={draftTo}
                onChange={(e) => setDraftTo(e.target.value)}
                className="border border-[#d8d3c5] rounded-lg px-3 py-2.5 text-sm bg-white"
              >
                {ORG_UNITS.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u[locale]}
                  </option>
                ))}
              </select>
            </div>
            <textarea
              required
              rows={7}
              value={draftBody}
              onChange={(e) => setDraftBody(e.target.value)}
              placeholder={isRtl ? 'متن نامه...' : 'Body text...'}
              className="w-full border border-[#d8d3c5] rounded-lg p-3.5 text-sm leading-relaxed"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#071A2E] text-white text-xs font-semibold"
            >
              <Send className="w-3.5 h-3.5 text-gold" />
              <span>{isRtl ? 'ثبت در کارتابل و صدور شماره' : 'Register & Issue Number'}</span>
            </button>
          </form>
        </div>
      )}

      {tab === 'ocr' && (
        <div className="p-6 max-w-3xl mx-auto w-full space-y-4">
          <div className="bg-white border border-[#e5e2d8] rounded-xl p-6 space-y-4">
            <h3 className="text-base font-bold text-[#071A2E] flex items-center gap-2">
              <ScanText className="w-5 h-5 text-[#C6A15B]" />
              <span>{isRtl ? 'اسکن نامه کاغذی و استخراج خودکار فیلدها (OCR)' : 'Paper Document OCR Extraction'}</span>
            </h3>
            <div className="border-2 border-dashed border-[#c9c3b4] rounded-xl p-8 text-center space-y-3 bg-[#faf9f5]">
              <FileText className="w-10 h-10 text-[#071A2E] mx-auto opacity-70" />
              <p className="text-xs text-[#5d6760]">
                {isRtl
                  ? 'روی دکمه زیر کلیک کنید تا یک نامه اسکن‌شده نمونه پردازش و به کارتابل تبدیل شود.'
                  : 'Run sample OCR extraction on a scanned vendor invoice/letter.'}
              </p>
              <button
                onClick={() => setOcrDone(true)}
                className="px-5 py-2.5 rounded-xl bg-[#071A2E] text-white text-xs font-semibold"
              >
                {isRtl ? 'اجرای اسکن و استخراج متن OCR' : 'Run Sample OCR Scan'}
              </button>
            </div>
            {ocrDone && (
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 space-y-2 text-xs text-emerald-950">
                <div className="flex items-center gap-1.5 font-bold">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                  <span>{isRtl ? 'فیلدها استخراج شدند:' : 'Extracted Fields:'}</span>
                </div>
                <p><strong>{isRtl ? 'شماره وارده:' : 'Incoming Ref:'}</strong> EXT-99412</p>
                <p><strong>{isRtl ? 'موضوع:' : 'Subject:'}</strong> Technical Equipment Delivery Schedule — Q1</p>
                <p><strong>{isRtl ? 'پیشنهاد ارجاع:' : 'Suggested Route:'}</strong> Engineering & Technical</p>
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'projects' && (
        <div className="p-6 grid md:grid-cols-3 gap-4">
          {[
            { name: { en: 'Solar Grid Expansion — Phase II', fa: 'توسعه نیروگاه خورشیدی — فاز ۲' }, pct: 78, budget: '$1.4M', status: { en: 'On Track', fa: 'در مسیر زمان‌بندی' } },
            { name: { en: 'Substation Telemetry Upgrade', fa: 'ارتقای تله‌متری پست فشار قوی' }, pct: 45, budget: '$620K', status: { en: 'Pending Audit', fa: 'منتظر تایید ناظر' } },
            { name: { en: 'Automated Treasury Ledger', fa: 'یکپارچه‌سازی دفتر کل مالی' }, pct: 92, budget: '$310K', status: { en: 'Final Sign-off', fa: 'امضای نهایی' } },
          ].map((p) => (
            <div key={p.name.en} className="bg-white border border-[#e5e2d8] rounded-xl p-5 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[#071A2E]">{p.status[locale]}</span>
                <span className="font-mono text-[#5d6760]">{p.budget}</span>
              </div>
              <h4 className="font-bold text-sm text-[#17211b]">{p.name[locale]}</h4>
              <div className="h-2.5 bg-[#f0ede4] rounded-full overflow-hidden">
                <div className="h-full bg-[#071A2E]" style={{ width: `${p.pct}%` }} />
              </div>
              <p className="text-xs text-[#5d6760]">{p.pct}% {isRtl ? 'پیشرفت فیزیکی' : 'Complete'}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
