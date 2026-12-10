'use client'

import { useMemo, useState } from 'react'
import { useLocale } from 'next-intl'
import {
  BarChart3,
  CheckCircle2,
  ClipboardCheck,
  Minus,
  Package,
  Plus,
  Printer,
  Search,
  ShieldAlert,
  ShoppingCart,
  Trash2,
  UserCircle2,
  X,
} from 'lucide-react'
import { PulseCrest } from '@/components/PulseCrest'

type Lang = 'en' | 'fa'
type Role = 'cashier' | 'manager'
type Tab = 'counter' | 'approvals' | 'inventory' | 'dashboard'

interface Product {
  sku: string
  name: Record<Lang, string>
  category: Record<Lang, string>
  price: number // VAT-inclusive, AED
  cost: number
  stock: number
}

interface CartLine {
  id: string
  sku: string // 'CUSTOM' for free-form repair / bespoke lines
  desc: string
  price: number
  cost: number
  qty: number
}

interface Payment {
  id: string
  method: string
  amount: number
  date: string
  ref: string
}

interface Customer {
  id: string
  name: string
  phone: string
  tier: 'Gold' | 'Platinum' | 'Silver'
}

interface Approval {
  id: string
  pct: number
  amount: number
  requestedAt: string
  status: 'pending' | 'approved' | 'rejected'
}

interface Sale {
  id: string
  invoiceNo: string
  customer: string
  lines: CartLine[]
  subtotal: number
  discount: number
  total: number
  vat: number
  cost: number
  payments: Payment[]
  at: string
}

const VAT_RATE = 0.05
const CASHIER_DISCOUNT_LIMIT = 10

const INITIAL_PRODUCTS: Product[] = [
  { sku: 'RG-1042', name: { en: 'Solitaire Ring 18K — 1.0ct', fa: 'انگشتر سولیتر ۱۸ عیار — ۱ قیراط' }, category: { en: 'Rings', fa: 'انگشتر' }, price: 18900, cost: 12100, stock: 4 },
  { sku: 'RG-2210', name: { en: 'Eternity Band Rose Gold', fa: 'حلقه ابدیت رزگلد' }, category: { en: 'Rings', fa: 'انگشتر' }, price: 7450, cost: 4300, stock: 7 },
  { sku: 'NK-0331', name: { en: 'Pearl Drop Necklace', fa: 'گردنبند مروارید آویز' }, category: { en: 'Necklaces', fa: 'گردنبند' }, price: 5200, cost: 2900, stock: 5 },
  { sku: 'NK-0870', name: { en: 'Emerald Halo Pendant', fa: 'آویز زمرد هاله‌ای' }, category: { en: 'Necklaces', fa: 'گردنبند' }, price: 11250, cost: 7000, stock: 2 },
  { sku: 'BR-5120', name: { en: 'Tennis Bracelet 3ct', fa: 'دستبند تنیسی ۳ قیراط' }, category: { en: 'Bracelets', fa: 'دستبند' }, price: 24600, cost: 16800, stock: 3 },
  { sku: 'BR-5301', name: { en: 'Gold Cuff 21K', fa: 'دستبند النگویی ۲۱ عیار' }, category: { en: 'Bracelets', fa: 'دستبند' }, price: 9800, cost: 7600, stock: 6 },
  { sku: 'ER-7710', name: { en: 'Diamond Studs 0.5ct', fa: 'گوشواره میخی الماس ۰.۵ قیراط' }, category: { en: 'Earrings', fa: 'گوشواره' }, price: 6300, cost: 3800, stock: 9 },
  { sku: 'ER-7802', name: { en: 'Sapphire Huggies', fa: 'گوشواره حلقه‌ای یاقوت کبود' }, category: { en: 'Earrings', fa: 'گوشواره' }, price: 4150, cost: 2350, stock: 1 },
  { sku: 'WT-9004', name: { en: 'Ladies Watch Mother-of-Pearl', fa: 'ساعت زنانه صدفی' }, category: { en: 'Watches', fa: 'ساعت' }, price: 13900, cost: 9900, stock: 2 },
]

const CUSTOMERS: Customer[] = [
  { id: 'c1', name: 'Sara Ahmadi', phone: '+971 50 111 2233', tier: 'Platinum' },
  { id: 'c2', name: 'Omar Haddad', phone: '+971 55 404 1188', tier: 'Gold' },
  { id: 'c3', name: 'Lina Haddad', phone: '+971 52 773 9001', tier: 'Silver' },
  { id: 'c4', name: 'Daniel Moreau', phone: '+1 416 555 0142', tier: 'Gold' },
  { id: 'c5', name: 'Maryam Karimi', phone: '+971 58 220 6610', tier: 'Platinum' },
  { id: 'c6', name: 'Arjun Mehta', phone: '+971 50 909 3321', tier: 'Silver' },
]

const PAYMENT_METHODS: Array<{ id: string; en: string; fa: string }> = [
  { id: 'cash', en: 'Cash', fa: 'نقد' },
  { id: 'visa', en: 'Visa', fa: 'ویزا' },
  { id: 'mastercard', en: 'Mastercard', fa: 'مسترکارت' },
  { id: 'amex', en: 'Amex', fa: 'امکس' },
  { id: 'debit', en: 'Debit Card', fa: 'کارت نقدی' },
  { id: 'applepay', en: 'Apple Pay', fa: 'اپل‌پی' },
  { id: 'googlepay', en: 'Google Pay', fa: 'گوگل‌پی' },
  { id: 'transfer', en: 'Bank Transfer', fa: 'انتقال بانکی' },
  { id: 'cheque', en: 'Cheque', fa: 'چک' },
  { id: 'link', en: 'Payment Link', fa: 'لینک پرداخت' },
  { id: 'bnpl', en: 'Installments (BNPL)', fa: 'اقساطی (BNPL)' },
  { id: 'gift', en: 'Gift Card', fa: 'کارت هدیه' },
  { id: 'credit', en: 'Store Credit', fa: 'اعتبار فروشگاه' },
  { id: 'points', en: 'Loyalty Points', fa: 'امتیاز باشگاه' },
  { id: 'oldgold', en: 'Old Gold Trade-in', fa: 'تعویض طلای کهنه' },
]

const today = () => new Date().toISOString().slice(0, 10)
const uid = () => Math.random().toString(36).slice(2, 9)
const round2 = (n: number) => Math.round(n * 100) / 100

export function PosDemo() {
  const locale = useLocale() as Lang
  const isRtl = locale === 'fa'
  const tr = (en: string, fa: string) => (isRtl ? fa : en)
  const money = (n: number) =>
    `${n.toLocaleString(isRtl ? 'fa-IR' : 'en-US', { maximumFractionDigits: 2 })} AED`

  const [role, setRole] = useState<Role>('cashier')
  const [tab, setTab] = useState<Tab>('counter')
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS)
  const [productQuery, setProductQuery] = useState('')
  const [cart, setCart] = useState<CartLine[]>([])
  const [customerQuery, setCustomerQuery] = useState('')
  const [customer, setCustomer] = useState<Customer | null>(null)
  const [discountPct, setDiscountPct] = useState(0)
  const [approvals, setApprovals] = useState<Approval[]>([])
  const [payments, setPayments] = useState<Payment[]>([])
  const [payMethod, setPayMethod] = useState('visa')
  const [payAmount, setPayAmount] = useState('')
  const [payDate, setPayDate] = useState(today())
  const [payRef, setPayRef] = useState('')
  const [sales, setSales] = useState<Sale[]>([])
  const [invoice, setInvoice] = useState<Sale | null>(null)
  const [toast, setToast] = useState('')

  const flash = (msg: string) => {
    setToast(msg)
    window.setTimeout(() => setToast(''), 2600)
  }

  // ---------- Derived totals ----------
  const subtotal = round2(cart.reduce((s, l) => s + l.price * l.qty, 0))
  const discount = round2((subtotal * discountPct) / 100)
  const total = round2(subtotal - discount)
  const vat = round2((total * VAT_RATE) / (1 + VAT_RATE)) // 5/105 of VAT-inclusive total
  const paid = round2(payments.reduce((s, p) => s + p.amount, 0))
  const remaining = round2(total - paid)

  const currentApproval = approvals.find(
    (a) => a.pct === discountPct && a.status !== 'rejected'
  )
  const needsApproval = role === 'cashier' && discountPct > CASHIER_DISCOUNT_LIMIT
  const discountCleared = !needsApproval || currentApproval?.status === 'approved'

  const filteredProducts = useMemo(() => {
    const words = productQuery.toLowerCase().split(/\s+/).filter(Boolean)
    return products.filter((p) => {
      const hay = `${p.sku} ${p.name.en} ${p.name.fa} ${p.category.en} ${p.category.fa}`.toLowerCase()
      return words.every((w) => hay.includes(w))
    })
  }, [productQuery, products])

  // Multi-word customer search: every word must match name or phone
  const customerMatches = useMemo(() => {
    const words = customerQuery.toLowerCase().split(/\s+/).filter(Boolean)
    if (!words.length) return []
    return CUSTOMERS.filter((c) => {
      const hay = `${c.name} ${c.phone.replace(/\s/g, '')} ${c.phone}`.toLowerCase()
      return words.every((w) => hay.includes(w))
    })
  }, [customerQuery])

  // ---------- Cart actions ----------
  const reservedQty = (sku: string) =>
    cart.filter((l) => l.sku === sku).reduce((s, l) => s + l.qty, 0)

  const addProduct = (p: Product) => {
    if (reservedQty(p.sku) >= p.stock) {
      flash(tr('Not enough stock for this item', 'موجودی این کالا کافی نیست'))
      return
    }
    setCart((prev) => {
      const existing = prev.find((l) => l.sku === p.sku)
      if (existing) return prev.map((l) => (l === existing ? { ...l, qty: l.qty + 1 } : l))
      return [...prev, { id: uid(), sku: p.sku, desc: p.name[locale], price: p.price, cost: p.cost, qty: 1 }]
    })
  }

  const addCustomLine = () => {
    setCart((prev) => [
      ...prev,
      {
        id: uid(),
        sku: 'CUSTOM',
        desc: tr('Ring resizing & rhodium plating', 'تغییر سایز انگشتر و آبکاری رودیوم'),
        price: 350,
        cost: 90,
        qty: 1,
      },
    ])
  }

  const changeQty = (line: CartLine, delta: number) => {
    if (delta > 0 && line.sku !== 'CUSTOM') {
      const p = products.find((x) => x.sku === line.sku)
      if (p && reservedQty(line.sku) >= p.stock) {
        flash(tr('Not enough stock for this item', 'موجودی این کالا کافی نیست'))
        return
      }
    }
    setCart((prev) =>
      prev
        .map((l) => (l.id === line.id ? { ...l, qty: l.qty + delta } : l))
        .filter((l) => l.qty > 0)
    )
  }

  const updateCustom = (id: string, patch: Partial<Pick<CartLine, 'desc' | 'price'>>) =>
    setCart((prev) => prev.map((l) => (l.id === id ? { ...l, ...patch } : l)))

  // ---------- Discount approval ----------
  const requestApproval = () => {
    setApprovals((prev) => [
      ...prev.filter((a) => !(a.pct === discountPct && a.status === 'pending')),
      { id: uid(), pct: discountPct, amount: discount, requestedAt: new Date().toLocaleTimeString(), status: 'pending' },
    ])
    flash(tr('Approval request sent to manager', 'درخواست تایید برای مدیر ارسال شد'))
  }

  const decide = (id: string, status: 'approved' | 'rejected') =>
    setApprovals((prev) => prev.map((a) => (a.id === id ? { ...a, status } : a)))

  // ---------- Payments ----------
  const addPayment = () => {
    const amount = round2(parseFloat(payAmount || String(remaining)))
    if (!amount || amount <= 0) return
    if (amount > remaining + 0.001 && payMethod !== 'cash') {
      flash(tr('Only cash can exceed the balance (change due)', 'فقط پرداخت نقدی می‌تواند بیشتر از مانده باشد (باقی‌مانده پول)'))
      return
    }
    setPayments((prev) => [...prev, { id: uid(), method: payMethod, amount, date: payDate, ref: payRef.trim() }])
    setPayAmount('')
    setPayRef('')
  }

  const updatePayment = (id: string, patch: Partial<Pick<Payment, 'date' | 'ref'>>) =>
    setPayments((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)))

  const canComplete = cart.length > 0 && remaining <= 0.001 && discountCleared

  const completeSale = () => {
    if (!canComplete) return
    const sale: Sale = {
      id: uid(),
      invoiceNo: `INV-${String(1001 + sales.length).padStart(5, '0')}`,
      customer: customer?.name ?? tr('Walk-in customer', 'مشتری حضوری'),
      lines: cart,
      subtotal,
      discount,
      total,
      vat,
      cost: round2(cart.reduce((s, l) => s + l.cost * l.qty, 0)),
      payments,
      at: new Date().toLocaleString(isRtl ? 'fa-IR' : 'en-US'),
    }
    setProducts((prev) =>
      prev.map((p) => {
        const sold = cart.filter((l) => l.sku === p.sku).reduce((s, l) => s + l.qty, 0)
        return sold ? { ...p, stock: p.stock - sold } : p
      })
    )
    setSales((prev) => [sale, ...prev])
    setInvoice(sale)
    setCart([])
    setPayments([])
    setDiscountPct(0)
    setCustomer(null)
    setCustomerQuery('')
  }

  const printInvoice = (sale: Sale) => {
    const w = window.open('', '_blank', 'width=720,height=900')
    if (!w) return
    const rows = sale.lines
      .map((l) => `<tr><td>${l.sku}</td><td>${escapeHtml(l.desc)}</td><td>${l.qty}</td><td>${l.price.toFixed(2)}</td><td>${(l.price * l.qty).toFixed(2)}</td></tr>`)
      .join('')
    const pays = sale.payments
      .map((p) => `<tr><td>${methodLabel(p.method, 'en')}</td><td>${p.date}</td><td>${escapeHtml(p.ref || '—')}</td><td>${p.amount.toFixed(2)}</td></tr>`)
      .join('')
    w.document.write(`<!DOCTYPE html><html><head><title>${sale.invoiceNo}</title><style>
      body{font-family:Georgia,serif;color:#071A2E;padding:32px}h1{font-weight:400;margin:0}
      .gold{color:#C6A15B}table{width:100%;border-collapse:collapse;margin:16px 0;font-size:13px}
      th,td{border-bottom:1px solid #e5dfd2;padding:6px;text-align:left}.tot td{border:none}
      .demo{font-size:11px;color:#888;margin-top:24px}</style></head><body>
      <h1>AIPulse <span class="gold">Demo Boutique</span></h1>
      <p>Tax Invoice ${sale.invoiceNo} · ${sale.at}<br/>Customer: ${escapeHtml(sale.customer)}</p>
      <table><tr><th>SKU</th><th>Description</th><th>Qty</th><th>Unit</th><th>Total</th></tr>${rows}</table>
      <table class="tot"><tr><td>Subtotal</td><td>${sale.subtotal.toFixed(2)} AED</td></tr>
      <tr><td>Discount</td><td>-${sale.discount.toFixed(2)} AED</td></tr>
      <tr><td><b>Total (VAT incl.)</b></td><td><b>${sale.total.toFixed(2)} AED</b></td></tr>
      <tr><td>VAT 5% included</td><td>${sale.vat.toFixed(2)} AED</td></tr></table>
      <table><tr><th>Payment</th><th>Date</th><th>Reference</th><th>Amount</th></tr>${pays}</table>
      <p class="demo">Synthetic demo invoice generated by the AIPulse Live Sandbox. Not a real transaction.</p>
      <script>window.onload=function(){window.print()}</script></body></html>`)
    w.document.close()
  }

  // ---------- Dashboard ----------
  const stats = useMemo(() => {
    const revenue = sales.reduce((s, x) => s + x.total, 0)
    const vatTotal = sales.reduce((s, x) => s + x.vat, 0)
    const netRevenue = revenue - vatTotal
    const cost = sales.reduce((s, x) => s + x.cost, 0)
    const margin = netRevenue - cost
    const byMethod: Record<string, number> = {}
    sales.forEach((s) => s.payments.forEach((p) => (byMethod[p.method] = (byMethod[p.method] || 0) + p.amount)))
    return { revenue, vatTotal, margin, marginPct: netRevenue ? (margin / netRevenue) * 100 : 0, byMethod }
  }, [sales])

  const pendingCount = approvals.filter((a) => a.status === 'pending').length

  const methodLabel = (id: string, lang: Lang = locale) => {
    const m = PAYMENT_METHODS.find((x) => x.id === id)
    return m ? m[lang] : id
  }

  const tabs: Array<{ id: Tab; label: string; icon: React.ElementType; badge?: number }> = [
    { id: 'counter', label: tr('Sales Counter', 'صندوق فروش'), icon: ShoppingCart },
    { id: 'approvals', label: tr('Approvals', 'کارتابل تایید'), icon: ClipboardCheck, badge: pendingCount },
    { id: 'inventory', label: tr('Inventory', 'انبار'), icon: Package },
    { id: 'dashboard', label: tr('Margin Dashboard', 'داشبورد سود'), icon: BarChart3 },
  ]

  return (
    <div dir={isRtl ? 'rtl' : 'ltr'} className="bg-[#0b1f35] text-white min-h-[760px]">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-4 border-b border-white/10 bg-[#071A2E]">
        <div className="flex items-center gap-3">
          <PulseCrest size={30} animate={false} />
          <div>
            <h2 className="font-display text-xl sm:text-2xl">
              {tr('AIPulse Boutique POS', 'صندوق فروشگاهی AIPulse')}
            </h2>
            <p className="text-[11px] text-white/55">
              {tr('Demo Boutique · Dubai Branch · VAT 5% inclusive', 'فروشگاه دمو · شعبه دبی · مالیات ۵٪ داخل قیمت')}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1 bg-white/5 border border-white/10 rounded-xl p-1">
          {(['cashier', 'manager'] as Role[]).map((r) => (
            <button
              key={r}
              onClick={() => setRole(r)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                role === r ? 'bg-gold text-deep-navy' : 'text-white/60 hover:text-white'
              }`}
            >
              <UserCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
              {r === 'cashier' ? tr('Cashier', 'صندوقدار') : tr('Manager', 'مدیر')}
            </button>
          ))}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 px-4 sm:px-6 pt-3 border-b border-white/10 overflow-x-auto">
        {tabs.map(({ id, label, icon: Icon, badge }) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm rounded-t-xl border-b-2 whitespace-nowrap transition-colors ${
              tab === id ? 'border-gold text-gold bg-white/5' : 'border-transparent text-white/60 hover:text-white'
            }`}
          >
            <Icon className="w-4 h-4" aria-hidden="true" />
            {label}
            {!!badge && (
              <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-red-500 text-white text-[10px] flex items-center justify-center">
                {badge}
              </span>
            )}
          </button>
        ))}
      </div>

      <div className="p-4 sm:p-6">
        {tab === 'counter' && (
          <div className="grid xl:grid-cols-[1.1fr_1fr] gap-5">
            {/* Catalog */}
            <section className="space-y-3">
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 absolute top-1/2 -translate-y-1/2 start-3 text-white/40" aria-hidden="true" />
                  <input
                    value={productQuery}
                    onChange={(e) => setProductQuery(e.target.value)}
                    placeholder={tr('Search SKU, name or category…', 'جستجوی SKU، نام یا دسته…')}
                    className="w-full bg-white/5 border border-white/10 rounded-xl ps-9 pe-3 py-2.5 text-sm placeholder:text-white/35 focus:outline-none focus:border-gold/50"
                  />
                </div>
                <button
                  onClick={addCustomLine}
                  className="px-3 py-2 rounded-xl border border-gold/40 text-gold text-xs font-semibold hover:bg-gold/10 whitespace-nowrap"
                >
                  + CUSTOM
                </button>
              </div>
              <div className="grid sm:grid-cols-2 gap-2.5 max-h-[560px] overflow-y-auto pe-1">
                {filteredProducts.map((p) => {
                  const left = p.stock - reservedQty(p.sku)
                  return (
                    <button
                      key={p.sku}
                      onClick={() => addProduct(p)}
                      disabled={left <= 0}
                      className="text-start p-3.5 rounded-xl bg-white/[0.04] border border-white/10 hover:border-gold/50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                    >
                      <div className="flex justify-between text-[10px] text-white/45 mb-1">
                        <span className="font-mono">{p.sku}</span>
                        <span className={left <= 1 ? 'text-amber-300' : ''}>
                          {tr('Stock', 'موجودی')}: {left}
                        </span>
                      </div>
                      <div className="text-sm font-medium leading-snug">{p.name[locale]}</div>
                      <div className="text-gold text-sm mt-1.5 font-semibold">{money(p.price)}</div>
                    </button>
                  )
                })}
              </div>
            </section>

            {/* Cart & checkout */}
            <section className="space-y-4">
              {/* Customer */}
              <div className="bg-white/[0.04] border border-white/10 rounded-xl p-3.5">
                <div className="text-[11px] uppercase tracking-wider text-white/50 mb-2">{tr('Customer', 'مشتری')}</div>
                {customer ? (
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-sm font-medium">{customer.name}</div>
                      <div className="text-[11px] text-white/50" dir="ltr">{customer.phone} · {customer.tier}</div>
                    </div>
                    <button onClick={() => setCustomer(null)} className="text-white/50 hover:text-white" aria-label="clear">
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <div className="relative">
                    <input
                      value={customerQuery}
                      onChange={(e) => setCustomerQuery(e.target.value)}
                      placeholder={tr('Multi-word search, e.g. "lina 773"', 'جستجوی چندکلمه‌ای، مثلا «lina 773»')}
                      className="w-full bg-[#071A2E] border border-white/10 rounded-lg px-3 py-2 text-sm placeholder:text-white/35 focus:outline-none focus:border-gold/50"
                    />
                    {customerMatches.length > 0 && (
                      <div className="absolute z-10 mt-1 w-full bg-[#102A43] border border-white/15 rounded-lg overflow-hidden shadow-xl">
                        {customerMatches.map((c) => (
                          <button
                            key={c.id}
                            onClick={() => {
                              setCustomer(c)
                              setCustomerQuery('')
                            }}
                            className="w-full text-start px-3 py-2 text-sm hover:bg-white/10 flex justify-between"
                          >
                            <span>{c.name}</span>
                            <span className="text-[11px] text-white/50" dir="ltr">{c.phone}</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Lines */}
              <div className="bg-white/[0.04] border border-white/10 rounded-xl divide-y divide-white/10">
                {cart.length === 0 && (
                  <div className="p-6 text-center text-sm text-white/45">
                    {tr('Cart is empty — tap a product or add a CUSTOM line', 'سبد خالی است — روی کالا بزنید یا آیتم CUSTOM اضافه کنید')}
                  </div>
                )}
                {cart.map((l) => (
                  <div key={l.id} className="p-3 flex items-center gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="text-[10px] font-mono text-white/45">{l.sku}</div>
                      {l.sku === 'CUSTOM' ? (
                        <div className="flex gap-2 mt-1">
                          <input
                            value={l.desc}
                            onChange={(e) => updateCustom(l.id, { desc: e.target.value })}
                            className="flex-1 min-w-0 bg-[#071A2E] border border-white/10 rounded px-2 py-1 text-xs"
                          />
                          <input
                            type="number"
                            min={0}
                            value={l.price}
                            onChange={(e) => updateCustom(l.id, { price: Math.max(0, parseFloat(e.target.value) || 0) })}
                            className="w-24 bg-[#071A2E] border border-white/10 rounded px-2 py-1 text-xs"
                          />
                        </div>
                      ) : (
                        <div className="text-sm truncate">{l.desc}</div>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button onClick={() => changeQty(l, -1)} className="w-7 h-7 rounded-lg bg-white/10 flex items-center justify-center hover:bg-white/20" aria-label="-">
                        {l.qty === 1 ? <Trash2 className="w-3.5 h-3.5" /> : <Minus className="w-3.5 h-3.5" />}
                      </button>
                      <span className="w-6 text-center text-sm">{l.qty}</span>
                      <button onClick={() => changeQty(l, 1)} className="w-7 h-7 rounded-lg bg-white/10 flex items-center justify-center hover:bg-white/20" aria-label="+">
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="w-28 text-end text-sm font-semibold">{money(l.price * l.qty)}</div>
                  </div>
                ))}
              </div>

              {/* Discount */}
              <div className="bg-white/[0.04] border border-white/10 rounded-xl p-3.5 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] uppercase tracking-wider text-white/50">{tr('Discount', 'تخفیف')}</span>
                  <span className="text-sm font-semibold text-gold">{discountPct}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={30}
                  value={discountPct}
                  onChange={(e) => setDiscountPct(parseInt(e.target.value, 10))}
                  className="w-full accent-[#C6A15B]"
                />
                {needsApproval && (
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs p-2.5 rounded-lg bg-amber-500/10 border border-amber-400/30 text-amber-200">
                    <span className="flex items-center gap-1.5">
                      <ShieldAlert className="w-4 h-4" aria-hidden="true" />
                      {currentApproval?.status === 'approved'
                        ? tr('Manager approved this discount', 'مدیر این تخفیف را تایید کرد')
                        : currentApproval?.status === 'pending'
                          ? tr('Waiting for manager approval…', 'در انتظار تایید مدیر…')
                          : tr(`Cashier limit is ${CASHIER_DISCOUNT_LIMIT}% — manager approval required`, `سقف تخفیف صندوقدار ${CASHIER_DISCOUNT_LIMIT}٪ است — تایید مدیر لازم است`)}
                    </span>
                    {!currentApproval && (
                      <button onClick={requestApproval} className="px-2.5 py-1 rounded-md bg-amber-400 text-deep-navy font-semibold">
                        {tr('Request approval', 'درخواست تایید')}
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Payments */}
              <div className="bg-white/[0.04] border border-white/10 rounded-xl p-3.5 space-y-3">
                <div className="text-[11px] uppercase tracking-wider text-white/50">
                  {tr('Payments (split tender)', 'پرداخت (ترکیبی)')}
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <select
                    value={payMethod}
                    onChange={(e) => setPayMethod(e.target.value)}
                    className="col-span-2 sm:col-span-1 bg-[#071A2E] border border-white/10 rounded-lg px-2 py-2 text-xs"
                  >
                    {PAYMENT_METHODS.map((m) => (
                      <option key={m.id} value={m.id}>{m[locale]}</option>
                    ))}
                  </select>
                  <input
                    type="number"
                    min={0}
                    value={payAmount}
                    onChange={(e) => setPayAmount(e.target.value)}
                    placeholder={remaining > 0 ? remaining.toFixed(2) : '0'}
                    className="bg-[#071A2E] border border-white/10 rounded-lg px-2 py-2 text-xs"
                  />
                  <input
                    type="date"
                    value={payDate}
                    onChange={(e) => setPayDate(e.target.value)}
                    className="bg-[#071A2E] border border-white/10 rounded-lg px-2 py-2 text-xs [color-scheme:dark]"
                  />
                  <input
                    value={payRef}
                    onChange={(e) => setPayRef(e.target.value)}
                    placeholder={tr('Ref / Auth #', 'شماره مرجع')}
                    className="bg-[#071A2E] border border-white/10 rounded-lg px-2 py-2 text-xs"
                  />
                </div>
                <button
                  onClick={addPayment}
                  disabled={cart.length === 0 || remaining <= 0}
                  className="w-full py-2 rounded-lg border border-white/15 text-xs font-semibold hover:border-gold/50 disabled:opacity-40"
                >
                  + {tr('Add payment', 'افزودن پرداخت')}
                </button>
                {payments.map((p) => (
                  <div key={p.id} className="flex flex-wrap items-center gap-2 text-xs bg-[#071A2E] rounded-lg p-2">
                    <span className="font-semibold w-28">{methodLabel(p.method)}</span>
                    <input
                      type="date"
                      value={p.date}
                      onChange={(e) => updatePayment(p.id, { date: e.target.value })}
                      className="bg-transparent border border-white/10 rounded px-1.5 py-0.5 [color-scheme:dark]"
                    />
                    <input
                      value={p.ref}
                      onChange={(e) => updatePayment(p.id, { ref: e.target.value })}
                      placeholder={tr('Ref', 'مرجع')}
                      className="w-24 bg-transparent border border-white/10 rounded px-1.5 py-0.5"
                    />
                    <span className="ms-auto font-semibold">{money(p.amount)}</span>
                    <button onClick={() => setPayments((prev) => prev.filter((x) => x.id !== p.id))} className="text-white/45 hover:text-red-300" aria-label="remove">
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              {/* Totals */}
              <div className="bg-[#071A2E] border border-gold/25 rounded-xl p-4 space-y-1.5 text-sm">
                <Row label={tr('Subtotal', 'جمع جزء')} value={money(subtotal)} />
                <Row label={tr('Discount', 'تخفیف')} value={`- ${money(discount)}`} />
                <Row label={tr('VAT 5% (included)', 'مالیات ۵٪ (داخل قیمت)')} value={money(vat)} muted />
                <div className="border-t border-white/10 my-2" />
                <Row label={tr('Total', 'مبلغ نهایی')} value={money(total)} strong />
                <Row label={tr('Paid', 'پرداخت‌شده')} value={money(paid)} muted />
                <Row
                  label={remaining < 0 ? tr('Change due', 'باقی‌مانده به مشتری') : tr('Balance', 'مانده')}
                  value={money(Math.abs(remaining))}
                  strong={remaining > 0}
                />
                <button
                  onClick={completeSale}
                  disabled={!canComplete}
                  className="w-full mt-3 py-3 rounded-xl bg-gold text-deep-navy font-semibold text-sm hover:bg-white transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  {tr('Complete sale & issue invoice', 'ثبت فروش و صدور فاکتور')}
                </button>
              </div>
            </section>
          </div>
        )}

        {tab === 'approvals' && (
          <div className="max-w-3xl space-y-3">
            {role !== 'manager' && (
              <div className="text-xs p-3 rounded-lg bg-white/5 border border-white/10 text-white/70">
                {tr('Switch to the Manager role (top right) to approve or reject requests.', 'برای تایید یا رد درخواست‌ها، نقش را به «مدیر» تغییر دهید (بالای صفحه).')}
              </div>
            )}
            {approvals.length === 0 && (
              <div className="p-8 text-center text-sm text-white/45 border border-dashed border-white/15 rounded-xl">
                {tr('No approval requests yet. As a cashier, set a discount above 10% and request approval.', 'هنوز درخواستی ثبت نشده. به عنوان صندوقدار تخفیف بالای ۱۰٪ بدهید و درخواست تایید کنید.')}
              </div>
            )}
            {approvals.map((a) => (
              <div key={a.id} className="flex flex-wrap items-center gap-3 p-4 rounded-xl bg-white/[0.04] border border-white/10">
                <ShieldAlert className="w-5 h-5 text-amber-300" aria-hidden="true" />
                <div className="flex-1">
                  <div className="text-sm font-medium">
                    {tr(`Discount ${a.pct}% (${money(a.amount)})`, `تخفیف ${a.pct}٪ (${money(a.amount)})`)}
                  </div>
                  <div className="text-[11px] text-white/50">{tr('Requested by cashier at', 'درخواست صندوقدار در')} {a.requestedAt}</div>
                </div>
                {a.status === 'pending' ? (
                  <div className="flex gap-2">
                    <button
                      disabled={role !== 'manager'}
                      onClick={() => decide(a.id, 'approved')}
                      className="px-3 py-1.5 rounded-lg bg-emerald-500 text-white text-xs font-semibold disabled:opacity-40"
                    >
                      {tr('Approve', 'تایید')}
                    </button>
                    <button
                      disabled={role !== 'manager'}
                      onClick={() => decide(a.id, 'rejected')}
                      className="px-3 py-1.5 rounded-lg bg-red-500/80 text-white text-xs font-semibold disabled:opacity-40"
                    >
                      {tr('Reject', 'رد')}
                    </button>
                  </div>
                ) : (
                  <span className={`text-xs px-2.5 py-1 rounded-full ${a.status === 'approved' ? 'bg-emerald-500/15 text-emerald-300' : 'bg-red-500/15 text-red-300'}`}>
                    {a.status === 'approved' ? tr('Approved', 'تایید شد') : tr('Rejected', 'رد شد')}
                  </span>
                )}
              </div>
            ))}
          </div>
        )}

        {tab === 'inventory' && (
          <div className="overflow-x-auto rounded-xl border border-white/10">
            <table className="w-full text-sm">
              <thead className="bg-white/5 text-[11px] uppercase tracking-wider text-white/55">
                <tr>
                  <th className="text-start p-3">SKU</th>
                  <th className="text-start p-3">{tr('Item', 'کالا')}</th>
                  <th className="text-start p-3">{tr('Category', 'دسته')}</th>
                  <th className="text-end p-3">{tr('Price', 'قیمت')}</th>
                  {role === 'manager' && <th className="text-end p-3">{tr('Cost', 'بهای تمام‌شده')}</th>}
                  <th className="text-center p-3">{tr('Stock', 'موجودی')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {products.map((p) => (
                  <tr key={p.sku} className="hover:bg-white/[0.03]">
                    <td className="p-3 font-mono text-xs text-white/60">{p.sku}</td>
                    <td className="p-3">{p.name[locale]}</td>
                    <td className="p-3 text-white/60">{p.category[locale]}</td>
                    <td className="p-3 text-end">{money(p.price)}</td>
                    {role === 'manager' && <td className="p-3 text-end text-white/60">{money(p.cost)}</td>}
                    <td className="p-3">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => setProducts((prev) => prev.map((x) => (x.sku === p.sku ? { ...x, stock: Math.max(0, x.stock - 1) } : x)))}
                          className="w-6 h-6 rounded bg-white/10 hover:bg-white/20 flex items-center justify-center"
                          aria-label="-"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className={`w-6 text-center font-semibold ${p.stock === 0 ? 'text-red-300' : p.stock <= 2 ? 'text-amber-300' : ''}`}>
                          {p.stock}
                        </span>
                        <button
                          onClick={() => setProducts((prev) => prev.map((x) => (x.sku === p.sku ? { ...x, stock: x.stock + 1 } : x)))}
                          className="w-6 h-6 rounded bg-white/10 hover:bg-white/20 flex items-center justify-center"
                          aria-label="+"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'dashboard' && (
          <div className="space-y-5">
            {role !== 'manager' ? (
              <div className="text-xs p-3 rounded-lg bg-white/5 border border-white/10 text-white/70">
                {tr('Margin and cost data are visible to managers only. Switch to the Manager role.', 'داده‌های سود و بهای تمام‌شده فقط برای مدیر قابل مشاهده است. نقش را به «مدیر» تغییر دهید.')}
              </div>
            ) : (
              <>
                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <Stat label={tr('Sales today', 'فروش امروز')} value={String(sales.length)} />
                  <Stat label={tr('Revenue (VAT incl.)', 'درآمد (با مالیات)')} value={money(round2(stats.revenue))} />
                  <Stat label={tr('VAT collected', 'مالیات وصول‌شده')} value={money(round2(stats.vatTotal))} />
                  <Stat
                    label={tr('Gross margin', 'حاشیه سود ناخالص')}
                    value={`${money(round2(stats.margin))} · ${stats.marginPct.toFixed(1)}%`}
                  />
                </div>
                <div className="grid lg:grid-cols-2 gap-5">
                  <div className="bg-white/[0.04] border border-white/10 rounded-xl p-4">
                    <div className="text-[11px] uppercase tracking-wider text-white/50 mb-3">{tr('Revenue by payment method', 'درآمد به تفکیک روش پرداخت')}</div>
                    {Object.keys(stats.byMethod).length === 0 && (
                      <div className="text-sm text-white/45">{tr('Complete a sale to see data.', 'یک فروش ثبت کنید تا داده نمایش داده شود.')}</div>
                    )}
                    <div className="space-y-2.5">
                      {Object.entries(stats.byMethod)
                        .sort((a, b) => b[1] - a[1])
                        .map(([m, amt]) => {
                          const max = Math.max(...Object.values(stats.byMethod))
                          return (
                            <div key={m}>
                              <div className="flex justify-between text-xs mb-1">
                                <span>{methodLabel(m)}</span>
                                <span className="text-white/60">{money(round2(amt))}</span>
                              </div>
                              <div className="h-2 rounded-full bg-white/10">
                                <div className="h-2 rounded-full bg-gold" style={{ width: `${(amt / max) * 100}%` }} />
                              </div>
                            </div>
                          )
                        })}
                    </div>
                  </div>
                  <div className="bg-white/[0.04] border border-white/10 rounded-xl p-4">
                    <div className="text-[11px] uppercase tracking-wider text-white/50 mb-3">{tr('Recent invoices', 'فاکتورهای اخیر')}</div>
                    {sales.length === 0 && <div className="text-sm text-white/45">—</div>}
                    <div className="divide-y divide-white/10">
                      {sales.map((s) => (
                        <div key={s.id} className="py-2 flex items-center gap-3 text-sm">
                          <span className="font-mono text-xs text-white/55">{s.invoiceNo}</span>
                          <span className="flex-1 truncate">{s.customer}</span>
                          <span>{money(s.total)}</span>
                          <button onClick={() => printInvoice(s)} className="text-white/55 hover:text-gold" aria-label="print">
                            <Printer className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        )}
      </div>

      {/* Invoice modal */}
      {invoice && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#FAF8F4] text-[#071A2E] rounded-2xl w-full max-w-md p-6 shadow-2xl">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-6 h-6 text-emerald-600" aria-hidden="true" />
                <div>
                  <div className="font-display text-xl">{tr('Sale completed', 'فروش ثبت شد')}</div>
                  <div className="text-xs text-[#666]">{invoice.invoiceNo} · {invoice.customer}</div>
                </div>
              </div>
              <button onClick={() => setInvoice(null)} aria-label="close">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-1 text-sm border-y border-[#e5dfd2] py-3">
              {invoice.lines.map((l) => (
                <div key={l.id} className="flex justify-between gap-3">
                  <span className="truncate">{l.qty} × {l.desc}</span>
                  <span>{money(l.price * l.qty)}</span>
                </div>
              ))}
            </div>
            <div className="text-sm mt-3 space-y-1">
              <div className="flex justify-between"><span>{tr('Total', 'مبلغ نهایی')}</span><b>{money(invoice.total)}</b></div>
              <div className="flex justify-between text-[#666]"><span>{tr('VAT included', 'مالیات داخل قیمت')}</span><span>{money(invoice.vat)}</span></div>
              <div className="text-xs text-[#666]">{tr('Stock was deducted automatically.', 'موجودی انبار به‌صورت خودکار کسر شد.')}</div>
            </div>
            <div className="flex gap-2 mt-5">
              <button onClick={() => printInvoice(invoice)} className="flex-1 py-2.5 rounded-xl bg-[#071A2E] text-gold text-sm font-semibold flex items-center justify-center gap-2">
                <Printer className="w-4 h-4" aria-hidden="true" /> {tr('Print invoice', 'چاپ فاکتور')}
              </button>
              <button onClick={() => setInvoice(null)} className="flex-1 py-2.5 rounded-xl border border-[#d8d0c0] text-sm">
                {tr('New sale', 'فروش جدید')}
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-xl bg-[#102A43] border border-gold/40 text-sm shadow-xl">
          {toast}
        </div>
      )}
    </div>
  )
}

function Row({ label, value, strong, muted }: { label: string; value: string; strong?: boolean; muted?: boolean }) {
  return (
    <div className={`flex justify-between ${strong ? 'text-base font-semibold text-gold' : ''} ${muted ? 'text-white/55' : ''}`}>
      <span>{label}</span>
      <span>{value}</span>
    </div>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-white/[0.04] border border-white/10 rounded-xl p-4">
      <div className="text-[11px] uppercase tracking-wider text-white/50">{label}</div>
      <div className="text-lg font-semibold mt-1">{value}</div>
    </div>
  )
}

function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] as string)
}
