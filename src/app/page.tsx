"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Check,
  Clock,
  Mail,
  MapPin,
  Menu,
  Minus,
  Phone,
  Plus,
  Star,
  X,
} from "lucide-react";
import SmartBookingModal from "@/components/booking/SmartBookingModal";
import BeforeAfterBox from "@/components/clinic/BeforeAfterBox";
import {
  CLINIC,
  DOCTORS,
  FAQS,
  TREATMENTS,
  getDoctor,
  getFeaturedCases,
  getPatient,
  type TreatmentId,
} from "@/data/mockClinicData";
import { cn, formatCHF } from "@/lib/format";

const NAV_LINKS = [
  { label: "Philosophy", href: "#philosophy" },
  { label: "Treatments", href: "#treatments" },
  { label: "Results", href: "#results" },
  { label: "FAQ", href: "#faq" },
  { label: "Visit", href: "#visit" },
];

const TRUST_POINTS = [
  {
    title: "Doctor-led, always",
    body: "Every plan is prescribed and reviewed by a medical doctor.",
  },
  {
    title: "Medical-grade platforms",
    body: "Calibrated lasers and injectables, held to Swiss clinical standards.",
  },
  {
    title: "Every skin tone, considered",
    body: "Protocols adapted for diverse skin types and richer pigment.",
  },
  {
    title: "Unhurried by design",
    body: "Longer appointments. Fewer patients. Room to ask anything.",
  },
];

const PRINCIPLES = [
  {
    title: "Diagnosis before prescription",
    body: "A 20-minute consultation, digital skin analysis and an honest conversation about what is realistic — and what can wait.",
  },
  {
    title: "Technology, held lightly",
    body: "Pico, medical lasers and injectables are tools. We choose them for your skin, never because they are trending.",
  },
  {
    title: "A plan that evolves",
    body: "We review progress at every visit and adjust the pace — or pause — whenever your skin asks us to.",
  },
];

const FEATURED_CASES = getFeaturedCases();
const NEXT_AVAILABLE_DOCTOR = getDoctor(CLINIC.nextAvailable.doctorId);

interface BookingRequest {
  treatmentId?: TreatmentId;
  key: number;
}

export default function HomePage() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [openTreatment, setOpenTreatment] = useState<TreatmentId | null>(
    TREATMENTS[0].id,
  );
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [activeCaseId, setActiveCaseId] = useState<string>(
    FEATURED_CASES[0]?.id ?? "",
  );
  const [booking, setBooking] = useState<BookingRequest | null>(null);

  const openBooking = (treatmentId?: TreatmentId) => {
    setBooking({ treatmentId, key: Date.now() });
  };

  // Calm scroll-reveal for editorial sections. Content is visible without JS
  // in the reduced-motion path; observer adds the class once per element.
  useEffect(() => {
    const nodes = Array.from(
      document.querySelectorAll<HTMLElement>("[data-reveal]"),
    );
    if (!("IntersectionObserver" in window)) {
      nodes.forEach((node) => node.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -6% 0px" },
    );

    nodes.forEach((node) => {
      observer.observe(node);
    });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", handleKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKey);
    };
  }, [menuOpen]);

  const activeCase =
    FEATURED_CASES.find((item) => item.id === activeCaseId) ??
    FEATURED_CASES[0];
  const activeCasePatient = activeCase ? getPatient(activeCase.patientId) : null;
  const activeCaseDoctor = activeCase ? getDoctor(activeCase.doctorId) : null;
  const year = new Date().getFullYear();

  return (
    <div className="relative min-h-screen overflow-x-clip bg-cream">
      {/* Skip link */}
      <a
        href="#main"
        className="fixed left-4 top-3 z-[120] -translate-y-24 rounded-full bg-ink px-4 py-2 text-xs font-semibold text-cream transition-transform focus:translate-y-0"
      >
        Skip to content
      </a>

      {/* ------------------------------ Header ------------------------------ */}
      <header className="fixed inset-x-0 top-0 z-50 border-b border-line/80 bg-cream/85 backdrop-blur-xl">
        <div className="mx-auto flex h-[4.5rem] w-full max-w-[1480px] items-center justify-between gap-6 px-5 sm:px-8 lg:px-10">
          <Link
            href="/"
            aria-label="NUV Aesthetics — home"
            className="flex shrink-0 items-center gap-3"
          >
            <span className="font-display text-[1.65rem] font-semibold leading-none tracking-[-0.065em] text-ink">
              NUV
              <sup className="ml-0.5 text-[0.48em] font-medium">®</sup>
            </span>
            <span className="hidden h-5 w-px bg-line-dark sm:block" />
            <span className="hidden text-[0.5625rem] font-semibold uppercase leading-[1.45] tracking-[0.17em] text-muted sm:block">
              Aesthetics
              <br />
              <span className="font-medium tracking-[0.13em] text-muted/70">
                under NUV® Studio
              </span>
            </span>
          </Link>

          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-8 lg:flex"
          >
            {NAV_LINKS.slice(0, 4).map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="link-quiet !text-[0.8125rem] !font-medium"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="hidden items-center gap-5 lg:flex">
            <Link href="/demo" className="link-quiet">
              Clinic demo
            </Link>
            <button
              type="button"
              onClick={() => openBooking()}
              className="btn btn-dark btn-sm"
            >
              Book consultation
              <span className="icon-disc !h-5 !w-5">
                <ArrowUpRight size={11} strokeWidth={2} />
              </span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            className="grid h-10 w-10 place-items-center rounded-full border border-ink/15 text-ink transition-colors hover:border-ink hover:bg-ink hover:text-cream lg:hidden"
          >
            {menuOpen ? (
              <X size={18} strokeWidth={1.8} />
            ) : (
              <Menu size={18} strokeWidth={1.8} />
            )}
          </button>
        </div>

        {menuOpen ? (
          <div
            id="mobile-menu"
            className="absolute inset-x-0 top-full h-[calc(100dvh-4.5rem)] overflow-y-auto border-t border-line bg-cream px-5 pb-10 pt-6 sm:px-8 lg:hidden"
          >
            <nav aria-label="Mobile navigation" className="flex flex-col">
              {NAV_LINKS.map((link, index) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center justify-between border-b border-line py-4"
                >
                  <span className="flex items-baseline gap-4">
                    <span className="eyebrow text-muted/60">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="font-display text-[2rem] font-medium leading-none tracking-[-0.045em] text-ink">
                      {link.label}
                    </span>
                  </span>
                  <ArrowUpRight
                    size={18}
                    strokeWidth={1.7}
                    className="text-muted"
                  />
                </a>
              ))}
            </nav>

            <div className="mt-7 flex flex-col gap-3">
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  openBooking();
                }}
                className="btn btn-dark w-full"
              >
                Book Consultation
                <ArrowUpRight size={15} strokeWidth={1.8} />
              </button>
              <Link
                href="/demo"
                onClick={() => setMenuOpen(false)}
                className="btn btn-outline w-full"
              >
                Launch Clinic Demo
                <ArrowRight size={15} strokeWidth={1.8} />
              </Link>
            </div>

            <div className="mt-7 rounded-2xl border border-line bg-sand/60 p-5 text-sm text-muted">
              <p className="font-medium text-ink">{CLINIC.name}</p>
              <p className="mt-1.5 leading-relaxed">
                {CLINIC.addressLine1}, {CLINIC.addressLine2}
              </p>
              <p className="mt-1.5">{CLINIC.phone}</p>
            </div>
          </div>
        ) : null}
      </header>

      <main id="main" className="pt-[4.5rem]">
        {/* ------------------------------- Hero ------------------------------- */}
        <section className="relative overflow-hidden">
          <div
            className="pointer-events-none absolute -right-48 top-0 h-[640px] w-[640px] rounded-full"
            style={{
              background:
                "radial-gradient(circle, rgba(229,224,215,0.9) 0%, rgba(247,245,240,0) 68%)",
            }}
            aria-hidden="true"
          />
          <div className="relative mx-auto w-full max-w-[1480px] px-5 pb-16 pt-8 sm:px-8 md:pb-20 md:pt-12 lg:px-10">
            <div
              className="flex items-center justify-between gap-4 border-b border-line pb-4"
              data-reveal
            >
              <p className="eyebrow flex items-center gap-2.5 text-muted">
                <span className="h-1.5 w-1.5 rounded-full bg-bronze" />
                Laser · Dermatology · Aesthetics
              </p>
              <p className="eyebrow hidden text-muted sm:block">
                Zürich · Est. 2018
              </p>
            </div>

            <h1
              className="display-hero mt-7 text-ink md:mt-10"
              data-reveal
              style={{ transitionDelay: "70ms" }}
            >
              <span className="block">Precision</span>
              <span className="block">
                dermatology,
                <span className="hidden lg:inline"> laser &amp;</span>
              </span>
              <span className="block lg:hidden">laser &amp; aesthetic</span>
              <span className="block lg:hidden">care.</span>
              <span className="hidden lg:block">aesthetic care.</span>
            </h1>

            <div className="mt-8 grid gap-8 md:mt-10 lg:grid-cols-12 lg:items-end lg:gap-8">
              <div
                className="lg:col-span-6"
                data-reveal
                style={{ transitionDelay: "140ms" }}
              >
                <p className="max-w-xl text-[0.98rem] leading-[1.78] text-muted">
                  A doctor-led clinic where medical dermatology meets a quieter
                  kind of aesthetics. Laser, injectables and skin health —
                  planned around your face, your skin tone and your life.
                </p>
                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => openBooking()}
                    className="btn btn-dark"
                  >
                    Book Consultation
                    <ArrowUpRight size={15} strokeWidth={1.8} />
                  </button>
                  <Link href="/demo" className="btn btn-outline">
                    Launch Clinic Demo
                    <span className="grid h-6 w-6 place-items-center rounded-full border border-current/20">
                      <ArrowRight size={12} strokeWidth={1.9} />
                    </span>
                  </Link>
                </div>
              </div>

              <div
                className="lg:col-span-5 lg:col-start-8"
                data-reveal
                style={{ transitionDelay: "210ms" }}
              >
                <div className="flex items-start gap-4">
                  <span
                    className="mt-1 hidden h-16 w-px shrink-0 bg-line-dark sm:block"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-display text-[1.18rem] font-medium leading-[1.4] tracking-[-0.028em] text-ink sm:text-[1.28rem]">
                      “Where clinical precision meets quiet luxury — every
                      protocol begins with your skin, never a template.”
                    </p>
                    <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted">
                      <span className="inline-flex items-center gap-1.5">
                        <Star
                          size={13}
                          strokeWidth={1.6}
                          className="fill-bronze text-bronze"
                        />
                        4.9 / 5 from 480+ patients
                      </span>
                      <span
                        className="hidden h-3 w-px bg-line-dark sm:block"
                        aria-hidden="true"
                      />
                      <span>3 medical doctors · 14 years’ experience</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Hero imagery */}
            <div
              className="mt-12 grid gap-3 md:mt-16 md:grid-cols-12 md:gap-5"
              data-reveal
              style={{ transitionDelay: "120ms" }}
            >
              <figure className="group relative col-span-12 min-h-[420px] overflow-hidden rounded-[1.75rem] bg-sand md:col-span-8 md:min-h-[540px] lg:min-h-[610px]">
                <Image
                  src="/images/hero-treatment.webp"
                  alt="A practitioner applying a warm mineral treatment mask during a NUV Aesthetics facial"
                  fill
                  priority
                  sizes="(min-width: 768px) 66vw, 100vw"
                  className="object-cover transition-transform duration-[1.6s] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
                />
                <div
                  className="absolute inset-0 bg-gradient-to-t from-ink/70 via-ink/5 to-transparent"
                  aria-hidden="true"
                />
                <div className="absolute left-5 top-5 flex items-center gap-2 rounded-full border border-cream/25 bg-ink/35 px-3.5 py-2 text-[0.625rem] font-semibold uppercase tracking-[0.16em] text-cream backdrop-blur-md sm:left-6 sm:top-6">
                  <span className="h-1.5 w-1.5 rounded-full bg-cream/85" />
                  NUV Aesthetics · Zürich
                </div>
                <figcaption className="absolute inset-x-5 bottom-5 flex flex-wrap items-end justify-between gap-4 sm:inset-x-6 sm:bottom-6 lg:inset-x-8 lg:bottom-8">
                  <div>
                    <p className="eyebrow text-cream/55">
                      01 — The NUV facial
                    </p>
                    <p className="mt-2 max-w-md font-display text-[1.7rem] font-medium leading-[1.05] tracking-[-0.04em] text-cream sm:text-[2.2rem]">
                      Skin first. Always.
                    </p>
                  </div>
                  <span className="hidden rounded-full border border-cream/25 bg-cream/10 px-4 py-2 text-[0.625rem] font-semibold uppercase tracking-[0.16em] text-cream backdrop-blur-md sm:block">
                    Doctor-led protocols
                  </span>
                </figcaption>
              </figure>

              <div className="col-span-12 grid gap-3 md:col-span-4 md:gap-5">
                <div className="flex flex-col justify-between rounded-[1.75rem] border border-line bg-sand p-6 sm:p-7">
                  <div className="flex items-start justify-between gap-3">
                    <p className="eyebrow text-muted">Next available</p>
                    <span className="grid h-8 w-8 place-items-center rounded-full border border-ink/10 bg-ivory text-ink">
                      <CalendarDays size={14} strokeWidth={1.7} />
                    </span>
                  </div>
                  <div className="mt-8">
                    <p className="font-display text-[2.15rem] font-medium leading-[1] tracking-[-0.055em] text-ink sm:text-[2.35rem]">
                      {CLINIC.nextAvailable.day} · {CLINIC.nextAvailable.time}
                    </p>
                    <p className="mt-2.5 text-sm leading-relaxed text-muted">
                      with {NEXT_AVAILABLE_DOCTOR?.name}
                      <br />
                      Complimentary 20-minute consultation
                    </p>
                    <button
                      type="button"
                      onClick={() => openBooking()}
                      className="link-quiet mt-5"
                    >
                      Reserve this time
                      <ArrowUpRight size={14} strokeWidth={1.8} />
                    </button>
                  </div>
                </div>

                <figure className="group relative min-h-[220px] flex-1 overflow-hidden rounded-[1.75rem] bg-sand md:min-h-[240px]">
                  <Image
                    src="/images/clinic-lounge.webp"
                    alt="The warm, minimalist lounge at NUV Aesthetics in Zürich"
                    fill
                    sizes="(min-width: 768px) 33vw, 100vw"
                    className="object-cover transition-transform duration-[1.6s] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
                  />
                  <div
                    className="absolute inset-0 bg-gradient-to-t from-ink/65 via-ink/5 to-transparent"
                    aria-hidden="true"
                  />
                  <figcaption className="absolute inset-x-5 bottom-5 flex items-end justify-between gap-3 sm:inset-x-6 sm:bottom-6">
                    <div>
                      <p className="text-[0.625rem] font-semibold uppercase tracking-[0.16em] text-cream/60">
                        The clinic
                      </p>
                      <p className="mt-1.5 text-sm font-medium text-cream">
                        Bahnhofstrasse 42 · Zürich
                      </p>
                    </div>
                    <span className="rounded-full border border-cream/25 bg-cream/10 px-3 py-1.5 text-[0.625rem] text-cream backdrop-blur-md">
                      By appointment
                    </span>
                  </figcaption>
                </figure>
              </div>
            </div>

            {/* Trust strip */}
            <div
              className="mt-12 grid grid-cols-1 gap-x-8 gap-y-6 border-y border-line py-7 sm:grid-cols-2 md:mt-16 lg:grid-cols-4"
              data-reveal
            >
              {TRUST_POINTS.map((point, index) => (
                <div key={point.title} className="flex gap-3.5">
                  <span className="eyebrow shrink-0 pt-0.5 text-muted/60">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <p className="text-sm font-semibold tracking-[-0.01em] text-ink">
                      {point.title}
                    </p>
                    <p className="mt-1.5 text-xs leading-[1.65] text-muted">
                      {point.body}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ----------------------------- Philosophy ----------------------------- */}
        <section
          id="philosophy"
          className="scroll-mt-20 border-t border-line py-20 md:py-28 lg:py-32"
        >
          <div className="mx-auto w-full max-w-[1480px] px-5 sm:px-8 lg:px-10">
            <div
              className="flex flex-col gap-2 border-b border-line pb-5 sm:flex-row sm:items-center sm:justify-between"
              data-reveal
            >
              <p className="eyebrow text-muted">01 — Philosophy</p>
              <p className="eyebrow text-muted/70">
                Skin, treated as a living system
              </p>
            </div>

            <div className="mt-10 grid gap-10 md:mt-14 lg:grid-cols-12 lg:gap-8">
              <div className="lg:col-span-6" data-reveal>
                <h2 className="display-section text-ink">
                  Less intervention.
                  <br />
                  <span className="text-muted">More intention.</span>
                </h2>
                <p className="mt-7 max-w-lg text-[1.02rem] leading-[1.8] text-muted">
                  We believe good aesthetics is mostly restraint. Our first job
                  is to understand your skin — its history, its barrier, its
                  pigment — before recommending a single device or syringe.
                </p>
                <p className="mt-4 max-w-lg text-sm leading-[1.85] text-muted">
                  That is why every NUV plan starts with a doctor, not a menu.
                  We combine evidence-based dermatology with modern laser and
                  injectable techniques, then pace the plan so results look
                  like you on your best day — never treated.
                </p>

                <div className="mt-8 flex items-center gap-4 border-t border-line pt-6">
                  <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-full border border-line bg-sand">
                    <Image
                      src={DOCTORS[0].image}
                      alt=""
                      fill
                      sizes="56px"
                      className="object-cover"
                    />
                  </span>
                  <div>
                    <p className="font-display text-lg font-medium leading-tight tracking-[-0.03em] text-ink">
                      Dr. Elena Vogt
                    </p>
                    <p className="mt-1 text-xs text-muted">
                      Medical Director · MD, FMH Dermatology
                    </p>
                  </div>
                </div>
              </div>

              <figure
                className="relative min-h-[440px] overflow-hidden rounded-[1.75rem] bg-sand sm:min-h-[540px] lg:col-span-5 lg:col-start-8 lg:min-h-[620px]"
                data-reveal
                style={{ transitionDelay: "100ms" }}
              >
                <Image
                  src="/images/clinic-lounge.webp"
                  alt="The calm, light-filled lounge at NUV Aesthetics"
                  fill
                  sizes="(min-width: 1024px) 40vw, 100vw"
                  className="object-cover"
                />
                <div
                  className="absolute inset-0 bg-gradient-to-t from-ink/60 via-transparent to-transparent"
                  aria-hidden="true"
                />
                <span className="absolute left-5 top-5 rounded-full border border-cream/25 bg-ink/30 px-3.5 py-2 text-[0.625rem] font-semibold uppercase tracking-[0.16em] text-cream backdrop-blur-md sm:left-6 sm:top-6">
                  The NUV standard
                </span>
                <figcaption className="absolute inset-x-5 bottom-5 rounded-2xl border border-cream/20 bg-ink/45 p-5 text-cream backdrop-blur-md sm:inset-x-6 sm:bottom-6 sm:p-6">
                  <p className="eyebrow text-cream/50">A simple promise</p>
                  <p className="mt-2.5 font-display text-[1.4rem] font-medium leading-[1.25] tracking-[-0.035em] sm:text-[1.6rem]">
                    If a treatment won’t make a meaningful difference, we won’t
                    recommend it.
                  </p>
                </figcaption>
              </figure>
            </div>

            <div
              className="mt-12 grid gap-x-8 gap-y-8 md:mt-16 md:grid-cols-3"
              data-reveal
            >
              {PRINCIPLES.map((principle, index) => (
                <div
                  key={principle.title}
                  className="border-t border-line pt-5"
                >
                  <span className="eyebrow text-bronze">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <h3 className="mt-3 font-display text-[1.5rem] font-medium leading-[1.14] tracking-[-0.038em] text-ink">
                    {principle.title}
                  </h3>
                  <p className="mt-2.5 max-w-sm text-sm leading-[1.75] text-muted">
                    {principle.body}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ----------------------------- Treatments ----------------------------- */}
        <section
          id="treatments"
          className="scroll-mt-20 border-t border-line bg-ivory py-20 md:py-28 lg:py-32"
        >
          <div className="mx-auto w-full max-w-[1480px] px-5 sm:px-8 lg:px-10">
            <div
              className="flex flex-col gap-2 border-b border-line pb-5 sm:flex-row sm:items-center sm:justify-between"
              data-reveal
            >
              <p className="eyebrow text-muted">02 — Signature treatments</p>
              <p className="eyebrow text-muted/70">
                Four disciplines · one considered plan
              </p>
            </div>

            <div className="mt-10 grid gap-7 md:mt-14 lg:grid-cols-12 lg:items-end lg:gap-8">
              <div className="lg:col-span-7" data-reveal>
                <h2 className="display-section text-ink">
                  Considered protocols.
                  <br />
                  <span className="text-muted">Visible calm.</span>
                </h2>
              </div>
              <div
                className="lg:col-span-4 lg:col-start-9"
                data-reveal
                style={{ transitionDelay: "80ms" }}
              >
                <p className="max-w-md text-sm leading-[1.8] text-muted">
                  Each treatment is delivered by a doctor or under direct
                  medical supervision, with settings tailored to your skin at
                  every visit. Open a treatment to see session length, pricing,
                  what’s included and how to prepare.
                </p>
              </div>
            </div>

            <div className="mt-10 md:mt-14" data-reveal>
              {TREATMENTS.map((treatment, index) => {
                const isOpen = openTreatment === treatment.id;
                return (
                  <div
                    key={treatment.id}
                    className="border-b border-line first:border-t"
                  >
                    <h3>
                      <button
                        type="button"
                        id={`treatment-trigger-${treatment.id}`}
                        aria-expanded={isOpen}
                        aria-controls={`treatment-panel-${treatment.id}`}
                        onClick={() =>
                          setOpenTreatment(isOpen ? null : treatment.id)
                        }
                        className="group grid w-full grid-cols-12 items-center gap-3 py-6 text-left sm:gap-4 md:py-7"
                      >
                        <span className="eyebrow col-span-2 text-muted sm:col-span-1">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        <span className="col-span-8 sm:col-span-5 md:col-span-4">
                          <span className="block font-display text-[1.55rem] font-medium leading-[1.06] tracking-[-0.045em] text-ink transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-1 sm:text-[1.95rem] md:text-[2.25rem]">
                            {treatment.name}
                          </span>
                          <span className="mt-2 block text-[0.625rem] font-semibold uppercase tracking-[0.14em] text-muted md:hidden">
                            {treatment.category} · from{" "}
                            {formatCHF(treatment.fromPrice)}
                          </span>
                        </span>
                        <span className="hidden text-sm leading-[1.65] text-muted md:col-span-4 md:block">
                          {treatment.tagline}
                        </span>
                        <span className="hidden text-right md:col-span-2 md:block">
                          <span className="block text-sm font-medium text-ink">
                            from {formatCHF(treatment.fromPrice)}
                          </span>
                          <span className="mt-0.5 block text-[0.6875rem] text-muted">
                            {treatment.duration}
                          </span>
                        </span>
                        <span className="col-span-2 flex justify-end sm:col-span-6 md:col-span-1">
                          <span
                            className={cn(
                              "grid h-10 w-10 place-items-center rounded-full border transition-all duration-500",
                              isOpen
                                ? "border-ink bg-ink text-cream"
                                : "border-line-dark text-ink group-hover:border-ink",
                            )}
                          >
                            {isOpen ? (
                              <Minus size={15} strokeWidth={1.8} />
                            ) : (
                              <Plus size={15} strokeWidth={1.8} />
                            )}
                          </span>
                        </span>
                      </button>
                    </h3>

                    <div
                      id={`treatment-panel-${treatment.id}`}
                      role="region"
                      aria-labelledby={`treatment-trigger-${treatment.id}`}
                      className={cn(
                        "grid transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
                        isOpen
                          ? "grid-rows-[1fr] opacity-100"
                          : "grid-rows-[0fr] opacity-0",
                      )}
                    >
                      <div className="overflow-hidden" inert={!isOpen}>
                        <div className="grid gap-7 pb-9 lg:grid-cols-12 lg:gap-8">
                          <div className="lg:col-span-7">
                            <p className="max-w-2xl text-[0.95rem] leading-[1.82] text-muted">
                              {treatment.description}
                            </p>

                            <div className="mt-7 grid gap-7 sm:grid-cols-2">
                              <div>
                                <p className="eyebrow text-muted">
                                  What’s included
                                </p>
                                <ul className="mt-4 space-y-2.5">
                                  {treatment.includes.map((item) => (
                                    <li
                                      key={item}
                                      className="flex items-start gap-2.5 text-[0.8125rem] leading-[1.65] text-ink/85"
                                    >
                                      <Check
                                        size={13}
                                        strokeWidth={2}
                                        className="mt-0.5 shrink-0 text-sage"
                                        aria-hidden="true"
                                      />
                                      {item}
                                    </li>
                                  ))}
                                </ul>
                              </div>
                              <div>
                                <p className="eyebrow text-muted">
                                  Before your visit
                                </p>
                                <ul className="mt-4 space-y-3">
                                  {treatment.preCare.map((item, prepIndex) => (
                                    <li
                                      key={item}
                                      className="flex gap-2.5 text-[0.8125rem] leading-[1.68] text-muted"
                                    >
                                      <span className="mt-0.5 grid h-[18px] w-[18px] shrink-0 place-items-center rounded-full border border-ink/15 bg-ivory text-[0.5625rem] font-semibold tabular-nums text-ink">
                                        {prepIndex + 1}
                                      </span>
                                      <span>{item}</span>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            </div>
                          </div>

                          <div className="lg:col-span-5 xl:col-span-4 xl:col-start-9">
                            <div className="flex h-full flex-col rounded-[1.6rem] border border-line bg-cream p-6">
                              <p className="eyebrow text-muted">At a glance</p>
                              <p className="mt-3 font-display text-[1.55rem] font-medium leading-[1.2] tracking-[-0.04em] text-ink">
                                {treatment.recommended}
                              </p>

                              <dl className="mt-5 space-y-3 border-t border-line pt-4 text-sm">
                                <div className="flex items-baseline justify-between gap-4">
                                  <dt className="text-muted">Session</dt>
                                  <dd className="font-medium tabular-nums text-ink">
                                    {treatment.duration}
                                  </dd>
                                </div>
                                <div className="flex items-baseline justify-between gap-4">
                                  <dt className="text-muted">Single</dt>
                                  <dd className="font-medium tabular-nums text-ink">
                                    from {formatCHF(treatment.fromPrice)}
                                  </dd>
                                </div>
                                <div className="flex items-baseline justify-between gap-4">
                                  <dt className="text-muted">Package</dt>
                                  <dd className="font-medium tabular-nums text-ink">
                                    {formatCHF(treatment.packagePrice)}
                                  </dd>
                                </div>
                              </dl>
                              <p className="mt-3 text-xs leading-[1.7] text-muted">
                                {treatment.packageLabel} ·{" "}
                                {treatment.priceNote}. Ideal for{" "}
                                {treatment.idealFor.toLowerCase()}.
                              </p>

                              <div className="mt-auto pt-6">
                                <button
                                  type="button"
                                  onClick={() => openBooking(treatment.id)}
                                  className="btn btn-dark w-full"
                                >
                                  Reserve this treatment
                                  <ArrowUpRight
                                    size={15}
                                    strokeWidth={1.8}
                                  />
                                </button>
                                <p className="mt-2.5 text-center text-[0.6875rem] text-muted">
                                  Complimentary consultation included
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div
              className="mt-6 flex flex-col gap-3 text-xs leading-relaxed text-muted sm:flex-row sm:items-center sm:justify-between"
              data-reveal
            >
              <p className="max-w-2xl">
                Prices in CHF, including VAT. Packages are valid for six months
                unless your doctor advises otherwise. Final recommendations are
                made after your consultation.
              </p>
              <button
                type="button"
                onClick={() => openBooking()}
                className="link-quiet shrink-0"
              >
                Not sure where to start?
                <ArrowUpRight size={13} strokeWidth={1.8} />
              </button>
            </div>
          </div>
        </section>

        {/* ------------------------------ Results ------------------------------ */}
        <section
          id="results"
          className="scroll-mt-20 border-t border-line py-20 md:py-28 lg:py-32"
        >
          <div className="mx-auto w-full max-w-[1480px] px-5 sm:px-8 lg:px-10">
            <div
              className="flex flex-col gap-2 border-b border-line pb-5 sm:flex-row sm:items-center sm:justify-between"
              data-reveal
            >
              <p className="eyebrow text-muted">03 — Before &amp; after</p>
              <p className="eyebrow text-muted/70">
                Interactive · drag to compare
              </p>
            </div>

            <div className="mt-10 grid gap-7 md:mt-14 lg:grid-cols-12 lg:items-end lg:gap-8">
              <div className="lg:col-span-7" data-reveal>
                <h2 className="display-section text-ink">
                  The result is in
                  <br />
                  <span className="text-muted">the restraint.</span>
                </h2>
              </div>
              <div
                className="lg:col-span-4 lg:col-start-9"
                data-reveal
                style={{ transitionDelay: "80ms" }}
              >
                <p className="max-w-md text-sm leading-[1.8] text-muted">
                  Real change rarely announces itself. Choose a case, then drag
                  the handle across the image to see the difference a measured,
                  doctor-led plan can make.
                </p>
              </div>
            </div>

            {activeCase ? (
              <div className="mt-10 grid gap-6 md:mt-14 lg:grid-cols-12 lg:gap-7">
                {/* Case selector */}
                <div className="lg:col-span-4 xl:col-span-3" data-reveal>
                  <div
                    role="tablist"
                    aria-label="Before and after cases"
                    aria-orientation="vertical"
                    className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 pb-2 sm:mx-0 sm:px-0 lg:flex-col lg:gap-2 lg:overflow-visible lg:pb-0"
                  >
                    {FEATURED_CASES.map((item, index) => {
                      const isActive = item.id === activeCase.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          role="tab"
                          id={`case-tab-${item.id}`}
                          aria-selected={isActive}
                          aria-controls="case-panel"
                          onClick={() => setActiveCaseId(item.id)}
                          className={cn(
                            "group min-w-[230px] shrink-0 rounded-[1.4rem] border p-4 text-left transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] sm:min-w-[260px] lg:min-w-0 lg:p-5",
                            isActive
                              ? "border-ink bg-ink text-cream shadow-[0_22px_46px_-30px_rgba(30,28,26,0.75)]"
                              : "border-line bg-ivory text-ink hover:-translate-y-0.5 hover:border-ink/20 hover:bg-sand/55",
                          )}
                        >
                          <span className="flex items-center justify-between gap-3">
                            <span
                              className={cn(
                                "eyebrow",
                                isActive ? "text-cream/45" : "text-muted/65",
                              )}
                            >
                              {String(index + 1).padStart(2, "0")}
                            </span>
                            <span
                              className={cn(
                                "grid h-7 w-7 place-items-center rounded-full border transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5",
                                isActive
                                  ? "border-cream/20 text-cream"
                                  : "border-line text-muted",
                              )}
                            >
                              <ArrowUpRight size={12} strokeWidth={1.8} />
                            </span>
                          </span>
                          <span className="mt-4 block font-display text-[1.3rem] font-medium leading-[1.12] tracking-[-0.035em] lg:text-[1.45rem]">
                            {item.title}
                          </span>
                          <span
                            className={cn(
                              "mt-1.5 block text-xs",
                              isActive ? "text-cream/55" : "text-muted",
                            )}
                          >
                            {item.treatmentLabel}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="mt-5 hidden rounded-[1.5rem] border border-line bg-sand/65 p-5 lg:block">
                    <p className="eyebrow text-muted">A note on images</p>
                    <p className="mt-2.5 text-xs leading-[1.7] text-muted">
                      Before and after views are illustrative demo imagery
                      styled from one portrait per patient. They are not
                      clinical outcomes — every real result is individual and
                      reviewed with your doctor.
                    </p>
                  </div>
                </div>

                {/* Active case */}
                <div
                  id="case-panel"
                  role="tabpanel"
                  aria-labelledby={`case-tab-${activeCase.id}`}
                  className="lg:col-span-8 xl:col-span-9"
                  data-reveal
                  style={{ transitionDelay: "80ms" }}
                >
                  <BeforeAfterBox
                    key={activeCase.id}
                    beforeSrc={activeCase.beforeImage}
                    afterSrc={activeCase.afterImage}
                    beforeAlt={`Illustrative before image for ${activeCase.title}`}
                    afterAlt={`Illustrative after image for ${activeCase.title}`}
                    ariaLabel={`Before and after comparison: ${activeCase.title}`}
                  />

                  <div className="mt-5 grid gap-6 rounded-[1.75rem] border border-line bg-ivory p-6 sm:p-7 lg:grid-cols-12 lg:gap-8 lg:p-8">
                    <div className="lg:col-span-7">
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                        <span className="rounded-full border border-line bg-cream px-3 py-1 text-[0.625rem] font-semibold uppercase tracking-[0.14em] text-muted">
                          Illustrative result
                        </span>
                        <span className="text-xs text-muted">
                          {activeCasePatient?.name} ·{" "}
                          {activeCasePatient?.id}
                        </span>
                      </div>
                      <h3 className="mt-4 font-display text-[1.9rem] font-medium leading-[1.04] tracking-[-0.045em] text-ink sm:text-[2.35rem]">
                        {activeCase.title}
                      </h3>
                      <p className="mt-3 max-w-2xl text-sm leading-[1.82] text-muted">
                        {activeCase.summary}
                      </p>
                      <blockquote className="mt-5 border-l border-ink/20 pl-4">
                        <p className="font-display text-[1.08rem] font-medium leading-[1.5] tracking-[-0.02em] text-ink">
                          “{activeCase.quote}”
                        </p>
                        <footer className="mt-1.5 text-[0.625rem] font-semibold uppercase tracking-[0.14em] text-muted">
                          {activeCasePatient?.name} ·{" "}
                          {activeCasePatient?.id}
                        </footer>
                      </blockquote>
                    </div>

                    <dl className="grid content-start gap-4 border-t border-line pt-5 text-sm lg:col-span-5 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
                      {[
                        ["Protocol", activeCase.protocol],
                        ["Timeframe", activeCase.timeframe],
                        ["Focus", activeCase.focus],
                        ["Clinician", activeCaseDoctor?.name ?? "NUV care team"],
                      ].map(([label, value]) => (
                        <div
                          key={label}
                          className="border-b border-line pb-4 last:border-b-0 last:pb-0"
                        >
                          <dt className="eyebrow text-muted/70">{label}</dt>
                          <dd className="mt-2 text-[0.8125rem] leading-[1.65] text-ink">
                            {value}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </div>

                  <p className="mt-4 text-xs leading-relaxed text-muted lg:hidden">
                    Illustrative demo imagery styled from a single portrait per
                    patient — not a clinical outcome. Individual results vary.
                  </p>
                </div>
              </div>
            ) : null}
          </div>
        </section>

        {/* -------------------------------- FAQ -------------------------------- */}
        <section
          id="faq"
          className="scroll-mt-20 border-t border-line bg-ivory py-20 md:py-28 lg:py-32"
        >
          <div className="mx-auto w-full max-w-[1480px] px-5 sm:px-8 lg:px-10">
            <div className="grid gap-10 lg:grid-cols-12 lg:gap-8">
              <div className="lg:col-span-4" data-reveal>
                <p className="eyebrow text-muted">04 — Good to know</p>
                <h2 className="mt-4 font-display text-[2.5rem] font-medium leading-[0.96] tracking-[-0.058em] text-ink sm:text-[3.2rem]">
                  A calm space for
                  <br />
                  <span className="text-muted">good questions.</span>
                </h2>
                <p className="mt-5 max-w-sm text-sm leading-[1.8] text-muted">
                  A few things patients often ask before their first visit. If
                  your question isn’t here, our care team would be glad to
                  talk it through.
                </p>

                <div className="mt-8 rounded-[1.5rem] border border-line bg-cream p-5">
                  <p className="eyebrow text-muted">Talk to the clinic</p>
                  <div className="mt-4 space-y-3.5 text-sm">
                    <a
                      href={`tel:${CLINIC.phone.replace(/[^+\d]/g, "")}`}
                      className="flex items-center gap-3 text-ink transition-colors hover:text-muted"
                    >
                      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-line bg-ivory text-muted">
                        <Phone size={13} strokeWidth={1.8} />
                      </span>
                      {CLINIC.phone}
                    </a>
                    <a
                      href={`mailto:${CLINIC.email}`}
                      className="flex items-center gap-3 break-all text-ink transition-colors hover:text-muted"
                    >
                      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-line bg-ivory text-muted">
                        <Mail size={13} strokeWidth={1.8} />
                      </span>
                      {CLINIC.email}
                    </a>
                    <div className="flex items-start gap-3 text-muted">
                      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-line bg-ivory">
                        <Clock size={13} strokeWidth={1.8} />
                      </span>
                      <span className="pt-1 text-xs leading-relaxed">
                        Mon–Fri 08:00–19:00 · Sat 09:00–15:00
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7 lg:col-start-6" data-reveal>
                {FAQS.map((faq, index) => {
                  const isOpen = openFaq === index;
                  return (
                    <div
                      key={faq.question}
                      className="border-b border-line first:border-t"
                    >
                      <h3>
                        <button
                          type="button"
                          id={`faq-trigger-${index}`}
                          aria-expanded={isOpen}
                          aria-controls={`faq-panel-${index}`}
                          onClick={() => setOpenFaq(isOpen ? null : index)}
                          className="group flex w-full items-start justify-between gap-6 py-6 text-left"
                        >
                          <span className="font-display text-[1.18rem] font-medium leading-[1.35] tracking-[-0.028em] text-ink sm:text-[1.35rem]">
                            {faq.question}
                          </span>
                          <span
                            className={cn(
                              "mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full border transition-all duration-500",
                              isOpen
                                ? "border-ink bg-ink text-cream"
                                : "border-line-dark text-ink group-hover:border-ink",
                            )}
                          >
                            {isOpen ? (
                              <Minus size={14} strokeWidth={1.8} />
                            ) : (
                              <Plus size={14} strokeWidth={1.8} />
                            )}
                          </span>
                        </button>
                      </h3>
                      <div
                        id={`faq-panel-${index}`}
                        role="region"
                        aria-labelledby={`faq-trigger-${index}`}
                        className={cn(
                          "grid transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
                          isOpen
                            ? "grid-rows-[1fr] opacity-100"
                            : "grid-rows-[0fr] opacity-0",
                        )}
                      >
                        <div className="overflow-hidden" inert={!isOpen}>
                          <p className="max-w-2xl pb-6 pr-10 text-sm leading-[1.82] text-muted">
                            {faq.answer}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}

                <div className="mt-7 flex flex-col gap-3 rounded-[1.5rem] bg-sand/70 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                  <div>
                    <p className="text-sm font-semibold tracking-[-0.01em] text-ink">
                      Still deciding? Start with a conversation.
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-muted">
                      A complimentary 20-minute consultation, no obligation.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => openBooking()}
                    className="btn btn-dark btn-sm shrink-0"
                  >
                    Book Consultation
                    <ArrowUpRight size={14} strokeWidth={1.8} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ------------------------------- Footer ------------------------------- */}
        <footer id="visit" className="scroll-mt-20 bg-ink text-cream">
          <div className="mx-auto w-full max-w-[1480px] px-5 pb-8 pt-20 sm:px-8 md:pt-28 lg:px-10">
            <div className="grid gap-12 border-b border-cream/10 pb-14 lg:grid-cols-12 lg:gap-8">
              <div className="lg:col-span-6" data-reveal>
                <p className="eyebrow text-cream/45">
                  Begin with a conversation
                </p>
                <h2 className="mt-5 max-w-2xl font-display text-[2.75rem] font-medium leading-[0.95] tracking-[-0.06em] text-cream sm:text-[3.8rem] lg:text-[4.5rem]">
                  Your skin deserves
                  <br />
                  <span className="text-cream/40">this much thought.</span>
                </h2>
                <div className="mt-8 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => openBooking()}
                    className="btn btn-light"
                  >
                    Book Consultation
                    <ArrowUpRight size={15} strokeWidth={1.8} />
                  </button>
                  <a
                    href={`tel:${CLINIC.phone.replace(/[^+\d]/g, "")}`}
                    className="btn btn-outline-light"
                  >
                    <Phone size={14} strokeWidth={1.8} />
                    {CLINIC.phone}
                  </a>
                </div>
              </div>

              <div className="grid gap-9 sm:grid-cols-2 lg:col-span-5 lg:col-start-8">
                <div>
                  <p className="eyebrow text-cream/40">Visit the clinic</p>
                  <address className="mt-4 not-italic">
                    <p className="flex gap-2.5 text-sm font-medium leading-relaxed text-cream">
                      <MapPin
                        size={15}
                        strokeWidth={1.7}
                        className="mt-1 shrink-0 text-cream/45"
                      />
                      <span>
                        {CLINIC.addressLine1}
                        <br />
                        {CLINIC.addressLine2}
                      </span>
                    </p>
                  </address>
                  <p className="mt-4 pl-[27px] text-sm font-medium text-cream">
                    {CLINIC.phone}
                  </p>
                  <p className="mt-1 pl-[27px] text-sm text-cream/60">
                    {CLINIC.email}
                  </p>
                  <p className="mt-4 pl-[27px] text-xs leading-relaxed text-cream/45">
                    Tram 2 / 8 / 9 — Paradeplatz, 3 minutes on foot.
                  </p>
                </div>

                <div>
                  <p className="eyebrow text-cream/40">Opening hours</p>
                  <dl className="mt-4 space-y-2.5">
                    {CLINIC.hours.map((entry) => (
                      <div
                        key={entry.days}
                        className="flex items-baseline justify-between gap-4 border-b border-cream/10 pb-2.5 text-xs"
                      >
                        <dt className="text-cream/50">{entry.days}</dt>
                        <dd className="text-right font-medium tabular-nums text-cream">
                          {entry.hours}
                        </dd>
                      </div>
                    ))}
                  </dl>
                  <p className="mt-4 text-xs leading-relaxed text-cream/45">
                    Appointments recommended. We reserve same-week slots for
                    urgent skin concerns.
                  </p>
                </div>
              </div>
            </div>

            <div className="grid gap-9 border-b border-cream/10 py-10 md:grid-cols-12">
              <div className="md:col-span-4">
                <p className="eyebrow text-cream/40">Explore</p>
                <nav
                  aria-label="Footer navigation"
                  className="mt-4 flex flex-wrap gap-x-6 gap-y-2.5 text-sm text-cream/70"
                >
                  {NAV_LINKS.map((link) => (
                    <a
                      key={link.href}
                      href={link.href}
                      className="transition-colors hover:text-cream"
                    >
                      {link.label}
                    </a>
                  ))}
                </nav>
              </div>

              <div className="md:col-span-4">
                <p className="eyebrow text-cream/40">Treatments</p>
                <div className="mt-4 flex flex-col items-start gap-2.5 text-sm text-cream/70">
                  {TREATMENTS.map((treatment) => (
                    <button
                      key={treatment.id}
                      type="button"
                      onClick={() => openBooking(treatment.id)}
                      className="text-left transition-colors hover:text-cream"
                    >
                      {treatment.name}
                    </button>
                  ))}
                </div>
              </div>

              <div className="md:col-span-4">
                <p className="eyebrow text-cream/40">A quieter clinic</p>
                <p className="mt-4 max-w-xs text-sm leading-[1.78] text-cream/60">
                  Doctor-led laser, dermatology and aesthetic care in the heart
                  of Zürich. A NUV® Studio clinic.
                </p>
                <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2.5 text-sm">
                  <Link
                    href="/demo"
                    className="link-quiet !text-cream/80 hover:!text-cream"
                  >
                    Clinic demo
                    <ArrowUpRight size={13} strokeWidth={1.8} />
                  </Link>
                  <Link
                    href="/patient/nuv-1042"
                    className="link-quiet !text-cream/80 hover:!text-cream"
                  >
                    Patient portal
                    <ArrowUpRight size={13} strokeWidth={1.8} />
                  </Link>
                </div>
              </div>
            </div>

            <div className="overflow-hidden pt-8">
              <p
                aria-hidden="true"
                className="select-none whitespace-nowrap font-display text-[23vw] font-semibold leading-[0.72] tracking-[-0.075em] text-cream/[0.075] md:text-[19.5vw] lg:text-[18vw]"
              >
                NUV
                <sup className="align-top text-[0.32em] font-medium">®</sup>
              </p>
              <div className="mt-9 flex flex-col gap-2.5 border-t border-cream/10 pt-6 text-[0.6875rem] leading-relaxed text-cream/40 sm:flex-row sm:items-center sm:justify-between">
                <p>
                  © {year} NUV Aesthetics — under NUV® Studio. All rights
                  reserved.
                </p>
                <p>Demo experience · Not for medical use · Zürich</p>
              </div>
            </div>
          </div>
        </footer>
      </main>

      {booking ? (
        <SmartBookingModal
          key={booking.key}
          open={Boolean(booking)}
          onClose={() => setBooking(null)}
          initialTreatmentId={booking.treatmentId}
        />
      ) : null}
    </div>
  );
}
