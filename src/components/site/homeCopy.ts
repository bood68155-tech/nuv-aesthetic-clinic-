import type { ReactNode } from "react";
import type { Locale } from "@/data/i18n";

export type Line = ReactNode | { content: ReactNode; className?: string };

export interface HomeCopy {
  dir: "ltr" | "rtl";
  nav: { label: string; href: string }[];
  homeLabel: string;
  primaryNav: string;
  mobileNav: string;
  openMenu: string;
  closeMenu: string;
  clinicDemo: string;
  bookAppointment: string;
  launchDemo: string;
  switchLabel: string;
  switchHref: string;
  switchAria: string;
  skip: string;
  brandSub: string;
  hero: {
    l1: string;
    l2a: string;
    l2b: string;
    l3: string;
    l4: string;
    scroll: string;
    blurb: [string, string];
    book: string;
  };
  intro: { text: string; highlight: string[] };
  stats: [string, string][];
  focus: {
    aria: string;
    alt: string;
    lines: [string, string, string];
    body: string;
  };
  approachLines: Line[];
  distinctions: { title: string; body: string }[];
  treatmentsTitle: string;
  prev: string;
  next: string;
  hide: string;
  learn: string;
  included: string;
  beforeVisit: string;
  atGlance: string;
  session: string;
  single: string;
  pkg: string;
  idealFor: string;
  bookThis: string;
  freeConsult: string;
  priceNote: string;
  statementLines: Line[];
  statementBody: string;
  serumAlt: string;
  resultsLines: Line[];
  resultsIntro: string;
  casesAria: string;
  caseLabel: string;
  imagesNote: string;
  illustrative: string;
  caseFields: [string, string, string, string];
  careTeam: string;
  imagesNoteShort: string;
  compare: { before: string; after: string; drag: string; beforeAlt: string; afterAlt: string; aria: string };
  studioLines: Line[];
  studioBody: string;
  studioCta: string;
  interactive: string;
  faqTitle: string;
  faqIntro: string;
  readyEyebrow: string;
  closingLines: Line[];
  footerCopyright: (year: number) => string;
  footerPages: string;
  footerHours: string;
  footerContact: string;
  patientPortal: string;
  footerLeft: string;
  footerRight: string;
  showcase: { drag: string; female: string; male: string; group: string; loading: string; still: string };
}

const EN: HomeCopy = {
  dir: "ltr",
  nav: [
    { label: "Treatments", href: "#treatments" },
    { label: "Approach", href: "#approach" },
    { label: "Results", href: "#results" },
    { label: "3D Studio", href: "#studio" },
    { label: "FAQ", href: "#faq" },
  ],
  homeLabel: "NUV Aesthetics — home",
  primaryNav: "Primary navigation",
  mobileNav: "Mobile navigation",
  openMenu: "Open menu",
  closeMenu: "Close menu",
  clinicDemo: "Clinic demo",
  bookAppointment: "Book appointment",
  launchDemo: "Launch clinic demo",
  switchLabel: "عربي",
  switchHref: "/ar",
  switchAria: "اقرأ الموقع بالعربية",
  skip: "Skip to content",
  brandSub: "Aesthetics",
  hero: {
    l1: "Clinic for",
    l2a: "Aesthetics",
    l2b: "and",
    l3: "Dermatology",
    l4: "by NUV® Studio · Gaza",
    scroll: "Scroll to discover",
    blurb: ["Doctor-led laser, skin and", "injectable treatments"],
    book: "Book a consultation",
  },
  intro: {
    text: "Welcome to NUV Aesthetics — a doctor-led clinic concept for laser, dermatology and aesthetic medicine by NUV® Studio. We combine medical precision with a quieter kind of beauty: every treatment begins with your skin, follows a personal plan and aims for results that look like you on your best day.",
    highlight: ["laser", "dermatology", "aesthetic", "medicine", "personal", "plan"],
  },
  stats: [
    ["4.9 / 5", "average patient rating (demo)"],
    ["14 years", "of dermatology experience (demo)"],
    ["3 doctors", "on site every day (demo)"],
  ],
  focus: {
    aria: "Your skin, precisely in focus",
    alt: "Close-up of a woman's face in a ray of warm, golden light",
    lines: ["Your skin", "is precisely", "in focus"],
    body: "Medical dermatology, laser and aesthetic treatments under one roof — planned around your face, your skin tone and your life.",
  },
  approachLines: [
    { content: "What sets", className: "ps-[18%]" },
    { content: "our|treatments" },
    { content: "apart", className: "text-end" },
  ],
  distinctions: [
    {
      title: "Doctor-led diagnosis",
      body: "Every plan starts with a medical doctor, a digital skin analysis and an honest conversation about what is realistic — and what can wait.",
    },
    {
      title: "Personal, unhurried care",
      body: "Longer appointments and fewer patients. The same clinician follows your plan from the first consultation to the final review.",
    },
    {
      title: "Technology, held lightly",
      body: "Medical lasers, pico technology and injectables are tools. We choose them for your skin and tone — never because they are trending.",
    },
  ],
  treatmentsTitle: "Our Treatments",
  prev: "Previous treatments",
  next: "Next treatments",
  hide: "Hide details",
  learn: "Learn more",
  included: "What’s included",
  beforeVisit: "Before your visit",
  atGlance: "At a glance",
  session: "Session",
  single: "Single",
  pkg: "Package",
  idealFor: "Ideal for",
  bookThis: "Book this treatment",
  freeConsult: "Complimentary consultation included",
  priceNote:
    "Prices in US dollars, for demonstration. Packages are valid for six months unless your doctor advises otherwise. Final recommendations are made after your consultation.",
  statementLines: [
    "Looking for",
    { content: "natural,", className: "ps-[20%]" },
    { content: "lasting", className: "text-end" },
    "results",
  ],
  statementBody:
    "Good aesthetics is mostly restraint. We take time to understand your skin — its history, its barrier, its pigment — before recommending a single device or syringe, then pace the plan so results look like you, never “treated”.",
  serumAlt: "Golden serum and gel textures on a warm beige surface",
  resultsLines: [
    "The result",
    { content: "is in the", className: "ps-[22%]" },
    { content: "restraint", className: "text-end" },
  ],
  resultsIntro:
    "Choose a case, then drag the handle across the image to see the difference a measured, doctor-led plan can make.",
  casesAria: "Before and after cases",
  caseLabel: "Case",
  imagesNote:
    "Before and after views are illustrative demo imagery styled from one portrait per patient. They are not clinical outcomes — every real result is individual and reviewed with your doctor.",
  illustrative: "Illustrative result",
  caseFields: ["Protocol", "Timeframe", "Focus", "Clinician"],
  careTeam: "NUV care team",
  imagesNoteShort: "Illustrative demo imagery — not a clinical outcome. Individual results vary.",
  compare: {
    before: "Before",
    after: "After",
    drag: "Drag to compare",
    beforeAlt: "Illustrative before image for",
    afterAlt: "Illustrative after image for",
    aria: "Before and after comparison:",
  },
  studioLines: [
    "Your plan,",
    { content: "mapped", className: "ps-[24%]" },
    { content: "in 3D", className: "text-end" },
  ],
  studioBody:
    "In consultation, your doctor marks each treatment zone on a rotating 3D portrait — forehead to jawline — so you see exactly what is planned. Turn the portrait yourself, and switch between the female and male model.",
  studioCta: "Plan your treatment with a doctor",
  interactive: "Interactive 3D",
  faqTitle: "Good to know",
  faqIntro:
    "A few things patients often ask before their first visit. If your question isn’t here, our care team is glad to help.",
  readyEyebrow: "Ready for the first step?",
  closingLines: ["Let us take", "care of your skin"],
  footerCopyright: (year) =>
    `Copyright ${year} © NUV Aesthetics — a NUV® Studio concept. All rights reserved.`,
  footerPages: "Pages",
  footerHours: "Opening hours",
  footerContact: "Contact",
  patientPortal: "Patient portal",
  footerLeft: "Demo experience · Not for medical use",
  footerRight: "NUV® Studio · Gaza, Palestine",
  showcase: {
    drag: "Drag to rotate",
    female: "Female",
    male: "Male",
    group: "3D portrait",
    loading: "Loading 3D portrait…",
    still: "3D portrait of the female model",
  },
};

const AR: HomeCopy = {
  dir: "rtl",
  nav: [
    { label: "العلاجات", href: "#treatments" },
    { label: "نهجنا", href: "#approach" },
    { label: "النتائج", href: "#results" },
    { label: "استوديو 3D", href: "#studio" },
    { label: "الأسئلة الشائعة", href: "#faq" },
  ],
  homeLabel: "نوف للتجميل — الرئيسية",
  primaryNav: "التنقل الرئيسي",
  mobileNav: "قائمة الجوال",
  openMenu: "فتح القائمة",
  closeMenu: "إغلاق القائمة",
  clinicDemo: "ديمو العيادة",
  bookAppointment: "احجز موعداً",
  launchDemo: "افتح ديمو العيادة",
  switchLabel: "EN",
  switchHref: "/",
  switchAria: "Read the site in English",
  skip: "انتقل إلى المحتوى",
  brandSub: "Aesthetics",
  hero: {
    l1: "عيادة",
    l2a: "التجميل",
    l2b: "وطب",
    l3: "الجلد",
    l4: "من استوديو نوف · غزة",
    scroll: "مرّر للاكتشاف",
    blurb: ["علاجات بالليزر والعناية بالبشرة", "والحقن التجميلية بإشراف أطباء"],
    book: "احجز استشارة",
  },
  intro: {
    text: "أهلاً بك في نوف للتجميل — مفهوم عيادة يقودها أطباء للّيزر وطب الجلد والطب التجميلي، من تصميم استوديو نوف. نجمع الدقة الطبية مع جمال أهدأ: كل علاج يبدأ ببشرتك، ويتبع خطة شخصية، ويهدف إلى نتائج تشبهك في أجمل أيامك.",
    highlight: ["للّيزر", "الجلد", "التجميلي", "شخصية", "خطة"],
  },
  stats: [
    ["4.9 / 5", "متوسط تقييم المرضى (تجريبي)"],
    ["14 عاماً", "من الخبرة في طب الجلد (تجريبي)"],
    ["3 أطباء", "متواجدون يومياً في العيادة (تجريبي)"],
  ],
  focus: {
    aria: "بشرتك محور اهتمامنا",
    alt: "لقطة قريبة لوجه امرأة في شعاع ضوء ذهبي دافئ",
    lines: ["بشرتك", "محور", "اهتمامنا"],
    body: "طب الجلد والليزر والعلاجات التجميلية تحت سقف واحد — بخطة تُبنى حول وجهك ولون بشرتك وحياتك.",
  },
  approachLines: [
    { content: "ما الذي", className: "ps-[18%]" },
    { content: "يميّز|علاجاتنا" },
    { content: "عن غيرها", className: "text-end" },
  ],
  distinctions: [
    {
      title: "تشخيص يقوده طبيب",
      body: "تبدأ كل خطة مع طبيب، وتحليل رقمي للبشرة، وحديث صريح عمّا هو واقعي — وما يمكن أن ينتظر.",
    },
    {
      title: "رعاية شخصية بلا استعجال",
      body: "مواعيد أطول ومرضى أقل. الطبيب نفسه يرافق خطتك من الاستشارة الأولى حتى المراجعة الأخيرة.",
    },
    {
      title: "تقنية في مكانها الصحيح",
      body: "الليزر الطبي وتقنية البيكو والحقن أدوات. نختارها حسب بشرتك ولونها — لا لأنها رائجة.",
    },
  ],
  treatmentsTitle: "علاجاتنا",
  prev: "العلاجات السابقة",
  next: "العلاجات التالية",
  hide: "إخفاء التفاصيل",
  learn: "اعرف المزيد",
  included: "ماذا يشمل",
  beforeVisit: "قبل زيارتك",
  atGlance: "نظرة سريعة",
  session: "الجلسة",
  single: "جلسة واحدة",
  pkg: "الباقة",
  idealFor: "مثالي لـ",
  bookThis: "احجز هذا العلاج",
  freeConsult: "تشمل استشارة مجانية",
  priceNote:
    "الأسعار بالدولار الأمريكي للعرض التجريبي. الباقات صالحة لستة أشهر ما لم ينصح طبيبك بغير ذلك. تُحدَّد التوصيات النهائية بعد الاستشارة.",
  statementLines: [
    "تبحث عن",
    { content: "نتائج", className: "ps-[20%]" },
    { content: "طبيعية", className: "text-end" },
    "تدوم؟",
  ],
  statementBody:
    "التجميل الجيد في معظمه اعتدال. نأخذ وقتنا لفهم بشرتك — تاريخها وحاجزها وتصبّغها — قبل أن نوصي بجهاز أو حقنة واحدة، ثم نضبط إيقاع الخطة لتبدو النتائج مثلك، لا «معالَجة».",
  serumAlt: "قوام سيروم وجل ذهبي على سطح بيج دافئ",
  resultsLines: [
    "سرّ النتيجة",
    { content: "في", className: "ps-[22%]" },
    { content: "الاعتدال", className: "text-end" },
  ],
  resultsIntro:
    "اختر حالة، ثم اسحب المقبض فوق الصورة لترى الفرق الذي تصنعه خطة مدروسة يقودها طبيب.",
  casesAria: "حالات قبل وبعد",
  caseLabel: "الحالة",
  imagesNote:
    "صور قبل وبعد توضيحية وتجريبية، مصمّمة من صورة واحدة لكل مريض. ليست نتائج سريرية — فكل نتيجة حقيقية فردية وتُراجَع مع طبيبك.",
  illustrative: "نتيجة توضيحية",
  caseFields: ["البروتوكول", "المدة", "التركيز", "الطبيب"],
  careTeam: "فريق نوف",
  imagesNoteShort: "صور توضيحية تجريبية — ليست نتيجة سريرية. النتائج تختلف من شخص لآخر.",
  compare: {
    before: "قبل",
    after: "بعد",
    drag: "اسحب للمقارنة",
    beforeAlt: "صورة توضيحية قبل العلاج:",
    afterAlt: "صورة توضيحية بعد العلاج:",
    aria: "مقارنة قبل وبعد:",
  },
  studioLines: [
    "خطتك،",
    { content: "على مجسّم", className: "ps-[18%]" },
    { content: "ثلاثي الأبعاد", className: "text-end" },
  ],
  studioBody:
    "في الاستشارة، يحدّد طبيبك كل منطقة علاج على مجسّم ثلاثي الأبعاد يدور — من الجبين حتى خط الفك — لترى بالضبط ما هو مخطّط. دوّر المجسّم بنفسك، وبدّل بين المجسّم النسائي والرجالي.",
  studioCta: "خطّط لعلاجك مع طبيب",
  interactive: "3D تفاعلي",
  faqTitle: "معلومات تهمّك",
  faqIntro:
    "أسئلة يطرحها المرضى غالباً قبل زيارتهم الأولى. إن لم تجد سؤالك هنا، يسعد فريقنا بمساعدتك.",
  readyEyebrow: "جاهز للخطوة الأولى؟",
  closingLines: ["دعنا نعتني", "ببشرتك"],
  footerCopyright: (year) =>
    `حقوق النشر ${year} © نوف للتجميل — مفهوم من استوديو نوف. جميع الحقوق محفوظة.`,
  footerPages: "الصفحات",
  footerHours: "ساعات العمل",
  footerContact: "تواصل معنا",
  patientPortal: "بوابة المريض",
  footerLeft: "تجربة عرض · ليست للاستخدام الطبي",
  footerRight: "استوديو نوف · غزة، فلسطين",
  showcase: {
    drag: "اسحب للتدوير",
    female: "أنثى",
    male: "ذكر",
    group: "مجسّم ثلاثي الأبعاد",
    loading: "جارٍ تحميل المجسّم…",
    still: "مجسّم ثلاثي الأبعاد للموديل النسائي",
  },
};

export const HOME_COPY: Record<Locale, HomeCopy> = { en: EN, ar: AR };
