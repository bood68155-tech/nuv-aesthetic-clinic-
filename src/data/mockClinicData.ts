export type DoctorId = "dr-elena" | "dr-marc" | "dr-amira";

export type TreatmentId =
  | "laser-hair-removal"
  | "skin-rejuvenation-pico"
  | "dermal-fillers-botox"
  | "medical-facials";

export type PatientId =
  | "nuv-1042"
  | "nuv-1043"
  | "nuv-1044"
  | "nuv-1045"
  | "nuv-1046"
  | "nuv-1047";

export type StockCategory = "Vial / Injectable" | "Skincare" | "Clinic supply";

export interface ClinicInfo {
  name: string;
  legalName: string;
  addressLine1: string;
  addressLine2: string;
  phone: string;
  email: string;
  hours: { days: string; hours: string }[];
  nextAvailable: { day: string; time: string; doctorId: DoctorId };
}

export interface Doctor {
  id: DoctorId;
  name: string;
  role: string;
  credentials: string;
  focus: string[];
  bio: string;
  image: string;
  years: number;
  languages: string[];
  slots: string[];
}

export interface Treatment {
  id: TreatmentId;
  name: string;
  shortName: string;
  tagline: string;
  category: string;
  description: string;
  duration: string;
  durationMinutes: number;
  recommended: string;
  fromPrice: number;
  priceNote: string;
  packagePrice: number;
  packageSessions: number;
  packageLabel: string;
  includes: string[];
  preCare: string[];
  idealFor: string;
  doctorIds: DoctorId[];
}

export interface Patient {
  id: PatientId;
  name: string;
  age: number;
  email: string;
  phone: string;
  joined: string;
  skinType: string;
  concerns: string[];
  doctorId: DoctorId;
  status: "Active" | "Follow-up" | "New";
  nextVisit: {
    dayOffset: number;
    time: string;
    treatmentId: TreatmentId;
    doctorId: DoctorId;
  };
  careNote: string;
}

export interface SessionPackage {
  id: string;
  patientId: PatientId;
  treatmentId: TreatmentId;
  treatmentName: string;
  practitionerId: DoctorId;
  sessionsTotal: number;
  sessionsUsed: number;
  purchasedOn: string;
  expiresOn: string;
}

export type AppointmentStatus =
  | "Confirmed"
  | "Arrived"
  | "In treatment"
  | "Completed";

export interface Appointment {
  id: string;
  dayOffset: number;
  time: string;
  durationMinutes: number;
  patientId: PatientId;
  treatmentId: TreatmentId;
  doctorId: DoctorId;
  room: string;
  status: AppointmentStatus;
  note?: string;
}

export interface StockItem {
  id: string;
  name: string;
  brand: string;
  category: StockCategory;
  unit: string;
  quantity: number;
  reorderAt: number;
  lot: string;
  expiry: string;
  location: string;
}

export interface BeforeAfterCase {
  id: string;
  patientId: PatientId;
  title: string;
  treatmentId: TreatmentId;
  treatmentLabel: string;
  protocol: string;
  timeframe: string;
  focus: string;
  summary: string;
  quote: string;
  doctorId: DoctorId;
  beforeImage: string;
  afterImage: string;
  featured: boolean;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface CareChecklistItem {
  id: string;
  text: string;
}

export const CLINIC: ClinicInfo = {
  name: "NUV Aesthetics",
  legalName: "NUV Aesthetics — under NUV® Studio",
  addressLine1: "Bahnhofstrasse 42",
  addressLine2: "8001 Zürich, Switzerland",
  phone: "+41 44 552 08 10",
  email: "care@nuvaesthetics.ch",
  hours: [
    { days: "Monday — Friday", hours: "08:00 — 19:00" },
    { days: "Saturday", hours: "09:00 — 15:00" },
    { days: "Sunday", hours: "Closed" },
  ],
  nextAvailable: { day: "Thursday", time: "10:30", doctorId: "dr-elena" },
};

export const DOCTORS: Doctor[] = [
  {
    id: "dr-elena",
    name: "Dr. Elena Vogt",
    role: "Medical Director",
    credentials: "MD · FMH Dermatology",
    focus: ["Laser dermatology", "Pigmentation", "Skin cancer screening"],
    bio: "Elena founded NUV Aesthetics after fourteen years in hospital dermatology. She leads our laser programme with a measured, evidence-first approach and a particular interest in treating diverse skin tones safely.",
    image: "/images/doctors/elena-vogt.webp",
    years: 14,
    languages: ["German", "English", "French"],
    slots: ["08:30", "10:00", "11:30", "14:00", "15:30", "17:00"],
  },
  {
    id: "dr-marc",
    name: "Dr. Marc Keller",
    role: "Aesthetic Physician",
    credentials: "MD · Facial Anatomy",
    focus: ["Injectables", "Facial anatomy", "Liquid lift"],
    bio: "Marc is known for a restrained hand and an exacting eye for facial proportion. He plans every injectable treatment around natural movement, with a strong preference for doing less — and doing it well.",
    image: "/images/doctors/marc-keller.webp",
    years: 11,
    languages: ["German", "English", "Italian"],
    slots: ["09:00", "10:30", "12:00", "14:30", "16:00", "17:30"],
  },
  {
    id: "dr-amira",
    name: "Dr. Amira El-Sayed",
    role: "Dermatologist",
    credentials: "MD · Medical Dermatology",
    focus: ["Acne & scarring", "Melasma", "Skin of colour"],
    bio: "Amira combines medical dermatology with a gentle, barrier-first approach. She cares for patients with acne, melasma and pigmentary concerns, and is a strong advocate for skincare that is both effective and kind.",
    image: "/images/doctors/amira-el-sayed.webp",
    years: 9,
    languages: ["German", "English", "Arabic"],
    slots: ["08:45", "10:15", "11:45", "13:30", "15:00", "16:30"],
  },
];

export const TREATMENTS: Treatment[] = [
  {
    id: "laser-hair-removal",
    name: "Laser Hair Removal",
    shortName: "Laser Hair Removal",
    tagline: "Smooth skin, reduced regrowth — with medical-grade precision.",
    category: "Laser",
    description:
      "A tailored course of medical laser sessions that disables hair follicles at the root. Fluence and pulse settings are selected for your skin tone, hair type and treated area — never a one-setting-fits-all approach.",
    duration: "20–45 min",
    durationMinutes: 35,
    recommended: "6–8 sessions, spaced 4–6 weeks",
    fromPrice: 180,
    priceNote: "per small area",
    packagePrice: 1440,
    packageSessions: 6,
    packageLabel: "6-session course · small area",
    includes: [
      "Medical skin and hair assessment",
      "Patch test at first consultation",
      "Dedicated laser practitioner throughout",
      "Post-care recovery balm",
    ],
    preCare: [
      "Shave the area 12–24 hours before your visit. Avoid waxing, plucking or threading for 2 weeks.",
      "Pause retinoids, exfoliating acids and self-tanners for 48 hours.",
      "Avoid direct sun, saunas and hot yoga for 24 hours before and after treatment.",
    ],
    idealFor: "Unwanted facial and body hair, ingrown hairs, folliculitis",
    doctorIds: ["dr-elena", "dr-amira"],
  },
  {
    id: "skin-rejuvenation-pico",
    name: "Skin Rejuvenation & Pico Laser",
    shortName: "Skin Rejuvenation",
    tagline: "Clearer tone, refined texture. One wavelength at a time.",
    category: "Laser Dermatology",
    description:
      "Ultra-short pico pulses work with your skin's own repair response to soften pigmentation, calm redness and refine texture. It is a gentle, progressive treatment — most patients see a gradual lift in clarity and luminosity rather than a dramatic overnight change.",
    duration: "30–50 min",
    durationMinutes: 40,
    recommended: "3–4 sessions, spaced 3–4 weeks",
    fromPrice: 320,
    priceNote: "per session",
    packagePrice: 1740,
    packageSessions: 3,
    packageLabel: "3-session clarity plan",
    includes: [
      "Digital skin analysis and treatment mapping",
      "Pico laser session with Dr. El-Sayed or Dr. Vogt",
      "Cooling and barrier-repair protocol",
      "Between-visit skincare guidance",
    ],
    preCare: [
      "Arrive with clean skin — no make-up, perfume or deodorant on the treatment area.",
      "Avoid sun exposure, sunbeds and active tans for 2 weeks before your session.",
      "Stop retinoids and exfoliating acids 3 days beforehand.",
      "Tell us about recent cold sores or photosensitising medication.",
    ],
    idealFor: "Post-inflammatory marks, melasma, sun damage, enlarged pores, early acne scarring",
    doctorIds: ["dr-elena", "dr-amira"],
  },
  {
    id: "dermal-fillers-botox",
    name: "Dermal Fillers & Botox",
    shortName: "Fillers & Botox",
    tagline: "Subtle structure. Expression left entirely yours.",
    category: "Aesthetic Injectables",
    description:
      "Doctor-led injectables that soften expression lines and restore lost volume with a restrained, anatomy-first technique. We plan around your face at rest and in motion, and never treat more than your features need.",
    duration: "30–45 min",
    durationMinutes: 40,
    recommended: "1 visit, with a 2-week review",
    fromPrice: 380,
    priceNote: "per area",
    packagePrice: 1960,
    packageSessions: 3,
    packageLabel: "3-area signature plan",
    includes: [
      "Facial assessment in motion and at rest",
      "Premium HA filler or neuromodulator",
      "Two-week review appointment",
      "Written aftercare and emergency contact",
    ],
    preCare: [
      "Avoid aspirin, ibuprofen and fish oil for 48 hours where medically safe.",
      "Arrive without make-up; skip facials and dental work for 24 hours before.",
      "Tell us if you are pregnant, breastfeeding or have a history of cold sores.",
      "Avoid alcohol for 24 hours before and after your appointment.",
    ],
    idealFor: "Glabellar lines, crow's feet, tear troughs, lips, cheeks, jawline",
    doctorIds: ["dr-marc"],
  },
  {
    id: "medical-facials",
    name: "Medical Facials",
    shortName: "Medical Facials",
    tagline: "A deeper reset for tired, congested or stressed skin.",
    category: "Skin Health",
    description:
      "A prescription-strength facial designed by our dermatologists and adjusted at every visit. Gentle enzymatic resurfacing, extractions where needed and a barrier-first finish leave skin calmer, clearer and properly hydrated.",
    duration: "60 min",
    durationMinutes: 60,
    recommended: "Every 4–6 weeks; courses of 3–5",
    fromPrice: 220,
    priceNote: "per session",
    packagePrice: 960,
    packageSessions: 5,
    packageLabel: "5-session skin reset",
    includes: [
      "Dermatologist-designed protocol",
      "Double cleanse, enzymatic resurfacing and extractions",
      "LED calm or hydration infusion",
      "Personalised home-care plan",
    ],
    preCare: [
      "Skip strong exfoliants and facial waxing for 72 hours before your treatment.",
      "Bring a list of your current skincare and any medication you take.",
      "Arrive without make-up where possible.",
      "Avoid intense heat and exercise for 12 hours afterwards.",
    ],
    idealFor: "Congestion, dullness, dehydration, compromised skin barrier",
    doctorIds: ["dr-amira", "dr-elena"],
  },
];

export const PATIENTS: Patient[] = [
  {
    id: "nuv-1042",
    name: "Sofia Meier",
    age: 31,
    email: "sofia.meier@example.ch",
    phone: "+41 79 555 01 42",
    joined: "2024-03-18",
    skinType: "II",
    concerns: ["Post-acne marks", "Enlarged pores", "Unwanted facial hair"],
    doctorId: "dr-elena",
    status: "Active",
    nextVisit: {
      dayOffset: 0,
      time: "09:15",
      treatmentId: "laser-hair-removal",
      doctorId: "dr-elena",
    },
    careNote:
      "Prefers morning appointments. Sensitive to heat — use lower fluence on upper lip and extra cooling gel.",
  },
  {
    id: "nuv-1043",
    name: "Julien Moreau",
    age: 42,
    email: "julien.moreau@example.ch",
    phone: "+41 78 555 02 17",
    joined: "2023-11-06",
    skinType: "III",
    concerns: ["Forehead lines", "Mid-face volume loss", "Jawline softening"],
    doctorId: "dr-marc",
    status: "Active",
    nextVisit: {
      dayOffset: 0,
      time: "08:30",
      treatmentId: "dermal-fillers-botox",
      doctorId: "dr-marc",
    },
    careNote:
      "Two-week review due today. Conservative dosing agreed — 18 units glabella, 1 syringe mid-face.",
  },
  {
    id: "nuv-1044",
    name: "Amara Okafor",
    age: 29,
    email: "amara.okafor@example.ch",
    phone: "+41 76 555 03 68",
    joined: "2025-01-22",
    skinType: "V",
    concerns: ["Post-inflammatory pigmentation", "Uneven tone"],
    doctorId: "dr-amira",
    status: "Active",
    nextVisit: {
      dayOffset: 0,
      time: "10:00",
      treatmentId: "skin-rejuvenation-pico",
      doctorId: "dr-amira",
    },
    careNote:
      "Skin of colour — conservative 1064 nm settings, test patch complete. Emphasise daily SPF 50 and no hydroquinone.",
  },
  {
    id: "nuv-1045",
    name: "Clara Lindqvist",
    age: 28,
    email: "clara.lindqvist@example.ch",
    phone: "+41 79 555 04 91",
    joined: "2025-08-14",
    skinType: "I",
    concerns: ["Sun-induced freckles", "Dullness", "Enlarged pores"],
    doctorId: "dr-amira",
    status: "Follow-up",
    nextVisit: {
      dayOffset: 2,
      time: "11:45",
      treatmentId: "medical-facials",
      doctorId: "dr-amira",
    },
    careNote:
      "Prone to freckling. Pico course paused while travelling; restart with barrier facial before next laser.",
  },
  {
    id: "nuv-1046",
    name: "Noor Al-Hassan",
    age: 33,
    email: "noor.alhassan@example.ch",
    phone: "+41 78 555 05 23",
    joined: "2024-09-02",
    skinType: "IV",
    concerns: ["Melasma", "Dullness", "Uneven texture"],
    doctorId: "dr-amira",
    status: "Active",
    nextVisit: {
      dayOffset: 0,
      time: "13:00",
      treatmentId: "skin-rejuvenation-pico",
      doctorId: "dr-amira",
    },
    careNote:
      "Low-fluence pico protocol. Avoid heat and aggressive exfoliation; check melasma map at each visit.",
  },
  {
    id: "nuv-1047",
    name: "Luca Bianchi",
    age: 36,
    email: "luca.bianchi@example.ch",
    phone: "+41 76 555 06 54",
    joined: "2025-04-10",
    skinType: "III",
    concerns: ["Jawline definition", "Masseter bulk", "Beard contour"],
    doctorId: "dr-marc",
    status: "Active",
    nextVisit: {
      dayOffset: 1,
      time: "14:30",
      treatmentId: "dermal-fillers-botox",
      doctorId: "dr-marc",
    },
    careNote:
      "Masseter reduction with Dr. Keller; review symmetry and bite at tomorrow's visit. No filler at this appointment.",
  },
];

export const TODAY_SCHEDULE: Appointment[] = [
  {
    id: "apt-01",
    dayOffset: 0,
    time: "08:30",
    durationMinutes: 45,
    patientId: "nuv-1043",
    treatmentId: "dermal-fillers-botox",
    doctorId: "dr-marc",
    room: "Room 02",
    status: "Completed",
    note: "Two-week review — upper face",
  },
  {
    id: "apt-02",
    dayOffset: 0,
    time: "09:15",
    durationMinutes: 35,
    patientId: "nuv-1042",
    treatmentId: "laser-hair-removal",
    doctorId: "dr-elena",
    room: "Room 01",
    status: "Completed",
    note: "Full face and neck · session 5 of 6",
  },
  {
    id: "apt-03",
    dayOffset: 0,
    time: "10:00",
    durationMinutes: 45,
    patientId: "nuv-1044",
    treatmentId: "skin-rejuvenation-pico",
    doctorId: "dr-amira",
    room: "Room 03",
    status: "In treatment",
    note: "Pico · 1064 nm · low fluence",
  },
  {
    id: "apt-04",
    dayOffset: 0,
    time: "11:15",
    durationMinutes: 40,
    patientId: "nuv-1045",
    treatmentId: "medical-facials",
    doctorId: "dr-amira",
    room: "Room 02",
    status: "Arrived",
    note: "Barrier reset before restarting laser course",
  },
  {
    id: "apt-05",
    dayOffset: 0,
    time: "13:00",
    durationMinutes: 45,
    patientId: "nuv-1046",
    treatmentId: "skin-rejuvenation-pico",
    doctorId: "dr-amira",
    room: "Room 03",
    status: "Confirmed",
    note: "Session 2 of 4 · melasma protocol",
  },
  {
    id: "apt-06",
    dayOffset: 0,
    time: "14:30",
    durationMinutes: 40,
    patientId: "nuv-1047",
    treatmentId: "dermal-fillers-botox",
    doctorId: "dr-marc",
    room: "Room 02",
    status: "Confirmed",
    note: "Masseter review · symmetry check",
  },
  {
    id: "apt-07",
    dayOffset: 0,
    time: "16:00",
    durationMinutes: 60,
    patientId: "nuv-1042",
    treatmentId: "medical-facials",
    doctorId: "dr-amira",
    room: "Room 03",
    status: "Confirmed",
    note: "Hydraglow facial · session 3 of 5",
  },
];

export const SESSION_PACKAGES: SessionPackage[] = [
  {
    id: "pkg-2041",
    patientId: "nuv-1042",
    treatmentId: "laser-hair-removal",
    treatmentName: "Laser Hair Removal",
    practitionerId: "dr-elena",
    sessionsTotal: 6,
    sessionsUsed: 4,
    purchasedOn: "2026-09-12",
    expiresOn: "2027-03-12",
  },
  {
    id: "pkg-2042",
    patientId: "nuv-1043",
    treatmentId: "dermal-fillers-botox",
    treatmentName: "Dermal Fillers & Botox",
    practitionerId: "dr-marc",
    sessionsTotal: 3,
    sessionsUsed: 1,
    purchasedOn: "2026-10-28",
    expiresOn: "2027-04-28",
  },
  {
    id: "pkg-2043",
    patientId: "nuv-1044",
    treatmentId: "skin-rejuvenation-pico",
    treatmentName: "Skin Rejuvenation & Pico Laser",
    practitionerId: "dr-amira",
    sessionsTotal: 4,
    sessionsUsed: 2,
    purchasedOn: "2026-08-19",
    expiresOn: "2027-02-19",
  },
  {
    id: "pkg-2044",
    patientId: "nuv-1045",
    treatmentId: "dermal-fillers-botox",
    treatmentName: "Dermal Fillers & Botox",
    practitionerId: "dr-marc",
    sessionsTotal: 3,
    sessionsUsed: 3,
    purchasedOn: "2026-05-04",
    expiresOn: "2026-11-04",
  },
  {
    id: "pkg-2045",
    patientId: "nuv-1046",
    treatmentId: "skin-rejuvenation-pico",
    treatmentName: "Skin Rejuvenation & Pico Laser",
    practitionerId: "dr-amira",
    sessionsTotal: 4,
    sessionsUsed: 1,
    purchasedOn: "2026-11-03",
    expiresOn: "2027-05-03",
  },
  {
    id: "pkg-2046",
    patientId: "nuv-1047",
    treatmentId: "laser-hair-removal",
    treatmentName: "Laser Hair Removal",
    practitionerId: "dr-elena",
    sessionsTotal: 6,
    sessionsUsed: 5,
    purchasedOn: "2026-06-21",
    expiresOn: "2026-12-21",
  },
  {
    id: "pkg-2047",
    patientId: "nuv-1042",
    treatmentId: "medical-facials",
    treatmentName: "Medical Facials",
    practitionerId: "dr-amira",
    sessionsTotal: 5,
    sessionsUsed: 2,
    purchasedOn: "2026-10-02",
    expiresOn: "2027-04-02",
  },
  {
    id: "pkg-2048",
    patientId: "nuv-1044",
    treatmentId: "medical-facials",
    treatmentName: "Medical Facials",
    practitionerId: "dr-amira",
    sessionsTotal: 5,
    sessionsUsed: 4,
    purchasedOn: "2026-07-08",
    expiresOn: "2027-01-08",
  },
  {
    id: "pkg-2049",
    patientId: "nuv-1045",
    treatmentId: "skin-rejuvenation-pico",
    treatmentName: "Skin Rejuvenation & Pico Laser",
    practitionerId: "dr-amira",
    sessionsTotal: 3,
    sessionsUsed: 1,
    purchasedOn: "2026-11-20",
    expiresOn: "2027-05-20",
  },
];

export const STOCK_ITEMS: StockItem[] = [
  {
    id: "stk-01",
    name: "Botulinum toxin 100 U",
    brand: "Botox®",
    category: "Vial / Injectable",
    unit: "vial",
    quantity: 3,
    reorderAt: 5,
    lot: "BT-26K14",
    expiry: "2027-02-28",
    location: "Cold chain · Fridge A",
  },
  {
    id: "stk-02",
    name: "Botulinum toxin 125 U",
    brand: "Azzalure®",
    category: "Vial / Injectable",
    unit: "vial",
    quantity: 7,
    reorderAt: 4,
    lot: "AZ-26J08",
    expiry: "2027-04-30",
    location: "Cold chain · Fridge A",
  },
  {
    id: "stk-03",
    name: "HA filler · mid-face 1 ml",
    brand: "Juvéderm® Voluma",
    category: "Vial / Injectable",
    unit: "syringe",
    quantity: 9,
    reorderAt: 4,
    lot: "JV-26H21",
    expiry: "2027-08-31",
    location: "Cabinet 2 · Injectable tray",
  },
  {
    id: "stk-04",
    name: "HA filler · lips 1 ml",
    brand: "Juvéderm® Volbella",
    category: "Vial / Injectable",
    unit: "syringe",
    quantity: 2,
    reorderAt: 4,
    lot: "JB-26F17",
    expiry: "2027-06-30",
    location: "Cabinet 2 · Injectable tray",
  },
  {
    id: "stk-05",
    name: "Hybrid skin booster 2 ml",
    brand: "Profhilo®",
    category: "Vial / Injectable",
    unit: "syringe",
    quantity: 6,
    reorderAt: 3,
    lot: "PF-26L02",
    expiry: "2027-05-31",
    location: "Cold chain · Fridge B",
  },
  {
    id: "stk-06",
    name: "Pico handpiece tips",
    brand: "NUV clinical",
    category: "Clinic supply",
    unit: "piece",
    quantity: 14,
    reorderAt: 8,
    lot: "PT-2611A",
    expiry: "2028-11-30",
    location: "Laser suite · Drawer 1",
  },
  {
    id: "stk-07",
    name: "Post-procedure recovery balm 50 ml",
    brand: "NUV Skin",
    category: "Skincare",
    unit: "tube",
    quantity: 12,
    reorderAt: 6,
    lot: "RB-2610C",
    expiry: "2027-10-31",
    location: "Retail shelf · Reception",
  },
  {
    id: "stk-08",
    name: "Mineral SPF 50 fluid 50 ml",
    brand: "NUV Skin",
    category: "Skincare",
    unit: "bottle",
    quantity: 5,
    reorderAt: 8,
    lot: "SP-2609F",
    expiry: "2027-09-30",
    location: "Retail shelf · Reception",
  },
  {
    id: "stk-09",
    name: "Soothing barrier serum 30 ml",
    brand: "NUV Skin",
    category: "Skincare",
    unit: "bottle",
    quantity: 16,
    reorderAt: 6,
    lot: "BS-2611D",
    expiry: "2027-11-30",
    location: "Retail shelf · Reception",
  },
];

export const BEFORE_AFTER_CASES: BeforeAfterCase[] = [
  {
    id: "case-sofia",
    patientId: "nuv-1042",
    title: "Texture & post-acne clarity",
    treatmentId: "skin-rejuvenation-pico",
    treatmentLabel: "Pico Laser + Medical Facials",
    protocol: "3 Pico sessions + 2 barrier facials",
    timeframe: "12 weeks",
    focus: "Post-acne marks, enlarged pores and uneven texture",
    summary:
      "A layered plan that calmed active inflammation first, then refined tone and texture with gentle pico sessions. Sofia's barrier stayed intact throughout — no downtime beyond a few hours of warmth.",
    quote: "I wanted my skin to look like mine again — just calmer.",
    doctorId: "dr-elena",
    beforeImage: "/images/results/sofia-before.webp",
    afterImage: "/images/results/sofia-after.webp",
    featured: true,
  },
  {
    id: "case-julien",
    patientId: "nuv-1043",
    title: "Fine lines & mid-face support",
    treatmentId: "dermal-fillers-botox",
    treatmentLabel: "Neuromodulator + HA Filler",
    protocol: "18 U glabella + 1 syringe mid-face",
    timeframe: "4 weeks",
    focus: "Forehead lines, cheek volume and jawline softness",
    summary:
      "A conservative first pass: soften the upper face, then restore a little structure through the cheek. Julien kept full brow movement, and the result reads as rest rather than treatment.",
    quote: "Nobody has asked what I've had done. That was the point.",
    doctorId: "dr-marc",
    beforeImage: "/images/results/julien-before.webp",
    afterImage: "/images/results/julien-after.webp",
    featured: true,
  },
  {
    id: "case-amara",
    patientId: "nuv-1044",
    title: "Tone & post-inflammatory pigment",
    treatmentId: "skin-rejuvenation-pico",
    treatmentLabel: "Low-fluence Pico Laser",
    protocol: "3 sessions at 4-week intervals",
    timeframe: "10 weeks",
    focus: "Post-inflammatory marks and uneven tone",
    summary:
      "A deliberately low-fluence protocol for rich skin tones, paired with strict sun protection and a simple barrier routine. Pigment faded gradually, with no rebound or post-inflammatory darkening.",
    quote: "For the first time, my skin feels even without make-up.",
    doctorId: "dr-amira",
    beforeImage: "/images/results/amara-before.webp",
    afterImage: "/images/results/amara-after.webp",
    featured: true,
  },
  {
    id: "case-noor",
    patientId: "nuv-1046",
    title: "Melasma & quiet luminosity",
    treatmentId: "skin-rejuvenation-pico",
    treatmentLabel: "Pico Laser + Barrier Care",
    protocol: "4 low-fluence sessions + home care",
    timeframe: "16 weeks",
    focus: "Melasma, uneven tone and dullness",
    summary:
      "Melasma needs patience. Noor's plan combined low-fluence pico with daily mineral SPF and a barrier-first routine. We tracked pigment maps at every visit and adjusted as her skin responded.",
    quote: "Slow and steady gave me the result I stopped believing was possible.",
    doctorId: "dr-amira",
    beforeImage: "/images/results/noor-before.webp",
    afterImage: "/images/results/noor-after.webp",
    featured: true,
  },
  {
    id: "case-clara",
    patientId: "nuv-1045",
    title: "Freckles, pores & luminosity",
    treatmentId: "skin-rejuvenation-pico",
    treatmentLabel: "Pico Laser + Medical Facials",
    protocol: "3 Pico sessions + 2 resets",
    timeframe: "12 weeks",
    focus: "Sun-induced freckles, dullness and visible pores",
    summary:
      "Clara wanted her freckles softened, not erased. Three gentle pico sessions and two barrier facials lifted overall clarity while keeping her skin looking entirely her own.",
    quote: "Still me, still freckled — just brighter and more even.",
    doctorId: "dr-amira",
    beforeImage: "/images/results/clara-before.webp",
    afterImage: "/images/results/clara-after.webp",
    featured: false,
  },
  {
    id: "case-luca",
    patientId: "nuv-1047",
    title: "Jawline definition & lower-face balance",
    treatmentId: "dermal-fillers-botox",
    treatmentLabel: "Neuromodulator + HA Filler",
    protocol: "Masseter neuromodulator + 2 syringes",
    timeframe: "6 weeks",
    focus: "Jawline contour, masseter bulk and lower-face balance",
    summary:
      "A measured approach to a squarer lower face: reduce masseter bulk, then use small volumes to define the jaw. Luca's bite and symmetry were reviewed at every step.",
    quote: "It looks sharper, but nobody can point to why.",
    doctorId: "dr-marc",
    beforeImage: "/images/results/luca-before.webp",
    afterImage: "/images/results/luca-after.webp",
    featured: false,
  },
];

export const FAQS: FaqItem[] = [
  {
    question: "Is NUV Aesthetics a medical clinic?",
    answer:
      "Yes. Every treatment is led or supervised by a medical doctor with dermatology or aesthetic medicine training. We work within Swiss medical standards and maintain clear clinical records for every patient.",
  },
  {
    question: "How do I know which treatment is right for me?",
    answer:
      "You don't need to decide alone. Every first visit begins with a 20-minute consultation and skin assessment. We explain what is likely to help, what is unlikely to make a meaningful difference, and what can safely wait.",
  },
  {
    question: "Can laser treatments be used on all skin tones?",
    answer:
      "Most skin tones can be treated safely when the device, wavelength and settings are chosen appropriately. Our doctors have particular experience with Asian, Middle Eastern and richly pigmented skin, and we always start with an assessment and patch test where indicated.",
  },
  {
    question: "What is the downtime after injectables or laser?",
    answer:
      "Most patients return to normal routines the same day. Injectables may leave small tender spots or mild swelling for 24–48 hours; laser patients can expect warmth and slight redness for a few hours. Your clinician will give you exact aftercare before you leave.",
  },
  {
    question: "Are packages inclusive, and how long are they valid?",
    answer:
      "Package prices include the listed sessions, clinical reviews and standard aftercare products. Packages are valid for six months from purchase unless your doctor advises a different schedule. We do not auto-renew or share your data.",
  },
  {
    question: "Can I transfer or pause my package?",
    answer:
      "Packages are personal, but we understand life changes. If you are travelling, pregnant or advised to pause treatment, speak to our care team and we will extend your plan where clinically appropriate.",
  },
];

export const getDoctor = (id: DoctorId | string): Doctor | undefined =>
  DOCTORS.find((doctor) => doctor.id === id);

export const getTreatment = (id: TreatmentId | string): Treatment | undefined =>
  TREATMENTS.find((treatment) => treatment.id === id);

export const getPatient = (id: PatientId | string): Patient | undefined =>
  PATIENTS.find((patient) => patient.id === id);

export const getCaseByPatient = (
  patientId: PatientId | string,
): BeforeAfterCase | undefined =>
  BEFORE_AFTER_CASES.find((item) => item.patientId === patientId);

export const getFeaturedCases = (): BeforeAfterCase[] =>
  BEFORE_AFTER_CASES.filter((item) => item.featured);

export const preTreatmentChecklists: Record<PatientId, CareChecklistItem[]> =
  PATIENTS.reduce(
    (checklists, patient) => {
      const treatment = getTreatment(patient.nextVisit.treatmentId);
      checklists[patient.id] = (treatment?.preCare ?? []).map((text, index) => ({
        id: `${patient.id}-prep-${index + 1}`,
        text,
      }));
      return checklists;
    },
    {} as Record<PatientId, CareChecklistItem[]>,
  );

/**
 * Demo helpers — these keep the mock schedule relevant whenever the project is run.
 */
export const getTreatmentForDayOffset = (
  dayOffset: number,
  baseDate: Date = new Date(),
): Date => {
  const date = new Date(baseDate);
  date.setHours(12, 0, 0, 0);
  date.setDate(date.getDate() + dayOffset);
  return date;
};
