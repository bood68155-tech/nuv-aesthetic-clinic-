# NUV Aesthetics

A complete Next.js (App Router) + React + TypeScript + Tailwind CSS website and clinic workspace for **NUV Aesthetics** — a luxury laser, dermatology and aesthetic clinic under **NUV® Studio**.

The design follows a calm Swiss-editorial direction: warm cream backgrounds, sand secondary surfaces, espresso typography, hairline dividers, oversized neo-grotesque display headings, pill buttons and an unhurried, asymmetrical layout.

> **Repository:** [github.com/bood68155-tech/nuv-aesthetic-clinic-](https://github.com/bood68155-tech/nuv-aesthetic-clinic-.git)

---

## Highlights

- **Swiss-editorial landing page** (`/`)
  - Oversized editorial hero with a calm treatment image, availability card and two pill CTAs: **Book Consultation** and **Launch Clinic Demo**
  - Philosophy section with a two-column editorial layout and medical director signature
  - Signature treatments accordion — Laser Hair Removal, Skin Rejuvenation & Pico Laser, Dermal Fillers & Botox and Medical Facials — with duration, from-pricing, package starting points, inclusions and pre-care notes
  - Interactive Before & After showcase with case selection
  - Editorial FAQ and a dark footer with clinic hours, location and booking trigger
- **Smart Booking Modal**
  - Two-step flow: treatment → doctor → day → time, then patient details and pre-visit preparation
  - Treatment-specific laser and skin preparation notes, including explicit product-free skin and sun-exposure guidance
  - Inline validation, instant confirmation with booking reference and `.ics` calendar download
  - Accessible dialog behaviour: focus trap, Escape to close, body scroll lock and focus restoration
- **Clinic & Doctor Workspace** (`/demo`)
  - One-click demo access (choose Dr. Amira El-Sayed, Dr. Elena Vogt or Dr. Marc Keller)
  - Overview with live KPIs, today's schedule and quick actions
  - Full schedule with doctor filters and status badges
  - Searchable patient directory with portal links and “3D map” shortcuts
  - Session package tracker and cosmetic product/vial inventory with live “Log session” and stock stepper controls
  - 3D treatment studio with clickable facial zones, treatment type (Botox / Filler / Laser), dosage with units, session notes and a session log
- **Patient Care Portal** (`/patient/nuv-1042`, plus five more demo patients)
  - Next visit card and lead clinician
  - Active packages with remaining sessions
  - Interactive pre-visit checklist
  - Digital informed consent with `react-signature-canvas`, Clear and Save actions, instant confirmation and local persistence
  - Interactive Before & After slider for the patient's illustrative case
- **Neon Postgres data layer**
  - Eight tables: `patients`, `doctors`, `treatments`, `session_packages`, `appointments`, `inventory_stock`, `treatment_logs_3d` and `consent_signatures`
  - REST API routes read and write through `process.env.DATABASE_URL`, with safe fallback to the local mock data when the variable is missing
- **Demo data** in `src/data/mockClinicData.ts`
  - 6 patients, 3 doctors, 4 treatments, 7 appointments, 9 session packages, 9 stock items, 6 before/after cases, 6 FAQs and treatment-specific pre-care checklists
  - The seed script loads the same clinic records into Neon, plus initial 3D treatment logs and consent signatures

---

## Tech stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js 16 (App Router), React 19 |
| Language | TypeScript (strict) |
| Styling | Tailwind CSS v4 with custom editorial primitives in `globals.css` |
| Fonts | Self-hosted variable Inter and Plus Jakarta Sans via Fontsource |
| 3D | Three.js, `@react-three/fiber`, `@react-three/drei` |
| Comparison | `react-before-after-slider-component` with a loading skeleton, error boundary and native-range fallback |
| E-signature | `react-signature-canvas` |
| Database | Neon Postgres via `@neondatabase/serverless` |
| Icons | `lucide-react` |

---

## Getting started

Requires Node.js 20.9+ (developed on Node 24) and npm.

```bash
npm install
cp .env.example .env.local   # add your Neon DATABASE_URL to .env.local
npm run db:setup             # create the 8 tables and seed clinic data
npm run db:check             # verify tables and row counts
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

`.env.local` is ignored by Git and must never be committed. If `DATABASE_URL` is missing, the app still runs with the local mock data.

### Scripts

```bash
npm run dev        # start the development server
npm run build      # production build
npm run start      # serve the production build
npm run lint       # ESLint (Next.js core-web-vitals + TypeScript)
npm run typecheck  # tsc --noEmit
npm run db:setup   # create Neon tables and seed initial clinic data
npm run db:check   # verify the 8 tables and print row counts
```

---

## Routes

| Route | Description |
| --- | --- |
| `/` | Full editorial landing page with booking modal |
| `/demo` | One-click demo gate → clinic & doctor workspace |
| `/patient/nuv-1042` | Sofia Meier — care portal |
| `/patient/nuv-1043` | Julien Moreau — care portal |
| `/patient/nuv-1044` | Amara Okafor — care portal |
| `/patient/nuv-1045` | Clara Lindqvist — care portal |
| `/patient/nuv-1046` | Noor Al-Hassan — care portal |
| `/patient/nuv-1047` | Luca Bianchi — care portal |

Any other `/patient/[id]` returns the on-brand not-found page.

### API routes

| Route | Methods | Purpose |
| --- | --- | --- |
| `/api/clinic` | `GET` | Read doctors, treatments, patients, packages, appointments and stock |
| `/api/bookings` | `POST` | Save a new consultation booking |
| `/api/packages/[id]/log-session` | `POST` | Add one used session to a package |
| `/api/stock/[id]` | `PATCH` | Change stock quantity by a whole-number delta |
| `/api/treatment-logs` | `GET`, `POST` | Read and save 3D treatment log entries |
| `/api/treatment-logs/[id]` | `DELETE` | Remove a 3D treatment log entry |
| `/api/consents` | `GET`, `POST` | Read and save signed consent records |

GET routes fall back to the mock snapshot when `DATABASE_URL` is missing. Write routes return `503` with `fallback: true`; the interface keeps working locally.

---

## Project structure

```text
src/
├─ app/
│  ├─ globals.css                  # Tailwind v4 theme, editorial primitives, slider skin
│  ├─ layout.tsx                   # Fonts, metadata, viewport
│  ├─ icon.svg                     # NUV favicon
│  ├─ not-found.tsx                # On-brand 404
│  ├─ page.tsx                     # Editorial landing page
│  ├─ demo/page.tsx                # Workspace route
│  ├─ patient/[id]/page.tsx        # Dynamic patient portal route
│  └─ api/                         # Clinic, booking, package, stock, 3D log and consent routes
├─ components/
│  ├─ 3d/FaceTreatment3D.tsx       # R3F facial map + treatment logging
│  ├─ booking/SmartBookingModal.tsx
│  ├─ clinic/
│  │  ├─ BeforeAfterBox.tsx        # Slider wrapper + fallback comparator
│  │  ├─ ConsentSignature.tsx      # Digital consent + signature pad
│  │  └─ PackagesAndStock.tsx      # Session tracker + inventory
│  ├─ demo/Workspace.tsx           # Demo gate + workspace dashboard
│  └─ patient/PatientPortal.tsx    # Patient care portal experience
├─ data/mockClinicData.ts          # Typed demo data and safe fallback
└─ lib/
   ├─ db.ts                        # Shared Neon pool via DATABASE_URL
   ├─ clinicRepository.ts          # SQL reads, writes and row mappers
   └─ format.ts                    # Currency, date, booking-day and class helpers
scripts/
├─ schema.sql                      # 8-table Neon Postgres schema
├─ setup-db.mjs                    # Idempotent table creation and seed
└─ check-db.mjs                    # Table existence and row-count check
public/images/                     # Self-hosted clinic imagery and comparison pairs
```

---

## Demo notes & data behaviour

- **Database-backed when configured.** With `DATABASE_URL` set, the API routes read and write the eight Neon tables. The workspace loads packages and stock from Neon, patient portals load package data from Neon, and bookings, package session logs, stock changes, 3D treatment logs and consent signatures are saved to Neon.
- **Safe fallback.** If `DATABASE_URL` is missing or unreachable, reads return the local mock data and writes keep working in local UI state only. No database credential is stored in the repository.
- **Consent signatures** are saved to Neon when connected and also to `localStorage` under `nuv-consent-<patientId>` so the signed state survives reloads in the same browser. Use “Sign again” to clear the local signed state.
- **Workspace session logs** (packages and stock) update live across the workspace and persist to Neon when connected.
- **3D model** is a stylised, code-built bust for interface demonstration only. It is not a medical device, diagnosis or treatment-planning tool.
- **Before/after images** are illustrative demo imagery: each “before” and “after” pair is styled from the same portrait. They are not real patient outcomes. Individual results vary.
- Clinic name, address, phone, email, prices, staff, patients and all records are fictional demo content.

---

## Git & deployment

The repository was cloned from and is configured with `origin` pointing at:

```text
https://github.com/bood68155-tech/nuv-aesthetic-clinic-.git
```

To publish your own changes:

```bash
git status
git add -A
git commit -m "Update NUV Aesthetics"
git push -u origin main
```

Set `DATABASE_URL` as an environment variable in your hosting platform (for example Vercel). Never commit `.env.local`. The project can be deployed to Vercel or any platform that supports Next.js 16.

---

## Imagery credits

Photography is sourced from [Unsplash](https://unsplash.com) (Unsplash License) and processed locally into WebP assets, with warm-monochrome treatment for the doctor portraits and illustrative before/after pairs.

| Asset | Unsplash photo ID |
| --- | --- |
| `hero-treatment.webp` | `photo-1570172619644-dfd03ed5d881` |
| `clinic-lounge.webp` | `photo-1600607687939-ce8a6c25118c` |
| `skin-still-life.webp` | `photo-1612817288484-6f916006741a` |
| `doctors/elena-vogt.webp` | `photo-1559839734-2b71ea197ec2` |
| `doctors/marc-keller.webp` | `photo-1612349317150-e413f6a5b16d` |
| `doctors/amira-el-sayed.webp` | `photo-1594824476967-48c8b964273f` |
| `results/sofia-*.webp` | `photo-1544005313-94ddf0286df2` |
| `results/julien-*.webp` | `photo-1500648767791-00dcc994a43e` |
| `results/amara-*.webp` | `photo-1531123897727-8f129e1688ce` |
| `results/clara-*.webp` | `photo-1554151228-14d9def656e4` |
| `results/noor-*.webp` | `photo-1524504388940-b1c1722653e1` |
| `results/luca-*.webp` | `photo-1507003211169-0a1dd7228f2d` |

The doctor portraits are stock photography and do not depict the fictional practitioners named in the demo.

---

© NUV Aesthetics — under NUV® Studio. Demo project; not for medical use.
