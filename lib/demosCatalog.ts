export type DemoCategory = 'ops' | 'ai' | 'commerce' | 'edtech'

export interface DemoItem {
  slug:
    | 'ticketing'
    | 'whatsapp-hub'
    | 'luxury-app'
    | 'diamond-calculator'
    | 'pos'
    | 'edtech-world'
    | 'correspondence'
  category: DemoCategory
  iconName:
    | 'TicketCheck'
    | 'MessageSquareCode'
    | 'Smartphone'
    | 'Gem'
    | 'Store'
    | 'GraduationCap'
    | 'FileSignature'
  accent: string
  title: { en: string; fa: string }
  subtitle: { en: string; fa: string }
  summary: { en: string; fa: string }
  highlights: { en: string[]; fa: string[] }
  stack: string[]
}

export const DEMOS_CATALOG: DemoItem[] = [
  {
    slug: 'pos',
    category: 'commerce',
    iconName: 'Store',
    accent: 'from-amber-500/20 to-yellow-600/5',
    title: {
      en: 'Luxury Retail POS & Inventory',
      fa: 'سیستم فروشگاهی (POS)، انبار و داشبورد مدیریت',
    },
    subtitle: {
      en: 'Multi-Channel Retail • 15 Payment Types • 5% VAT • Approvals',
      fa: 'فروش حضوری و آنلاین • ۱۵ روش پرداخت • مالیات ۵٪ • تاییدیه تخفیف',
    },
    summary: {
      en: 'Full point-of-sale counter with SKU & CUSTOM repair lines, multi-word customer search, editable payment dates/references, 10% cashier discount guard with manager approvals, printable invoices, 1-click inventory stock, and gross margin analytics.',
      fa: 'صندوق فروش پیشرفته با پشتیبانی از SKU و آیتم‌های سفارشی/تعمیرات (CUSTOM)، جستجوی چندکلمه‌ای مشتری، ویرایش تاریخ و شماره مرجع پرداخت، محدودیت تخفیف ۱۰٪ با تاییدیه مدیر، فاکتور چاپی، تغییر آنی موجودی انبار و داشبورد سود و حاشیه فروش.',
    },
    highlights: {
      en: [
        'SKU & CUSTOM editable price/description',
        '15 payment methods + split tender',
        '10% cashier limit & Manager Approvals',
        'Printable VAT invoice & Margin Dashboard',
      ],
      fa: [
        'پشتیبانی از SKU و آیتم CUSTOM با ویرایش قیمت/شرح',
        '۱۵ روش پرداخت متنوع + پرداخت ترکیبی',
        'سقف تخفیف ۱۰٪ صندوقدار و کارتابل تایید مدیر',
        'پیش‌نمایش چاپ فاکتور و داشبورد حاشیه سود',
      ],
    },
    stack: ['Next.js', 'PostgreSQL / Drizzle', 'VAT 5/105 Engine', 'Omnichannel Sync'],
  },
  {
    slug: 'ticketing',
    category: 'ops',
    iconName: 'TicketCheck',
    accent: 'from-emerald-500/20 to-teal-600/5',
    title: {
      en: 'Internal Ticketing & Secure Desk',
      fa: 'میز کار تیکتینگ و پیام‌رسان امن سازمانی',
    },
    subtitle: {
      en: 'Zero-Phone Ops • Direct Routing • SLA & AI Weekly Report',
      fa: 'عملیات بدون تماس تلفنی • ارجاع مستقیم • SLA و گزارش هوشمند مدیر',
    },
    summary: {
      en: 'Combines an SLA-tracked ticketing portal and a WhatsApp-style internal desk. Staff send tickets directly to target departments or peers without manager bottlenecks, claim & close tasks, attach voice notes, and managers get AI executive reports.',
      fa: 'ترکیب پرتال تیکتینگ با SLA و محیط چت امن داخلی. همکاران تیکت را مستقیم به بخش یا فرد مقصد می‌فرستند (بدون گلوگاه تایید مدیر)، با دکمه «من اینو باز کردم» کار را تحویل می‌گیرند، وویس/فایل می‌فرستند و مدیر گزارش تحلیلی AI می‌گیرد.',
    },
    highlights: {
      en: [
        'Direct-to-department routing (manager as observer)',
        'Claim ("I opened this") & Close lifecycle timestamps',
        'Voice notes, reply, forward & 7-day auto-purge policy',
        'AI Executive Weekly Summary & SLA breach alerts',
      ],
      fa: [
        'ارسال مستقیم به بخش/همکار مقصد (مدیر در نقش ناظر)',
        'ثبت دقیق زمان تحویل («من اینو باز کردم») تا بستن تیکت',
        'پیام صوتی، ریپلای، فوروارد و پاکسازی خودکار ۷ روزه',
        'گزارش هوشمند AI مدیریت و هشدار تاخیر SLA',
      ],
    },
    stack: ['Node.js', 'SQLite', 'Realtime Sync', 'AI Summarizer'],
  },
  {
    slug: 'whatsapp-hub',
    category: 'ai',
    iconName: 'MessageSquareCode',
    accent: 'from-green-500/20 to-emerald-600/5',
    title: {
      en: 'WhatsApp Multi-Agent Hub & Bot',
      fa: 'پنل مشترک واتساپ شعب و ربات منوساز هوشمند',
    },
    subtitle: {
      en: 'Unified Business Number • Bilingual Menu Bot • Branch RBAC',
      fa: 'یک شماره بیزینس برای همه شعب • منوی دوزبانه • دسترسی تفکیک‌شده',
    },
    summary: {
      en: 'Allows all retail galleries and the online team to answer customers from one shared web console on a single business WhatsApp number, with an automated bilingual routing bot, permanent customer-to-branch binding, and private staff notes.',
      fa: 'تمام شعب و تیم فروش آنلاین از طریق یک پنل وب مشترک به یک شماره واتساپ بیزینس پاسخ می‌دهند. ربات دوزبانه مشتری را به شعبه یا تیم آنلاین هدایت می‌کند، مشتری دائمی ثبت می‌شود و تیم یادداشت‌های محرمانه داخلی می‌گذارد.',
    },
    highlights: {
      en: [
        'Automated bilingual menu bot (Track Order vs Price Inquiry)',
        '7-branch automatic routing & permanent customer tagging',
        'Internal private notes vs external WhatsApp replies',
        'Role-scoped inbox (Branch / Online Team / Admin)',
      ],
      fa: [
        'ربات منوی دوزبانه (پیگیری سفارش در برابر استعلام قیمت)',
        'تخصیص خودکار به ۷ شعبه و ثبت دائمی مشتری',
        'تفکیک پیام عمومی مشتری از یادداشت محرمانه داخلی',
        'فیلتر دسترسی بر اساس نقش (شعبه، تیم آنلاین، مدیر)',
      ],
    },
    stack: ['Evolution / Meta Bridge', 'Menu Bot Engine', 'Branch RBAC', 'PWA Console'],
  },
  {
    slug: 'correspondence',
    category: 'ops',
    iconName: 'FileSignature',
    accent: 'from-cyan-500/20 to-blue-600/5',
    title: {
      en: 'Executive Correspondence & Governance',
      fa: 'سامانه مکاتبات اداری، کارتابل و حاکمیت سازمانی',
    },
    subtitle: {
      en: 'Kartabl • Digital Signature & Stamp • AI Draft & OCR Scan',
      fa: 'کارتابل مدیران • امضای دیجیتال و مهر • پیش‌نویس AI و اسکن OCR',
    },
    summary: {
      en: 'Enterprise secretariat and correspondence suite featuring official letterhead paper rendering, canvas handwritten signature & stamp overlay, org-chart department routing, AI letter drafting, OCR document scanning, overdue alerts, and project boards.',
      fa: 'سامانه جامع دبیرخانه و مکاتبات رسمی شامل سربرگ استاندارد با مهر و بوم امضای دستی، ارجاع بر اساس چارت سازمانی، تولید پیش‌نویس هوشمند با AI، اسکن و استخراج متن OCR، هشدار نامه‌های بی‌جواب و داشبورد پروژه‌ها.',
    },
    highlights: {
      en: [
        'Official letterhead viewer with watermark & seal',
        'Interactive canvas handwritten signature pad',
        'AI Smart Draft & OCR document extraction simulator',
        'Org-chart routing, SLA overdue alarms & project ledger',
      ],
      fa: [
        'نمایش نامه روی سربرگ رسمی همراه با واترمارک و مهر',
        'پد امضای دستی دیجیتال روی صفحه نمایش یا موبایل',
        'پیش‌نویس هوشمند با AI و شبیه‌ساز اسکن OCR اسناد',
        'ارجاع در چارت سازمانی، هشدار تاخیر و تابلوی پروژه‌ها',
      ],
    },
    stack: ['Executive Kartabl', 'Canvas Signature', 'AI Drafting', 'OCR Pipeline'],
  },
  {
    slug: 'luxury-app',
    category: 'commerce',
    iconName: 'Smartphone',
    accent: 'from-purple-500/20 to-indigo-600/5',
    title: {
      en: 'Luxury VIP & Retail Mobile App',
      fa: 'اپلیکیشن موبایل مشتریان لوکس و باشگاه VIP',
    },
    subtitle: {
      en: 'iOS & Android • Dual Region • Rotating QR Card • Offer Admin',
      fa: 'نسخه موبایل • دو منطقه مجزا • کارت VIP با QR زنده • پنل ادمین',
    },
    summary: {
      en: 'Interactive mobile app simulator with dual-region loyalty isolation, live rotating QR VIP membership card, curated editorial collections, wishlist, concierge chat trigger, and a live Admin Offer Manager that updates the app in real time.',
      fa: 'شبیه‌ساز کامل اپلیکیشن موبایل شامل تفکیک وفاداری بر اساس منطقه جغرافیایی، کارت عضویت VIP با کد QR پویا، کاتالوگ لوکس، لیست علاقه‌مندی‌ها، اتصال به مشاور اختصاصی و پنل مدیریت پیشنهادهای ویژه به صورت لحظه‌ای.',
    },
    highlights: {
      en: [
        'Live rotating 60s QR membership & tier card',
        'Dual-region loyalty switcher (Regional Isolation)',
        'Product showcase, detail sheet & saved wishlist',
        'Built-in Admin Panel to toggle live VIP popups',
      ],
      fa: [
        'کارت عضویت دیجیتال با کد QR امن ۶۰ ثانیه‌ای',
        'تغییر منطقه و جداسازی کامل سیستم وفاداری مشتریان',
        'ویترین کلکسیون‌ها، جزئیات محصول و لیست علاقه‌مندی',
        'پنل ادمین داخلی برای فعال/غیرفعال‌سازی آنی آفرهای VIP',
      ],
    },
    stack: ['React Native / Expo', 'TypeScript', 'Dynamic QR Auth', 'Admin CMS'],
  },
  {
    slug: 'diamond-calculator',
    category: 'commerce',
    iconName: 'Gem',
    accent: 'from-sky-400/20 to-indigo-500/5',
    title: {
      en: 'Bespoke Diamond Price Configurator',
      fa: 'محاسبه‌گر هوشمند و پیکربند قیمت الماس',
    },
    subtitle: {
      en: '10 Cuts • 4Cs Sliders • Multi-Currency • Quote Request',
      fa: '۱۰ برش الماس • اسلایدرهای 4Cs • چندارزی • ثبت سفارش اختصاصی',
    },
    summary: {
      en: 'Luxury e-commerce diamond valuation widget with 10 geometric cuts, precision Carat/Color/Clarity sliders, optical grade selectors (Cut, Polish, Symmetry, Fluorescence), live USD/AED/CAD conversion, and custom concierge quote requests.',
      fa: 'ابزار پیشرفته ارزش‌گذاری الماس برای فروشگاه آنلاین شامل ۱۰ نوع برش، اسلایدر دقیق قیراط، رنگ و پاکی، انتخابگرهای Cut/Polish/Symmetry/Fluorescence، تبدیل لحظه‌ای ارز (دلار، درهم، دلار کانادا) و فرم درخواست قیمت.',
    },
    highlights: {
      en: [
        '10 interactive diamond cut previews',
        'Carat (0.30–5.00), Color (D–Z), Clarity (FL–I3)',
        'Live server-style pricing matrix (synthetic demo)',
        'Multi-currency toggle (USD / AED / CAD) + Quote modal',
      ],
      fa: [
        'پیش‌نمایش ۱۰ برش استاندارد الماس',
        'تنظیم دقیق قیراط (۰.۳۰ تا ۵.۰۰)، رنگ و پاکی',
        'موتور محاسبه سرورمحور با ماتریس قیمت دمو',
        'تبدیل هم‌زمان دلار، درهم و دلار کانادا + ثبت استعلام',
      ],
    },
    stack: ['Pricing Engine API', 'Interactive 4Cs UI', 'Multi-Currency', 'Quote Workflow'],
  },
  {
    slug: 'edtech-world',
    category: 'edtech',
    iconName: 'GraduationCap',
    accent: 'from-violet-500/20 to-fuchsia-600/5',
    title: {
      en: 'AI Academy, World Hub & Smart Dictionary',
      fa: 'پلتفرم جامع آموزش زبان، دیکشنری هوشمند و مشاوره',
    },
    subtitle: {
      en: '9-Level Journey • Interactive Games • AI Tutor • CEFR Dict',
      fa: 'مسیر ۹ سطحی • بازی‌های آموزشی • معلم AI • دیکشنری رنگی CEFR',
    },
    summary: {
      en: 'A complete EdTech ecosystem featuring a unified World Hub launcher, 9-level mountain curriculum (A0–Elite), playable word games with XP & coins, conversational AI Tutor, Teacher Voice Studio, color-coded CEFR dictionary, and Abroad Consultation portal.',
      fa: 'اکوسیستم کامل آموزش هوشمند شامل هاب مرکزی دوره‌ها، مسیر کوهنوردی ۹ سطحی، بازی‌های تعاملی کلمات با امتیاز و سکه، معلم مکالمه AI، استودیوی صدای مدرس، دیکشنری سطح‌بندی‌شده با کدگذاری رنگی گرامر و بخش مشاوره تحصیلی و مهاجرتی.',
    },
    highlights: {
      en: [
        'World Hub + Study & Immigration Abroad explorer',
        'Playable Word Match & Sentence Builder games',
        'Level-aware AI Conversation Tutor & Teacher Studio',
        'Color-coded CEFR Dictionary with voice pronunciation',
      ],
      fa: [
        'هاب یکپارچه دوره‌ها + بخش مشاوره کشورها و مهاجرت',
        'بازی‌های تعاملی تطبیق لغت و جمله‌سازی با امتیاز',
        'معلم مکالمه هوشمند AI و پنل مدیریت صدای مدرس',
        'دیکشنری رنگی A1 تا C2 با تلفظ صوتی و ترفند حافظه',
      ],
    },
    stack: ['Next.js App Router', 'AI Speech & Tutor', 'Gamified Engine', 'CEFR Lexicon'],
  },
]
