'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { useLocale } from 'next-intl'
import {
  BookOpen,
  Bot,
  CheckCircle2,
  Coins,
  Gamepad2,
  Globe2,
  Lock,
  Mountain,
  Search,
  Send,
  Sparkles,
  Volume2,
  XCircle,
  Zap,
} from 'lucide-react'
import { PulseCrest } from '@/components/PulseCrest'

type Lang = 'en' | 'fa'
type Tab = 'journey' | 'games' | 'tutor' | 'dictionary' | 'abroad'
type Cefr = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2'

const LEVELS: Array<{ code: string; en: string; fa: string; xp: number }> = [
  { code: 'A0', en: 'Base Camp', fa: 'کمپ پایه', xp: 0 },
  { code: 'A1', en: 'Foothills', fa: 'دامنه', xp: 60 },
  { code: 'A2', en: 'Pine Trail', fa: 'مسیر کاج', xp: 140 },
  { code: 'B1', en: 'River Crossing', fa: 'گذر رودخانه', xp: 240 },
  { code: 'B2', en: 'Cliff Ridge', fa: 'یال صخره', xp: 360 },
  { code: 'C1', en: 'Glacier Pass', fa: 'گردنه یخچال', xp: 500 },
  { code: 'C2', en: 'Summit Camp', fa: 'کمپ قله', xp: 660 },
  { code: 'Pro', en: 'Ice Wall', fa: 'دیواره یخی', xp: 840 },
  { code: 'Elite', en: 'The Peak', fa: 'قله', xp: 1040 },
]

// Horizontal offsets (%) that make the level path zig-zag up the mountain, staying inside the card
const ZIGZAG = [0, 14, 28, 40, 28, 14, 0, 14, 28]

const CEFR_COLORS: Record<Cefr, string> = {
  A1: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30',
  A2: 'bg-teal-500/15 text-teal-300 border-teal-400/30',
  B1: 'bg-sky-500/15 text-sky-300 border-sky-400/30',
  B2: 'bg-indigo-500/15 text-indigo-300 border-indigo-400/30',
  C1: 'bg-fuchsia-500/15 text-fuchsia-300 border-fuchsia-400/30',
  C2: 'bg-rose-500/15 text-rose-300 border-rose-400/30',
}

const POS_COLORS: Record<string, string> = {
  noun: 'text-sky-300',
  verb: 'text-emerald-300',
  adjective: 'text-amber-300',
  adverb: 'text-fuchsia-300',
}

interface Word {
  word: string
  level: Cefr
  pos: 'noun' | 'verb' | 'adjective' | 'adverb'
  fa: string
  def: string
  example: string
  memory: { en: string; fa: string }
}

const DICTIONARY: Word[] = [
  { word: 'journey', level: 'A2', pos: 'noun', fa: 'سفر', def: 'A trip from one place to another.', example: 'The journey to the mountains took six hours.', memory: { en: 'Think "jour" = day: a day-long trip.', fa: '«jour» یعنی روز؛ سفری به اندازه یک روز.' } },
  { word: 'brave', level: 'A2', pos: 'adjective', fa: 'شجاع', def: 'Ready to face danger or pain.', example: 'She was brave enough to speak first.', memory: { en: 'Brave climbers reach the peak.', fa: 'کوهنورد شجاع به قله می‌رسد.' } },
  { word: 'improve', level: 'B1', pos: 'verb', fa: 'بهبود دادن', def: 'To make or become better.', example: 'Daily practice will improve your accent.', memory: { en: '"I-m-prove" — I am proving I got better.', fa: '«I am prove» — ثابت می‌کنم بهتر شدم.' } },
  { word: 'apple', level: 'A1', pos: 'noun', fa: 'سیب', def: 'A round fruit with red or green skin.', example: 'I eat an apple every morning.', memory: { en: 'A is for apple.', fa: 'حرف A یعنی Apple.' } },
  { word: 'quickly', level: 'A2', pos: 'adverb', fa: 'به سرعت', def: 'At a fast speed.', example: 'He finished the test quickly.', memory: { en: 'quick + ly = how you do it.', fa: 'quick + ly = چگونه انجامش می‌دهی.' } },
  { word: 'negotiate', level: 'B2', pos: 'verb', fa: 'مذاکره کردن', def: 'To discuss to reach an agreement.', example: 'We negotiated a better price.', memory: { en: '"Not go — eat": talk before you leave the table.', fa: 'قبل از ترک میز، حرف بزن و توافق کن.' } },
  { word: 'resilient', level: 'C1', pos: 'adjective', fa: 'مقاوم، انعطاف‌پذیر', def: 'Able to recover quickly from difficulty.', example: 'Resilient learners keep going after mistakes.', memory: { en: 'Re-silient: springs back again.', fa: 'مثل فنر دوباره برمی‌گردد.' } },
  { word: 'ubiquitous', level: 'C2', pos: 'adjective', fa: 'همه‌جا حاضر', def: 'Present or found everywhere.', example: 'Smartphones are ubiquitous today.', memory: { en: '"You-bee-quit-us": bees everywhere, never quit.', fa: 'زنبورها همه‌جا هستند و دست برنمی‌دارند.' } },
  { word: 'curious', level: 'B1', pos: 'adjective', fa: 'کنجکاو', def: 'Eager to know or learn something.', example: 'Children are naturally curious.', memory: { en: 'Curious → cure your questions.', fa: 'کنجکاوی سوال‌ها را درمان می‌کند.' } },
  { word: 'achieve', level: 'B1', pos: 'verb', fa: 'دست یافتن', def: 'To succeed in reaching a goal.', example: 'You can achieve fluency in a year.', memory: { en: '"A chief" achieves goals.', fa: 'یک رئیس (chief) به هدف می‌رسد.' } },
  { word: 'thoroughly', level: 'B2', pos: 'adverb', fa: 'کاملاً، دقیقاً', def: 'In a complete and careful way.', example: 'Read the instructions thoroughly.', memory: { en: 'Through and through.', fa: 'از اول تا آخر.' } },
  { word: 'eloquent', level: 'C1', pos: 'adjective', fa: 'سخنور، شیوا', def: 'Fluent and persuasive in speaking.', example: 'Her eloquent speech moved everyone.', memory: { en: '"Elo-quent" ≈ eloquence = loquacious with style.', fa: 'حرف زدن زیبا و تاثیرگذار.' } },
]

const MATCH_POOL = DICTIONARY.filter((w) => ['A1', 'A2', 'B1'].includes(w.level))

const SENTENCES: Array<{ words: string[]; fa: string }> = [
  { words: ['I', 'want', 'to', 'improve', 'my', 'English'], fa: 'می‌خواهم انگلیسی‌ام را بهتر کنم' },
  { words: ['She', 'is', 'a', 'brave', 'climber'], fa: 'او کوهنورد شجاعی است' },
  { words: ['We', 'finished', 'the', 'journey', 'quickly'], fa: 'ما سفر را سریع تمام کردیم' },
]

const COUNTRIES: Array<{
  id: string
  flag: string
  name: Record<Lang, string>
  study: Record<Lang, string>
  work: Record<Lang, string>
  ielts: string
  cost: string
  type: Array<'study' | 'work'>
}> = [
  { id: 'ca', flag: '🇨🇦', name: { en: 'Canada', fa: 'کانادا' }, study: { en: 'Colleges & universities, PGWP after graduation', fa: 'کالج و دانشگاه، مجوز کار پس از تحصیل' }, work: { en: 'Express Entry points system', fa: 'سیستم امتیازی اکسپرس اینتری' }, ielts: '6.5', cost: '$18k–35k CAD / yr', type: ['study', 'work'] },
  { id: 'de', flag: '🇩🇪', name: { en: 'Germany', fa: 'آلمان' }, study: { en: 'Low or no tuition at public universities', fa: 'شهریه کم یا رایگان در دانشگاه‌های دولتی' }, work: { en: 'Opportunity Card & Blue Card', fa: 'کارت فرصت و بلوکارت' }, ielts: '6.0', cost: '€11k / yr living', type: ['study', 'work'] },
  { id: 'au', flag: '🇦🇺', name: { en: 'Australia', fa: 'استرالیا' }, study: { en: 'Graduate visa up to 2–4 years', fa: 'ویزای فارغ‌التحصیلی ۲ تا ۴ ساله' }, work: { en: 'Skilled points-tested visas', fa: 'ویزای مهارتی امتیازی' }, ielts: '6.5', cost: '$30k–45k AUD / yr', type: ['study', 'work'] },
  { id: 'uk', flag: '🇬🇧', name: { en: 'United Kingdom', fa: 'انگلستان' }, study: { en: '1-year master’s programs', fa: 'کارشناسی ارشد یک‌ساله' }, work: { en: 'Skilled Worker visa', fa: 'ویزای کارگر ماهر' }, ielts: '6.5', cost: '£20k–30k / yr', type: ['study', 'work'] },
  { id: 'it', flag: '🇮🇹', name: { en: 'Italy', fa: 'ایتالیا' }, study: { en: 'Regional scholarships (need-based)', fa: 'بورسیه‌های منطقه‌ای (بر اساس نیاز)' }, work: { en: 'Limited — study route recommended', fa: 'محدود — مسیر تحصیلی توصیه می‌شود' }, ielts: '6.0', cost: '€8k–12k / yr', type: ['study'] },
  { id: 'ae', flag: '🇦🇪', name: { en: 'UAE', fa: 'امارات' }, study: { en: 'International branch campuses', fa: 'شعب بین‌المللی دانشگاه‌ها' }, work: { en: 'Employer-sponsored & Golden Visa', fa: 'ویزای کاری کارفرما و گلدن ویزا' }, ielts: '5.5', cost: 'AED 40k–90k / yr', type: ['study', 'work'] },
]

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

function speak(text: string) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return
  window.speechSynthesis.cancel()
  const u = new SpeechSynthesisUtterance(text)
  u.lang = 'en-US'
  u.rate = 0.9
  window.speechSynthesis.speak(u)
}

interface ChatMsg {
  from: 'tutor' | 'me'
  text: string
}

export function EdTechDemo() {
  const locale = useLocale() as Lang
  const isRtl = locale === 'fa'
  const tr = (en: string, fa: string) => (isRtl ? fa : en)

  const [tab, setTab] = useState<Tab>('journey')
  const [xp, setXp] = useState(180)
  const [coins, setCoins] = useState(45)
  const [streak, setStreak] = useState(3)
  const [selectedLevel, setSelectedLevel] = useState(2)
  const [toast, setToast] = useState('')

  const reward = (x: number, c: number) => {
    setXp((v) => v + x)
    setCoins((v) => v + c)
    setToast(`+${x} XP · +${c} 🪙`)
    window.setTimeout(() => setToast(''), 1800)
  }

  const currentLevelIdx = LEVELS.reduce((acc, l, i) => (xp >= l.xp ? i : acc), 0)
  const nextLevel = LEVELS[currentLevelIdx + 1]
  const progress = nextLevel
    ? ((xp - LEVELS[currentLevelIdx].xp) / (nextLevel.xp - LEVELS[currentLevelIdx].xp)) * 100
    : 100

  // ---------- Word Match ----------
  const [matchWords, setMatchWords] = useState<Word[]>(() => MATCH_POOL.slice(0, 4))
  const [matchMeanings, setMatchMeanings] = useState<Word[]>(() => [...MATCH_POOL.slice(0, 4)].reverse())
  const [pickedWord, setPickedWord] = useState<string | null>(null)
  const [matched, setMatched] = useState<string[]>([])
  const [wrongPair, setWrongPair] = useState<string | null>(null)

  const pickMeaning = (w: Word) => {
    if (!pickedWord || matched.includes(w.word)) return
    if (pickedWord === w.word) {
      const next = [...matched, w.word]
      setMatched(next)
      setPickedWord(null)
      reward(10, 2)
      if (next.length === matchWords.length) {
        setStreak((s) => s + 1)
      }
    } else {
      setWrongPair(w.word)
      window.setTimeout(() => setWrongPair(null), 600)
      setPickedWord(null)
    }
  }

  const newMatchRound = () => {
    setMatched([])
    setPickedWord(null)
    const words = shuffle(MATCH_POOL).slice(0, 4)
    setMatchWords(words)
    setMatchMeanings(shuffle(words))
  }

  // ---------- Sentence Builder ----------
  const [sentenceIdx, setSentenceIdx] = useState(0)
  const sentence = SENTENCES[sentenceIdx]
  const scrambled = useMemo(
    () => shuffle(sentence.words.map((w, i) => ({ w, i }))),
    [sentence]
  )
  const [built, setBuilt] = useState<number[]>([])
  const [sentenceResult, setSentenceResult] = useState<'ok' | 'bad' | null>(null)

  const checkSentence = () => {
    const ok = built.map((i) => sentence.words[i]).join(' ') === sentence.words.join(' ')
    setSentenceResult(ok ? 'ok' : 'bad')
    if (ok) {
      reward(20, 5)
      speak(sentence.words.join(' '))
    }
  }

  const nextSentence = () => {
    setBuilt([])
    setSentenceResult(null)
    setSentenceIdx((i) => (i + 1) % SENTENCES.length)
  }

  // ---------- AI Tutor (scripted simulator) ----------
  const tutorLevel = LEVELS[currentLevelIdx].code
  const [chat, setChat] = useState<ChatMsg[]>([])
  const [chatInput, setChatInput] = useState('')
  const [typing, setTyping] = useState(false)
  const chatEnd = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setChat([
      {
        from: 'tutor',
        text: tr(
          `Hi! I'm your AI conversation tutor. You're at level ${tutorLevel}. Tell me about your weekend — in English!`,
          `سلام! من معلم مکالمه هوشمند شما هستم. سطح شما ${tutorLevel} است. درباره آخر هفته‌ات به انگلیسی برایم بنویس!`
        ),
      },
    ])
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [locale])

  useEffect(() => {
    chatEnd.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  }, [chat, typing])

  const tutorReply = (msg: string): string => {
    const m = msg.toLowerCase()
    const corrections: Array<[RegExp, string]> = [
      [/\bi go\b.*\byesterday\b|\byesterday\b.*\bi go\b/, 'Small fix: with "yesterday" use the past tense → "I went".'],
      [/\bhe go\b|\bshe go\b/, 'Grammar tip: "he/she goes" — add -es in the present simple.'],
      [/\bi am agree\b/, 'Natural English: say "I agree" (no "am").'],
      [/\bpeoples\b/, '"People" is already plural — no -s needed.'],
      [/\bdid went\b/, 'After "did", use the base verb: "did go".'],
    ]
    for (const [re, tip] of corrections) {
      if (re.test(m)) return `✏️ ${tip} ${tr('Try saying it again!', '(دوباره امتحان کن!)')}`
    }
    if (/weekend|saturday|sunday/.test(m))
      return 'Sounds fun! What was the best moment of your weekend, and why? Try to use the word "because".'
    if (/travel|trip|journey|abroad/.test(m))
      return 'Great topic! New word for you: "journey" (A2). Where would you love to travel next?'
    if (/work|job|office/.test(m))
      return 'Nice! In a job interview you could say: "I am responsible for…". What are you responsible for?'
    if (/hello|hi\b|hey/.test(m)) return 'Hello! How are you feeling today? Use a full sentence please 🙂'
    if (m.split(/\s+/).length < 4)
      return 'Can you say a little more? Try a full sentence with at least 6 words.'
    return 'Well said! 👏 Your sentence is clear. Can you add a detail using "because" or "although"?'
  }

  const sendChat = () => {
    const text = chatInput.trim()
    if (!text) return
    setChat((c) => [...c, { from: 'me', text }])
    setChatInput('')
    setTyping(true)
    window.setTimeout(() => {
      setChat((c) => [...c, { from: 'tutor', text: tutorReply(text) }])
      setTyping(false)
      reward(5, 1)
    }, 900)
  }

  // ---------- Dictionary ----------
  const [dictQuery, setDictQuery] = useState('')
  const [levelFilter, setLevelFilter] = useState<'all' | Cefr>('all')
  const [openWord, setOpenWord] = useState<string | null>('improve')

  const dictResults = DICTIONARY.filter((w) => {
    const q = dictQuery.trim().toLowerCase()
    const okQ = !q || w.word.includes(q) || w.fa.includes(q)
    const okL = levelFilter === 'all' || w.level === levelFilter
    return okQ && okL
  })

  // ---------- Abroad ----------
  const [abroadFilter, setAbroadFilter] = useState<'all' | 'study' | 'work'>('all')
  const [consultSent, setConsultSent] = useState<string | null>(null)

  const tabs: Array<{ id: Tab; label: string; icon: React.ElementType }> = [
    { id: 'journey', label: tr('Journey', 'مسیر یادگیری'), icon: Mountain },
    { id: 'games', label: tr('Games', 'بازی‌ها'), icon: Gamepad2 },
    { id: 'tutor', label: tr('AI Tutor', 'معلم AI'), icon: Bot },
    { id: 'dictionary', label: tr('Dictionary', 'دیکشنری'), icon: BookOpen },
    { id: 'abroad', label: tr('Study Abroad', 'مهاجرت تحصیلی'), icon: Globe2 },
  ]

  return (
    <div dir={isRtl ? 'rtl' : 'ltr'} className="bg-gradient-to-b from-[#120d2b] to-[#071A2E] text-white min-h-[760px]">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-4 border-b border-white/10">
        <div className="flex items-center gap-3">
          <PulseCrest size={30} animate={false} />
          <div>
            <h2 className="font-display text-xl sm:text-2xl">{tr('AIPulse Academy · World Hub', 'آکادمی AIPulse · هاب جهانی')}</h2>
            <p className="text-[11px] text-white/55">
              {tr('Demo learner: Alex · All progress is local to this sandbox', 'زبان‌آموز دمو: الکس · پیشرفت فقط در همین محیط دمو ذخیره می‌شود')}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <span className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-violet-500/15 border border-violet-400/30">
            <Zap className="w-3.5 h-3.5 text-violet-300" aria-hidden="true" /> {xp} XP
          </span>
          <span className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-amber-500/15 border border-amber-400/30">
            <Coins className="w-3.5 h-3.5 text-amber-300" aria-hidden="true" /> {coins}
          </span>
          <span className="px-2.5 py-1.5 rounded-lg bg-orange-500/15 border border-orange-400/30">🔥 {streak}</span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 px-4 sm:px-6 pt-3 border-b border-white/10 overflow-x-auto">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm rounded-t-xl border-b-2 whitespace-nowrap transition-colors ${
              tab === id ? 'border-violet-400 text-violet-200 bg-white/5' : 'border-transparent text-white/60 hover:text-white'
            }`}
          >
            <Icon className="w-4 h-4" aria-hidden="true" />
            {label}
          </button>
        ))}
      </div>

      <div className="p-4 sm:p-6">
        {/* ---------------- Journey ---------------- */}
        {tab === 'journey' && (
          <div className="grid lg:grid-cols-[1.3fr_1fr] gap-6">
            <div className="relative rounded-2xl bg-white/[0.03] border border-white/10 p-5 overflow-hidden">
              <div className="text-[11px] uppercase tracking-wider text-white/50 mb-4">
                {tr('9-level mountain curriculum', 'مسیر کوهنوردی ۹ سطحی')}
              </div>
              <div className="flex flex-col-reverse gap-2">
                {LEVELS.map((l, i) => {
                  const unlocked = i <= currentLevelIdx
                  const current = i === currentLevelIdx
                  return (
                    <button
                      key={l.code}
                      onClick={() => setSelectedLevel(i)}
                      style={{ marginInlineStart: `${ZIGZAG[i]}%` }}
                      className={`w-[56%] flex items-center gap-3 px-3 py-2.5 rounded-xl border text-start transition-all ${
                        selectedLevel === i ? 'ring-2 ring-violet-400' : ''
                      } ${
                        current
                          ? 'bg-violet-500/25 border-violet-400/50'
                          : unlocked
                            ? 'bg-emerald-500/10 border-emerald-400/30'
                            : 'bg-white/[0.03] border-white/10 opacity-60'
                      }`}
                    >
                      <span className="w-9 h-9 rounded-full bg-black/30 flex items-center justify-center text-xs font-bold shrink-0">
                        {unlocked ? l.code : <Lock className="w-3.5 h-3.5" aria-hidden="true" />}
                      </span>
                      <span className="text-sm truncate">{l[locale]}</span>
                      {current && <span className="ms-auto text-[10px] text-violet-200">{tr('You', 'شما')}</span>}
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="space-y-4">
              <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-5">
                <div className="text-[11px] uppercase tracking-wider text-white/50">{tr('Current level', 'سطح فعلی')}</div>
                <div className="font-display text-3xl mt-1">
                  {LEVELS[currentLevelIdx].code} · {LEVELS[currentLevelIdx][locale]}
                </div>
                <div className="mt-4 h-2.5 rounded-full bg-white/10">
                  <div className="h-2.5 rounded-full bg-gradient-to-r from-violet-400 to-fuchsia-400 transition-all" style={{ width: `${Math.min(100, progress)}%` }} />
                </div>
                <div className="text-xs text-white/55 mt-2">
                  {nextLevel
                    ? tr(`${nextLevel.xp - xp} XP to ${nextLevel.code}`, `${nextLevel.xp - xp} امتیاز تا ${nextLevel.code}`)
                    : tr('Summit reached!', 'به قله رسیدید!')}
                </div>
              </div>
              <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-5 space-y-3">
                <div className="text-sm font-semibold">
                  {LEVELS[selectedLevel].code} — {LEVELS[selectedLevel][locale]}
                </div>
                <ul className="text-xs text-white/70 space-y-1.5">
                  {[tr('Vocabulary pack (40 words)', 'بسته لغت (۴۰ کلمه)'), tr('Grammar mission', 'ماموریت گرامر'), tr('Speaking checkpoint with AI tutor', 'آزمون مکالمه با معلم AI'), tr('Boss game: Sentence Builder', 'بازی نهایی: جمله‌سازی')].map((x) => (
                    <li key={x} className="flex gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-violet-300 shrink-0 mt-0.5" aria-hidden="true" />{x}</li>
                  ))}
                </ul>
                <button
                  onClick={() => setTab('games')}
                  disabled={selectedLevel > currentLevelIdx}
                  className="w-full py-2.5 rounded-xl bg-violet-500 hover:bg-violet-400 text-sm font-semibold disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  {selectedLevel > currentLevelIdx ? tr('Locked — earn more XP', 'قفل — امتیاز بیشتری کسب کنید') : tr('Play this level', 'شروع این مرحله')}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ---------------- Games ---------------- */}
        {tab === 'games' && (
          <div className="grid lg:grid-cols-2 gap-6">
            {/* Word match */}
            <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div className="font-semibold">{tr('Word Match', 'تطبیق لغت')}</div>
                <button onClick={newMatchRound} className="text-xs text-violet-300 hover:text-violet-200">{tr('New round', 'دور جدید')}</button>
              </div>
              <p className="text-xs text-white/55">{tr('Pick an English word, then its Persian meaning.', 'یک کلمه انگلیسی انتخاب کنید، سپس معنی فارسی آن را.')}</p>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  {matchWords.map((w) => (
                    <button
                      key={w.word}
                      disabled={matched.includes(w.word)}
                      onClick={() => {
                        setPickedWord(w.word)
                        speak(w.word)
                      }}
                      className={`w-full py-2.5 rounded-xl border text-sm transition-all ${
                        matched.includes(w.word)
                          ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-200'
                          : pickedWord === w.word
                            ? 'bg-violet-500/30 border-violet-300'
                            : 'bg-white/5 border-white/10 hover:border-violet-400/50'
                      }`}
                      dir="ltr"
                    >
                      {w.word}
                    </button>
                  ))}
                </div>
                <div className="space-y-2">
                  {matchMeanings.map((w) => (
                    <button
                      key={w.word}
                      disabled={matched.includes(w.word)}
                      onClick={() => pickMeaning(w)}
                      className={`w-full py-2.5 rounded-xl border text-sm font-farsi transition-all ${
                        matched.includes(w.word)
                          ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-200'
                          : wrongPair === w.word
                            ? 'bg-red-500/25 border-red-400 animate-pulse'
                            : 'bg-white/5 border-white/10 hover:border-violet-400/50'
                      }`}
                      dir="rtl"
                    >
                      {w.fa}
                    </button>
                  ))}
                </div>
              </div>
              {matched.length === matchWords.length && (
                <div className="flex items-center justify-between p-3 rounded-xl bg-emerald-500/10 border border-emerald-400/30 text-sm">
                  <span>🎉 {tr('Perfect round! Streak +1', 'دور کامل! رکورد +۱')}</span>
                  <button onClick={newMatchRound} className="text-xs px-3 py-1.5 rounded-lg bg-emerald-500 font-semibold">{tr('Next', 'بعدی')}</button>
                </div>
              )}
            </div>

            {/* Sentence builder */}
            <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-5 space-y-4">
              <div className="font-semibold">{tr('Sentence Builder', 'جمله‌ساز')}</div>
              <p className="text-xs text-white/55">
                {tr('Build the English sentence for:', 'جمله انگلیسی را بسازید برای:')}{' '}
                <span className="font-farsi text-white" dir="rtl">«{sentence.fa}»</span>
              </p>
              <div dir="ltr" className="min-h-[52px] flex flex-wrap gap-2 p-3 rounded-xl bg-black/25 border border-dashed border-white/20">
                {built.map((i, pos) => (
                  <button
                    key={`${i}-${pos}`}
                    onClick={() => {
                      setBuilt((b) => b.filter((_, p) => p !== pos))
                      setSentenceResult(null)
                    }}
                    className="px-3 py-1.5 rounded-lg bg-violet-500/30 border border-violet-300/50 text-sm"
                  >
                    {sentence.words[i]}
                  </button>
                ))}
              </div>
              <div dir="ltr" className="flex flex-wrap gap-2">
                {scrambled.map(({ w, i }) => (
                  <button
                    key={i}
                    disabled={built.includes(i)}
                    onClick={() => {
                      setBuilt((b) => [...b, i])
                      setSentenceResult(null)
                    }}
                    className="px-3 py-1.5 rounded-lg bg-white/5 border border-white/15 text-sm hover:border-violet-400/60 disabled:opacity-25"
                  >
                    {w}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={checkSentence}
                  disabled={built.length !== sentence.words.length || sentenceResult === 'ok'}
                  className="px-4 py-2 rounded-xl bg-violet-500 hover:bg-violet-400 text-sm font-semibold disabled:opacity-40"
                >
                  {tr('Check', 'بررسی')}
                </button>
                {sentenceResult === 'ok' && (
                  <>
                    <span className="flex items-center gap-1 text-sm text-emerald-300"><CheckCircle2 className="w-4 h-4" aria-hidden="true" /> {tr('Correct!', 'درست!')}</span>
                    <button onClick={nextSentence} className="ms-auto text-xs px-3 py-1.5 rounded-lg bg-emerald-500 font-semibold">{tr('Next', 'بعدی')}</button>
                  </>
                )}
                {sentenceResult === 'bad' && (
                  <span className="flex items-center gap-1 text-sm text-red-300"><XCircle className="w-4 h-4" aria-hidden="true" /> {tr('Not quite — tap words to remove them', 'هنوز نه — روی کلمه‌ها بزنید تا حذف شوند')}</span>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ---------------- Tutor ---------------- */}
        {tab === 'tutor' && (
          <div className="max-w-3xl mx-auto rounded-2xl bg-white/[0.04] border border-white/10 flex flex-col h-[560px]">
            <div className="flex items-center gap-2 px-4 py-3 border-b border-white/10 text-sm">
              <Bot className="w-5 h-5 text-violet-300" aria-hidden="true" />
              <span className="font-semibold">{tr('AI Conversation Tutor', 'معلم مکالمه هوشمند')}</span>
              <span className="ms-auto text-[11px] px-2 py-0.5 rounded-full bg-violet-500/20 text-violet-200">
                {tr('Level-aware', 'متناسب با سطح')}: {tutorLevel}
              </span>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {chat.map((m, i) => (
                <div key={i} className={`flex ${m.from === 'me' ? 'justify-end' : 'justify-start'}`}>
                  <div
                    dir="auto"
                    className={`max-w-[80%] px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed ${
                      m.from === 'me' ? 'bg-violet-500 text-white' : 'bg-white/10 text-white/90'
                    }`}
                  >
                    {m.text}
                    {m.from === 'tutor' && (
                      <button onClick={() => speak(m.text.replace(/[✏️👏🙂]/g, ''))} className="ms-2 inline-flex align-middle text-white/50 hover:text-white" aria-label="listen">
                        <Volume2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
              {typing && <div className="text-xs text-white/50">{tr('Tutor is typing…', 'معلم در حال نوشتن…')}</div>}
              <div ref={chatEnd} />
            </div>
            <div className="px-4 pb-2 flex flex-wrap gap-1.5">
              {['Yesterday I go to the park', 'I am agree with you', 'I love to travel abroad'].map((s) => (
                <button key={s} onClick={() => setChatInput(s)} className="text-[11px] px-2.5 py-1 rounded-full border border-white/15 text-white/70 hover:border-violet-400/60" dir="ltr">
                  {s}
                </button>
              ))}
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault()
                sendChat()
              }}
              className="flex gap-2 p-3 border-t border-white/10"
            >
              <input
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                dir="ltr"
                placeholder="Type in English…"
                className="flex-1 bg-black/25 border border-white/10 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-violet-400/60"
              />
              <button type="submit" className="px-4 rounded-xl bg-violet-500 hover:bg-violet-400" aria-label="send">
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        )}

        {/* ---------------- Dictionary ---------------- */}
        {tab === 'dictionary' && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              <div className="relative flex-1 min-w-[220px]">
                <Search className="w-4 h-4 absolute top-1/2 -translate-y-1/2 start-3 text-white/40" aria-hidden="true" />
                <input
                  value={dictQuery}
                  onChange={(e) => setDictQuery(e.target.value)}
                  placeholder={tr('Search English or Persian…', 'جستجوی انگلیسی یا فارسی…')}
                  className="w-full bg-white/5 border border-white/10 rounded-xl ps-9 pe-3 py-2.5 text-sm focus:outline-none focus:border-violet-400/60"
                />
              </div>
              {(['all', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'] as const).map((l) => (
                <button
                  key={l}
                  onClick={() => setLevelFilter(l)}
                  className={`px-3 py-2 rounded-xl text-xs border ${
                    levelFilter === l ? 'bg-violet-500 border-violet-400' : l === 'all' ? 'border-white/15 text-white/70' : CEFR_COLORS[l]
                  }`}
                >
                  {l === 'all' ? tr('All', 'همه') : l}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap gap-3 text-[11px] text-white/55">
              {Object.entries(POS_COLORS).map(([p, c]) => (
                <span key={p} className={c}>● {p}</span>
              ))}
            </div>
            <div className="grid md:grid-cols-2 gap-3">
              {dictResults.map((w) => {
                const open = openWord === w.word
                return (
                  <div key={w.word} className="rounded-xl bg-white/[0.04] border border-white/10 p-4">
                    <button onClick={() => setOpenWord(open ? null : w.word)} className="w-full flex items-center gap-3 text-start">
                      <span className="font-display text-2xl" dir="ltr">{w.word}</span>
                      <span className={`text-[11px] italic ${POS_COLORS[w.pos]}`}>{w.pos}</span>
                      <span className={`ms-auto text-[10px] px-2 py-0.5 rounded-full border ${CEFR_COLORS[w.level]}`}>{w.level}</span>
                    </button>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="font-farsi text-white/80" dir="rtl">{w.fa}</span>
                      <button onClick={() => speak(w.word)} className="text-white/50 hover:text-violet-300" aria-label="pronounce">
                        <Volume2 className="w-4 h-4" />
                      </button>
                    </div>
                    {open && (
                      <div className="mt-3 pt-3 border-t border-white/10 space-y-2 text-sm">
                        <p dir="ltr" className="text-white/80">{w.def}</p>
                        <p dir="ltr" className="text-white/60 italic">
                          “{w.example}”
                          <button onClick={() => speak(w.example)} className="ms-2 inline-flex align-middle text-white/50 hover:text-violet-300" aria-label="listen">
                            <Volume2 className="w-3.5 h-3.5" />
                          </button>
                        </p>
                        <p className="text-xs flex gap-1.5 text-amber-200/90">
                          <Sparkles className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden="true" />
                          {w.memory[locale]}
                        </p>
                      </div>
                    )}
                  </div>
                )
              })}
              {dictResults.length === 0 && (
                <div className="text-sm text-white/45 p-6">{tr('No words found.', 'کلمه‌ای پیدا نشد.')}</div>
              )}
            </div>
          </div>
        )}

        {/* ---------------- Abroad ---------------- */}
        {tab === 'abroad' && (
          <div className="space-y-4">
            <div className="flex gap-2">
              {(['all', 'study', 'work'] as const).map((f) => (
                <button
                  key={f}
                  onClick={() => setAbroadFilter(f)}
                  className={`px-4 py-2 rounded-full text-xs border ${abroadFilter === f ? 'bg-violet-500 border-violet-400' : 'border-white/15 text-white/70'}`}
                >
                  {f === 'all' ? tr('All', 'همه') : f === 'study' ? tr('Study', 'تحصیل') : tr('Work', 'کار')}
                </button>
              ))}
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {COUNTRIES.filter((c) => abroadFilter === 'all' || c.type.includes(abroadFilter)).map((c) => (
                <div key={c.id} className="rounded-2xl bg-white/[0.04] border border-white/10 p-5 flex flex-col gap-3">
                  <div className="flex items-center gap-3">
                    <span className="text-3xl" aria-hidden="true">{c.flag}</span>
                    <span className="font-display text-2xl">{c.name[locale]}</span>
                  </div>
                  <div className="text-xs space-y-1.5 text-white/75">
                    <div><b className="text-white">{tr('Study', 'تحصیل')}:</b> {c.study[locale]}</div>
                    <div><b className="text-white">{tr('Work', 'کار')}:</b> {c.work[locale]}</div>
                    <div className="flex gap-3 pt-1 text-white/60">
                      <span>IELTS ≥ {c.ielts}</span>
                      <span dir="ltr">{c.cost}</span>
                    </div>
                  </div>
                  <button
                    onClick={() => setConsultSent(c.id)}
                    disabled={consultSent === c.id}
                    className="mt-auto py-2 rounded-xl border border-violet-400/50 text-violet-200 text-xs font-semibold hover:bg-violet-500/20 disabled:bg-emerald-500/15 disabled:border-emerald-400/40 disabled:text-emerald-200"
                  >
                    {consultSent === c.id ? tr('✓ Consultation request sent (demo)', '✓ درخواست مشاوره ثبت شد (دمو)') : tr('Book a consultation', 'رزرو مشاوره')}
                  </button>
                </div>
              ))}
            </div>
            <p className="text-[11px] text-white/45">
              {tr('Figures are illustrative demo data, not immigration advice.', 'ارقام صرفاً داده نمایشی دمو هستند و مشاوره مهاجرتی محسوب نمی‌شوند.')}
            </p>
          </div>
        )}
      </div>

      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-xl bg-violet-600 text-sm font-semibold shadow-xl">
          {toast}
        </div>
      )}
    </div>
  )
}
