"use client";

import {
  type CSSProperties,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  Phone,
} from "lucide-react";
import SmartBookingModal from "@/components/booking/SmartBookingModal";
import BeforeAfterBox from "@/components/clinic/BeforeAfterBox";
import {
  Reveal,
  RevealLines,
  ScrollWords,
  SmoothScroll,
  setSmoothScrollPaused,
  useScrollProgress,
} from "@/components/site/Motion";
import {
  getFeaturedCases,
  getPatient,
  type TreatmentId,
} from "@/data/mockClinicData";
import {
  fromPrice,
  getClinic,
  getDoctors,
  getFaqs,
  getTreatments,
  localizeCase,
  localizedPatientName,
  type Locale,
} from "@/data/i18n";
import { HOME_COPY, type HomeCopy, type Line } from "@/components/site/homeCopy";
import { cn, formatCHF } from "@/lib/format";
import { PHOTOS, unsplashLoader } from "@/lib/unsplash";


const DISTINCTION_IMAGES = [
  { image: PHOTOS.diagnosis, position: "55% 40%" },
  { image: PHOTOS.lounge, position: "50% 55%" },
  { image: PHOTOS.laserDevice, position: "55% 50%" },
];

const TREATMENT_IMAGES: Record<TreatmentId, { src: string; position: string }> =
  {
    "laser-hair-removal": { src: PHOTOS.laserHair, position: "50% 62%" },
    "skin-rejuvenation-pico": { src: PHOTOS.pico, position: "60% 50%" },
    "dermal-fillers-botox": { src: PHOTOS.injectables, position: "45% 50%" },
    "medical-facials": { src: PHOTOS.facial, position: "40% 50%" },
  };

const BustShowcase = dynamic(() => import("@/components/3d/BustShowcase"), {
  ssr: false,
  loading: () => (
    <div className="h-full w-full rounded-[4px] bg-gold" aria-hidden="true" />
  ),
});

/** Turns copy lines into RevealLines items; "a|b" spreads two words apart. */
function toLines(lines: Line[]) {
  return lines.map((line) => {
    const item =
      line && typeof line === "object" && "content" in line
        ? line
        : { content: line as ReactNode, className: undefined };
    if (typeof item.content === "string" && item.content.includes("|")) {
      const [first, second] = item.content.split("|");
      return {
        ...item,
        content: (
          <span className="flex flex-wrap items-baseline justify-between gap-x-6">
            <span>{first}</span>
            <span>{second}</span>
          </span>
        ),
      };
    }
    return item;
  });
}

const BASE_CASES = getFeaturedCases();

interface BookingRequest {
  treatmentId?: TreatmentId;
  key: number;
}

/* ------------------------------------------------------------------ */

function BrandMark({ className }: { className?: string }) {
  return (
    <span className={cn("flex items-center gap-2.5", className)}>
      <Image
        src="/images/nuv-mark.png"
        alt=""
        width={180}
        height={190}
        priority
        className="h-[34px] w-auto shrink-0"
      />
      <span
        dir="ltr"
        className="font-[family-name:var(--font-sans)] text-[0.72rem] font-medium uppercase leading-[0.95] tracking-[-0.01em]"
      >
        NUV
        <br />
        Aesthetics
      </span>
    </span>
  );
}

function SiteHeader({
  onBook,
  menuOpen,
  setMenuOpen,
  t,
  clinic,
  homeHref,
}: {
  onBook: () => void;
  menuOpen: boolean;
  setMenuOpen: (open: boolean) => void;
  t: HomeCopy;
  clinic: ReturnType<typeof getClinic>;
  homeHref: string;
}) {
  const [solid, setSolid] = useState(false);

  useEffect(() => {
    const update = () => setSolid(window.scrollY > window.innerHeight * 0.72);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 border-b border-ink/80 transition-colors duration-500",
        solid || menuOpen ? "bg-cream" : "bg-transparent",
      )}
    >
      <div className="mx-auto flex h-[4.4rem] w-full max-w-[1600px] items-center justify-between gap-6 px-5 sm:px-8 lg:px-[3.75rem]">
        <Link href={homeHref} aria-label={t.homeLabel} className="text-ink">
          <BrandMark />
        </Link>

        <nav
          aria-label={t.primaryNav}
          className="hidden items-center gap-9 lg:flex"
        >
          {t.nav.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="eyebrow text-ink transition-opacity hover:opacity-55"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-8 lg:flex">
          <Link
            href={t.switchHref}
            hrefLang={t.dir === "rtl" ? "en" : "ar"}
            aria-label={t.switchAria}
            lang={t.dir === "rtl" ? "en" : "ar"}
            className="lang-switch eyebrow text-ink transition-opacity hover:opacity-55"
          >
            {t.switchLabel}
          </Link>
          <Link
            href="/demo"
            className="eyebrow text-ink transition-opacity hover:opacity-55"
          >
            {t.clinicDemo}
          </Link>
          <button
            type="button"
            onClick={onBook}
            className="eyebrow inline-flex items-center gap-1.5 text-ink transition-opacity hover:opacity-55"
          >
            {t.bookAppointment}
            <ArrowUpRight
              size={12}
              strokeWidth={1.6}
              className="rtl:-scale-x-100"
            />
          </button>
        </div>

        <Link
          href={t.switchHref}
          hrefLang={t.dir === "rtl" ? "en" : "ar"}
          aria-label={t.switchAria}
          lang={t.dir === "rtl" ? "en" : "ar"}
          className="lang-switch eyebrow ms-auto text-ink transition-opacity hover:opacity-55 lg:hidden"
        >
          {t.switchLabel}
        </Link>

        <button
          type="button"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          aria-label={menuOpen ? t.closeMenu : t.openMenu}
          className="relative grid h-10 w-10 place-items-center text-ink lg:hidden"
        >
          <span
            className={cn(
              "absolute h-px w-6 bg-current transition-transform duration-500",
              menuOpen ? "rotate-45" : "-translate-y-[3px]",
            )}
          />
          <span
            className={cn(
              "absolute h-px w-6 bg-current transition-transform duration-500",
              menuOpen ? "-rotate-45" : "translate-y-[3px]",
            )}
          />
        </button>
      </div>

      <div
        id="mobile-menu"
        data-lenis-prevent
        inert={!menuOpen}
        className={cn(
          "absolute inset-x-0 top-full h-[calc(100dvh-4.4rem)] overflow-y-auto bg-cream px-5 pb-10 pt-6 transition-[opacity,transform] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] sm:px-8 lg:hidden",
          menuOpen
            ? "translate-y-0 opacity-100"
            : "pointer-events-none -translate-y-3 opacity-0",
        )}
      >
        <nav aria-label={t.mobileNav} className="flex flex-col">
          {t.nav.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setMenuOpen(false)}
              className="border-b border-ink/20 py-4 text-[2.6rem] leading-none tracking-[-0.045em] text-ink"
            >
              {link.label}
            </a>
          ))}
        </nav>
        <div className="mt-8 flex flex-col gap-3">
          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              onBook();
            }}
            className="btn btn-dark w-full"
          >
            {t.bookAppointment}
            <ArrowUpRight
              size={15}
              strokeWidth={1.6}
              className="rtl:-scale-x-100"
            />
          </button>
          <Link
            href="/demo"
            onClick={() => setMenuOpen(false)}
            className="btn btn-outline w-full"
          >
            {t.launchDemo}
            <ArrowRight
              size={15}
              strokeWidth={1.6}
              className="rtl:rotate-180"
            />
          </Link>
        </div>
        <p className="mt-8 text-sm leading-relaxed text-muted">
          {clinic.addressLine1} · {clinic.addressLine2}
          <br />
          <span dir="ltr">{clinic.phone}</span>
        </p>
      </div>
    </header>
  );
}

/** Full-bleed image that opens out of a framed window as you scroll. */
function FocusSection({ t }: { t: HomeCopy }) {
  const ref = useScrollProgress<HTMLElement>("sticky");

  return (
    <section
      ref={ref}
      aria-label={t.focus.aria}
      className="relative h-[230vh] bg-cream"
      style={{ "--progress": 0 } as CSSProperties}
    >
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <div
          className="absolute inset-0 will-change-[clip-path]"
          style={{
            clipPath:
              "inset(calc((1 - min(var(--progress) * 1.6, 1)) * 18%) calc((1 - min(var(--progress) * 1.6, 1)) * 28%) round calc((1 - min(var(--progress) * 1.6, 1)) * 6px))",
          }}
        >
          <Image
            loader={unsplashLoader}
            src={PHOTOS.focus}
            alt={t.focus.alt}
            fill
            sizes="100vw"
            className="object-cover"
            style={{
              objectPosition: "50% 36%",
              transform:
                "scale(calc(1.18 - min(var(--progress) * 1.6, 1) * 0.18))",
            }}
          />
          <div className="absolute inset-0 bg-ink/30" aria-hidden="true" />
        </div>

        {/* Thin frame that stays centred while the image opens around it. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 h-[64%] w-[34%] -translate-x-1/2 -translate-y-1/2 border border-cream/45"
          style={{ opacity: "clamp(0, (var(--progress) - 0.08) * 3, 1)" }}
        />

        <div className="relative mx-auto flex h-full max-w-[1600px] flex-col justify-center px-5 text-cream sm:px-8 lg:px-[3.75rem]"
        >
          <h2
            className="display-section"
            style={{ opacity: "clamp(0, (var(--progress) - 0.12) * 4, 1)" }}
          >
            <span
              className="block"
              style={{
                transform:
                  "translateX(calc((1 - min(var(--progress) * 1.4, 1)) * -12vw))",
              }}
            >
              {t.focus.lines[0]}
            </span>
            <span
              className="block text-end"
              style={{
                transform:
                  "translateX(calc((1 - min(var(--progress) * 1.4, 1)) * 12vw))",
              }}
            >
              {t.focus.lines[1]}
            </span>
            <span
              className="block ps-[18%]"
              style={{
                transform:
                  "translateX(calc((1 - min(var(--progress) * 1.4, 1)) * -8vw))",
              }}
            >
              {t.focus.lines[2]}
            </span>
          </h2>
          <p
            className="mt-10 max-w-md self-end text-[0.95rem] leading-[1.6] text-cream/85"
            style={{ opacity: "calc(max(var(--progress) * 2.4 - 1.1, 0))" }}
          >
            {t.focus.body}
          </p>
        </div>
      </div>
    </section>
  );
}

/** Parallax image that drifts slower than the page. */
function ParallaxImage({
  src,
  alt,
  className,
  sizes,
  position = "50% 50%",
}: {
  src: string;
  alt: string;
  className?: string;
  sizes: string;
  position?: string;
}) {
  const ref = useScrollProgress<HTMLDivElement>("through");
  return (
    <div
      ref={ref}
      className={cn("relative overflow-hidden rounded-[4px] bg-sand", className)}
      style={{ "--progress": 0 } as CSSProperties}
    >
      <Image
        loader={src.startsWith("photo-") ? unsplashLoader : undefined}
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        className="object-cover will-change-transform"
        style={{
          objectPosition: position,
          transform: "translateY(calc((0.5 - var(--progress)) * 12%)) scale(1.16)",
        }}
      />
    </div>
  );
}

/* ------------------------------------------------------------------ */

export default function HomePage({ locale = "en" }: { locale?: Locale }) {
  const t = HOME_COPY[locale];
  const rtl = t.dir === "rtl";
  const TREATMENTS = getTreatments(locale);
  const DOCTORS = getDoctors(locale);
  const FAQS = getFaqs(locale);
  const CLINIC = getClinic(locale);
  const FEATURED_CASES = BASE_CASES.map((item) => localizeCase(item, locale));
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeTreatment, setActiveTreatment] = useState<TreatmentId | null>(
    null,
  );
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [openDistinction, setOpenDistinction] = useState<number | null>(null);
  const [activeCaseId, setActiveCaseId] = useState<string>(
    FEATURED_CASES[0]?.id ?? "",
  );
  const [booking, setBooking] = useState<BookingRequest | null>(null);
  const treatmentPanel = useRef<HTMLDivElement>(null);
  const cardRail = useRef<HTMLDivElement>(null);

  const openBooking = (treatmentId?: TreatmentId) => {
    setBooking({ treatmentId, key: Date.now() });
  };

  useEffect(() => {
    setSmoothScrollPaused(menuOpen || Boolean(booking));
  }, [menuOpen, booking]);

  // Mirror the document for Arabic (scrollbar side, native controls, a11y).
  useEffect(() => {
    const root = document.documentElement;
    const previous = { lang: root.lang, dir: root.dir };
    root.lang = locale;
    root.dir = t.dir;
    return () => {
      root.lang = previous.lang;
      root.dir = previous.dir;
    };
  }, [locale, t.dir]);

  useEffect(() => {
    if (!menuOpen) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [menuOpen]);

  const showTreatment = (id: TreatmentId) => {
    const next = activeTreatment === id ? null : id;
    setActiveTreatment(next);
    if (next) {
      requestAnimationFrame(() =>
        treatmentPanel.current?.scrollIntoView({
          behavior: "smooth",
          block: "nearest",
        }),
      );
    }
  };

  const scrollRail = (direction: 1 | -1) => {
    const rail = cardRail.current;
    if (!rail) return;
    rail.scrollBy({
      left: direction * (rtl ? -1 : 1) * rail.clientWidth * 0.8,
      behavior: "smooth",
    });
  };

  const selectedTreatment = TREATMENTS.find(
    (treatment) => treatment.id === activeTreatment,
  );
  const activeCase =
    FEATURED_CASES.find((item) => item.id === activeCaseId) ??
    FEATURED_CASES[0];
  const activeCasePatient = activeCase ? getPatient(activeCase.patientId) : null;
  const activeCasePatientName = activeCasePatient
    ? localizedPatientName(activeCasePatient.id, activeCasePatient.name, locale)
    : "";
  const activeCaseDoctor = activeCase
    ? DOCTORS.find((doctor) => doctor.id === activeCase.doctorId)
    : null;
  const director = DOCTORS[0];
  const year = new Date().getFullYear();

  return (
    <div
      dir={t.dir}
      lang={locale}
      className="relative min-h-screen overflow-x-clip bg-cream text-ink"
    >
      <SmoothScroll />

      <a
        href="#main"
        className="fixed start-4 top-3 z-[120] -translate-y-24 rounded-full bg-ink px-4 py-2 text-xs font-medium text-cream transition-transform focus:translate-y-0"
      >
        {t.skip}
      </a>

      <SiteHeader
        onBook={() => openBooking()}
        menuOpen={menuOpen}
        setMenuOpen={setMenuOpen}
        t={t}
        clinic={CLINIC}
        homeHref={locale === "ar" ? "/ar" : "/"}
      />

      <main id="main">
        {/* ------------------------------- Hero ------------------------------- */}
        <section className="grain bg-gold relative isolate flex min-h-[100svh] flex-col overflow-hidden pt-[4.4rem]">
          <div className="relative mx-auto flex w-full max-w-[1600px] flex-1 flex-col justify-center px-5 py-16 sm:px-8 lg:px-[3.75rem]">
            <RevealLines
              as="h1"
              immediate
              delay={150}
              stagger={110}
              className="display-hero text-ink"
              lines={[
                { content: t.hero.l1, className: "ps-[16%] sm:ps-[22%]" },
                {
                  content: (
                    <span className="flex flex-wrap items-baseline justify-between gap-x-6">
                      <span>{t.hero.l2a}</span>
                      <span>{t.hero.l2b}</span>
                    </span>
                  ),
                },
                { content: t.hero.l3, className: "text-end" },
                {
                  content: (
                    <span className="hero-sub text-[0.34em] tracking-[-0.03em]">
                      {t.hero.l4}
                    </span>
                  ),
                  className: "ps-[16%] pt-3 sm:ps-[22%]",
                },
              ]}
            />
          </div>

          <div className="relative mx-auto grid w-full max-w-[1600px] gap-6 px-5 pb-8 sm:px-8 md:grid-cols-3 md:items-end lg:px-[3.75rem]">
            <Reveal delay={700}>
              <a
                href="#intro"
                className="eyebrow inline-flex items-center gap-3 text-ink"
              >
                <span className="grid h-9 w-9 place-items-center rounded-full border border-ink/40">
                  <ArrowDown size={14} strokeWidth={1.5} />
                </span>
                {t.hero.scroll}
              </a>
            </Reveal>
            <Reveal delay={800} className="md:text-center">
              <p className="text-sm leading-[1.5] text-ink/80">
                {t.hero.blurb[0]}
                <br className="hidden md:block" /> {t.hero.blurb[1]}
              </p>
            </Reveal>
            <Reveal delay={900} className="flex md:justify-end">
              <button
                type="button"
                onClick={() => openBooking()}
                className="btn btn-dark btn-sm"
              >
                {t.hero.book}
                <ArrowUpRight
                  size={14}
                  strokeWidth={1.6}
                  className="rtl:-scale-x-100"
                />
              </button>
            </Reveal>
          </div>
        </section>

        {/* ------------------------------- Intro ------------------------------ */}
        <section id="intro" className="scroll-mt-20 bg-cream">
          <div className="mx-auto w-full max-w-[1600px] px-5 pb-24 pt-24 sm:px-8 md:pb-32 md:pt-32 lg:px-[3.75rem]">
            <ScrollWords
              className="lead-text max-w-[66rem] text-ink"
              highlight={t.intro.highlight}
              text={t.intro.text}
            />
            <div className="mt-20 h-px w-full bg-ink/50 md:mt-28" />
            <div className="grid gap-8 pt-8 sm:grid-cols-3">
              {t.stats.map(([value, label], index) => (
                <Reveal key={value} delay={index * 120}>
                  <p className="display-title">{value}</p>
                  <p className="mt-2 text-sm text-muted">{label}</p>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* --------------------------- Focus (image) --------------------------- */}
        <FocusSection t={t} />

        {/* ---------------------------- Approach ------------------------------ */}
        <section id="approach" className="scroll-mt-20 bg-cream">
          <div className="mx-auto w-full max-w-[1600px] px-5 py-24 sm:px-8 md:py-36 lg:px-[3.75rem]">
            <RevealLines
              className="display-section text-ink"
              lines={toLines(t.approachLines)}
            />

            <div className="mt-16 grid gap-3 md:mt-24 md:grid-cols-3 md:gap-4">
              {t.distinctions.map((copy, index) => {
                const item = { ...DISTINCTION_IMAGES[index], ...copy };
                const open = openDistinction === index;
                return (
                  <Reveal key={item.title} delay={index * 110}>
                    <button
                      type="button"
                      aria-expanded={open}
                      onClick={() => setOpenDistinction(open ? null : index)}
                      className="group flex h-full w-full flex-col overflow-hidden rounded-[4px] bg-sand/70 text-start transition-colors duration-500 hover:bg-sand"
                    >
                      <span className="relative block aspect-[4/3] w-full overflow-hidden">
                        <Image
                          loader={unsplashLoader}
                          src={item.image}
                          alt=""
                          fill
                          sizes="(min-width: 768px) 33vw, 100vw"
                          className="object-cover transition-transform duration-[1.4s] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.05]"
                          style={{ objectPosition: item.position }}
                        />
                        <span
                          aria-hidden="true"
                          className="absolute inset-0 bg-gradient-to-b from-ink/25 via-transparent to-transparent"
                        />
                        <span className="absolute start-5 top-5 grid h-10 w-10 place-items-center rounded-full bg-cream/90 md:start-6 md:top-6">
                          <span
                            className="plus-mark !h-4 !w-4 text-ink"
                            data-open={open}
                          />
                        </span>
                        <span className="eyebrow absolute end-5 top-6 text-cream md:end-6 md:top-7">
                          0{index + 1}
                        </span>
                      </span>
                      <span className="flex flex-1 flex-col justify-end p-7 md:p-8">
                        <span className="display-title block !text-[1.6rem] md:!text-[1.75rem]">
                          {item.title}
                        </span>
                        <span
                          className={cn(
                            "grid transition-[grid-template-rows,opacity] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]",
                            open
                              ? "grid-rows-[1fr] opacity-100"
                              : "grid-rows-[0fr] opacity-0 md:group-hover:grid-rows-[1fr] md:group-hover:opacity-100",
                          )}
                        >
                          <span className="overflow-hidden">
                            <span className="block pt-4 text-[0.92rem] leading-[1.6] text-muted">
                              {item.body}
                            </span>
                          </span>
                        </span>
                      </span>
                    </button>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>

        {/* ---------------------------- Treatments ---------------------------- */}
        <section id="treatments" className="scroll-mt-20 bg-cream">
          <div className="mx-auto w-full max-w-[1600px] px-5 pb-24 sm:px-8 md:pb-36 lg:px-[3.75rem]">
            <div className="flex items-end justify-between gap-6">
              <RevealLines
                className="display-title text-ink"
                lines={[t.treatmentsTitle]}
              />
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  aria-label={t.prev}
                  onClick={() => scrollRail(-1)}
                  className="circle-link"
                >
                  <span className="circle">
                    <ArrowLeft
                      size={14}
                      strokeWidth={1.5}
                      className="rtl:rotate-180"
                    />
                  </span>
                </button>
                <button
                  type="button"
                  aria-label={t.next}
                  onClick={() => scrollRail(1)}
                  className="circle-link"
                >
                  <span className="circle">
                    <ArrowRight
                      size={14}
                      strokeWidth={1.5}
                      className="rtl:rotate-180"
                    />
                  </span>
                </button>
              </div>
            </div>

            <div
              ref={cardRail}
              className="no-scrollbar -mx-5 mt-8 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-2 sm:-mx-8 sm:px-8 md:gap-4 lg:mx-0 lg:grid lg:grid-cols-4 lg:overflow-visible lg:px-0"
            >
              {TREATMENTS.map((treatment, index) => {
                const image = TREATMENT_IMAGES[treatment.id];
                const active = activeTreatment === treatment.id;
                return (
                  <Reveal
                    key={treatment.id}
                    as="article"
                    delay={index * 100}
                    className="w-[78vw] shrink-0 snap-start sm:w-[46vw] lg:w-auto"
                  >
                    <button
                      type="button"
                      aria-expanded={active}
                      aria-controls="treatment-detail"
                      onClick={() => showTreatment(treatment.id)}
                      className={cn(
                        "group flex h-full w-full flex-col overflow-hidden rounded-[4px] bg-sand/70 text-start transition-colors duration-500 hover:bg-sand",
                        active && "bg-sand ring-1 ring-ink/70",
                      )}
                    >
                      <span className="relative block aspect-[4/3.4] overflow-hidden">
                        <Image
                          loader={unsplashLoader}
                          src={image.src}
                          alt=""
                          fill
                          sizes="(min-width: 1024px) 25vw, 78vw"
                          className="object-cover transition-transform duration-[1.4s] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.05]"
                          style={{ objectPosition: image.position }}
                        />
                      </span>
                      <span className="flex flex-1 flex-col justify-between gap-8 p-6 md:p-7">
                        <span>
                          <span className="eyebrow text-muted">
                            {treatment.category} ·{" "}
                            {fromPrice(locale, formatCHF(treatment.fromPrice))}
                          </span>
                          <span className="display-title mt-3 block !text-[1.85rem] md:!text-[2.1rem]">
                            {treatment.name}
                          </span>
                        </span>
                        <span className="circle-link">
                          <span className="circle">
                            <ArrowRight
                              size={14}
                              strokeWidth={1.5}
                              className={cn(
                                "transition-transform duration-500 rtl:rotate-180",
                                active && "rotate-90 rtl:rotate-90",
                              )}
                            />
                          </span>
                          {active ? t.hide : t.learn}
                        </span>
                      </span>
                    </button>
                  </Reveal>
                );
              })}
            </div>

            {/* Detail panel for the selected treatment */}
            <div
              id="treatment-detail"
              ref={treatmentPanel}
              className={cn(
                "grid scroll-mt-24 transition-[grid-template-rows,opacity] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]",
                selectedTreatment
                  ? "grid-rows-[1fr] opacity-100"
                  : "grid-rows-[0fr] opacity-0",
              )}
            >
              <div className="overflow-hidden" inert={!selectedTreatment}>
                {selectedTreatment ? (
                  <div className="mt-4 grid gap-10 rounded-[4px] bg-ivory p-6 sm:p-8 lg:grid-cols-12 lg:gap-12 lg:p-12">
                    <div className="lg:col-span-7">
                      <p className="eyebrow text-muted">
                        {selectedTreatment.category} ·{" "}
                        {selectedTreatment.duration}
                      </p>
                      <h3 className="display-card mt-4">
                        {selectedTreatment.name}
                      </h3>
                      <p className="mt-6 max-w-2xl text-[1rem] leading-[1.7] text-ink/80">
                        {selectedTreatment.description}
                      </p>
                      <div className="mt-10 grid gap-10 sm:grid-cols-2">
                        <div>
                          <p className="eyebrow text-muted">{t.included}</p>
                          <ul className="mt-4 space-y-3 border-t border-ink/20 pt-4">
                            {selectedTreatment.includes.map((item) => (
                              <li
                                key={item}
                                className="flex items-start gap-2.5 text-sm leading-[1.6]"
                              >
                                <Check
                                  size={14}
                                  strokeWidth={1.6}
                                  className="mt-0.5 shrink-0 text-bronze"
                                  aria-hidden="true"
                                />
                                {item}
                              </li>
                            ))}
                          </ul>
                        </div>
                        <div>
                          <p className="eyebrow text-muted">{t.beforeVisit}</p>
                          <ol className="mt-4 space-y-3 border-t border-ink/20 pt-4">
                            {selectedTreatment.preCare.map((item, index) => (
                              <li
                                key={item}
                                className="flex gap-3 text-sm leading-[1.6] text-ink/80"
                              >
                                <span className="tabular-nums text-muted">
                                  0{index + 1}
                                </span>
                                <span>{item}</span>
                              </li>
                            ))}
                          </ol>
                        </div>
                      </div>
                    </div>

                    <div className="lg:col-span-4 lg:col-start-9">
                      <div className="flex h-full flex-col rounded-[4px] border border-ink/15 bg-cream p-6 md:p-7">
                        <p className="eyebrow text-muted">{t.atGlance}</p>
                        <p className="mt-3 text-[1.35rem] leading-[1.25] tracking-[-0.03em]">
                          {selectedTreatment.recommended}
                        </p>
                        <dl className="mt-6 space-y-3 border-t border-ink/20 pt-4 text-sm">
                          {[
                            [t.session, selectedTreatment.duration],
                            [
                              t.single,
                              fromPrice(
                                locale,
                                formatCHF(selectedTreatment.fromPrice),
                              ),
                            ],
                            [
                              t.pkg,
                              formatCHF(selectedTreatment.packagePrice),
                            ],
                          ].map(([label, value]) => (
                            <div
                              key={label}
                              className="flex items-baseline justify-between gap-4"
                            >
                              <dt className="text-muted">{label}</dt>
                              <dd className="tabular-nums">{value}</dd>
                            </div>
                          ))}
                        </dl>
                        <p className="mt-4 text-xs leading-[1.65] text-muted">
                          {selectedTreatment.packageLabel} ·{" "}
                          {selectedTreatment.priceNote}. {t.idealFor}{" "}
                          {rtl
                            ? selectedTreatment.idealFor
                            : selectedTreatment.idealFor.toLowerCase()}
                          .
                        </p>
                        <div className="mt-auto pt-8">
                          <button
                            type="button"
                            onClick={() => openBooking(selectedTreatment.id)}
                            className="btn btn-dark w-full"
                          >
                            {t.bookThis}
                            <ArrowUpRight
                              size={15}
                              strokeWidth={1.6}
                              className="rtl:-scale-x-100"
                            />
                          </button>
                          <p className="mt-2.5 text-center text-[0.6875rem] text-muted">
                            {t.freeConsult}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : null}
              </div>
            </div>

            <p className="mt-6 max-w-2xl text-xs leading-relaxed text-muted">
              {t.priceNote}
            </p>
          </div>
        </section>

        {/* ----------------------------- Statement ---------------------------- */}
        <section className="bg-cream">
          <div className="mx-auto w-full max-w-[1600px] px-5 pb-24 sm:px-8 md:pb-36 lg:px-[3.75rem]">
            <div className="h-px w-full bg-ink/50" />
            <div className="grid gap-12 pt-20 md:pt-28 lg:grid-cols-12 lg:gap-10">
              <div className="lg:col-span-7">
                <RevealLines
                  className="display-section text-ink"
                  lines={toLines(t.statementLines)}
                />
                <Reveal delay={200} className="mt-12 max-w-lg">
                  <p className="text-[1.05rem] leading-[1.65] text-ink/80">
                    {t.statementBody}
                  </p>
                  <div className="mt-8 flex items-center gap-4 border-t border-ink/20 pt-6">
                    <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-full bg-sand">
                      <Image
                        src={director.image}
                        alt=""
                        fill
                        sizes="56px"
                        className="object-cover"
                      />
                    </span>
                    <div>
                      <p className="text-[1.15rem] leading-tight tracking-[-0.03em]">
                        {director.name}
                      </p>
                      <p className="mt-1 text-xs text-muted">
                        {director.role} · {director.credentials}
                      </p>
                    </div>
                  </div>
                </Reveal>
              </div>
              <div className="lg:col-span-5">
                <ParallaxImage
                  src={PHOTOS.serum}
                  alt={t.serumAlt}
                  sizes="(min-width: 1024px) 40vw, 100vw"
                  className="aspect-[4/5] w-full"
                />
              </div>
            </div>
          </div>
        </section>

        {/* ------------------------------ Results ------------------------------ */}
        <section id="results" className="scroll-mt-20 bg-ivory">
          <div className="mx-auto w-full max-w-[1600px] px-5 py-24 sm:px-8 md:py-36 lg:px-[3.75rem]">
            <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
              <RevealLines
                className="display-section text-ink lg:col-span-8"
                lines={toLines(t.resultsLines)}
              />
              <Reveal delay={150} className="lg:col-span-3 lg:col-start-10">
                <p className="text-[0.95rem] leading-[1.65] text-ink/75">
                  {t.resultsIntro}
                </p>
              </Reveal>
            </div>

            {activeCase ? (
              <div className="mt-16 grid gap-4 md:mt-20 lg:grid-cols-12 lg:gap-6">
                <div className="min-w-0 lg:col-span-4 xl:col-span-3">
                  <div
                    role="tablist"
                    aria-label={t.casesAria}
                    aria-orientation="vertical"
                    className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 pb-2 sm:mx-0 sm:px-0 lg:flex-col lg:overflow-visible lg:pb-0"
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
                            "group min-w-[230px] shrink-0 rounded-[4px] p-5 text-start transition-colors duration-500 lg:min-w-0",
                            isActive
                              ? "bg-ink text-cream"
                              : "bg-sand/70 text-ink hover:bg-sand",
                          )}
                        >
                          <span
                            className={cn(
                              "eyebrow",
                              isActive ? "text-cream/50" : "text-muted",
                            )}
                          >
                            {t.caseLabel} {String(index + 1).padStart(2, "0")}
                          </span>
                          <span className="mt-3 block text-[1.3rem] leading-[1.12] tracking-[-0.035em]">
                            {item.title}
                          </span>
                          <span
                            className={cn(
                              "mt-1.5 block text-xs",
                              isActive ? "text-cream/60" : "text-muted",
                            )}
                          >
                            {item.treatmentLabel}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  <p className="mt-5 hidden text-xs leading-[1.7] text-muted lg:block">
                    {t.imagesNote}
                  </p>
                </div>

                <div
                  id="case-panel"
                  role="tabpanel"
                  aria-labelledby={`case-tab-${activeCase.id}`}
                  className="min-w-0 lg:col-span-8 xl:col-span-9"
                >
                  <BeforeAfterBox
                    key={activeCase.id}
                    beforeSrc={activeCase.beforeImage}
                    afterSrc={activeCase.afterImage}
                    beforeAlt={`${t.compare.beforeAlt} ${activeCase.title}`}
                    afterAlt={`${t.compare.afterAlt} ${activeCase.title}`}
                    ariaLabel={`${t.compare.aria} ${activeCase.title}`}
                    beforeLabel={t.compare.before}
                    afterLabel={t.compare.after}
                    dragLabel={t.compare.drag}
                  />

                  <div className="mt-4 grid gap-8 rounded-[4px] bg-sand/60 p-6 sm:p-8 lg:grid-cols-12">
                    <div className="lg:col-span-7">
                      <p className="eyebrow text-muted">
                        {t.illustrative} · {activeCasePatientName}
                      </p>
                      <h3 className="display-title mt-3">{activeCase.title}</h3>
                      <p className="mt-4 max-w-2xl text-sm leading-[1.75] text-ink/75">
                        {activeCase.summary}
                      </p>
                      <blockquote className="mt-6 border-s border-ink/30 ps-4">
                        <p className="text-[1.1rem] leading-[1.45] tracking-[-0.02em]">
                          {rtl ? `«${activeCase.quote}»` : `“${activeCase.quote}”`}
                        </p>
                      </blockquote>
                    </div>
                    <dl className="grid content-start gap-4 border-t border-ink/20 pt-5 text-sm lg:col-span-5 lg:border-s lg:border-t-0 lg:ps-8 lg:pt-0">
                      {[
                        [t.caseFields[0], activeCase.protocol],
                        [t.caseFields[1], activeCase.timeframe],
                        [t.caseFields[2], activeCase.focus],
                        [t.caseFields[3], activeCaseDoctor?.name ?? t.careTeam],
                      ].map(([label, value]) => (
                        <div
                          key={label}
                          className="border-b border-ink/15 pb-4 last:border-b-0 last:pb-0"
                        >
                          <dt className="eyebrow text-muted">{label}</dt>
                          <dd className="mt-1.5 leading-[1.6]">{value}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                  <p className="mt-4 text-xs leading-relaxed text-muted lg:hidden">
                    {t.imagesNoteShort}
                  </p>
                </div>
              </div>
            ) : null}
          </div>
        </section>

        {/* ------------------------------ 3D Studio ---------------------------- */}
        <section id="studio" className="scroll-mt-20 bg-cream">
          <div className="mx-auto grid w-full max-w-[1600px] gap-12 px-5 py-24 sm:px-8 md:py-36 lg:grid-cols-12 lg:items-center lg:gap-10 lg:px-[3.75rem]">
            <div className="lg:col-span-6">
              <RevealLines
                className="display-section text-ink"
                lines={toLines(t.studioLines)}
              />
              <Reveal delay={200} className="mt-10 max-w-md">
                <p className="text-[1rem] leading-[1.65] text-ink/80">
                  {t.studioBody}
                </p>
                <button
                  type="button"
                  onClick={() => openBooking()}
                  className="circle-link mt-8"
                >
                  <span className="circle">
                    <ArrowRight
                      size={14}
                      strokeWidth={1.5}
                      className="rtl:rotate-180"
                    />
                  </span>
                  {t.studioCta}
                </button>
              </Reveal>
            </div>
            <Reveal delay={150} className="lg:col-span-5 lg:col-start-8">
              <div className="relative aspect-[4/5] w-full">
                <BustShowcase className="h-full w-full" labels={t.showcase} />
                <span className="eyebrow pointer-events-none absolute start-5 top-5 rounded-full bg-cream/85 px-3 py-1.5 text-ink">
                  {t.interactive}
                </span>
              </div>
            </Reveal>
          </div>
        </section>

        {/* -------------------------------- FAQ -------------------------------- */}
        <section id="faq" className="scroll-mt-20 bg-cream">
          <div className="mx-auto grid w-full max-w-[1600px] gap-12 px-5 pb-24 sm:px-8 md:pb-36 lg:grid-cols-12 lg:gap-10 lg:px-[3.75rem]">
            <div className="lg:col-span-4">
              <RevealLines
                className="display-title text-ink"
                lines={[t.faqTitle]}
              />
              <Reveal delay={120}>
                <p className="mt-5 max-w-sm text-sm leading-[1.7] text-muted">
                  {t.faqIntro}
                </p>
                <a
                  href={`tel:${CLINIC.phone.replace(/[^+\d]/g, "")}`}
                  className="circle-link mt-7"
                >
                  <span className="circle">
                    <Phone size={13} strokeWidth={1.5} />
                  </span>
                  <span dir="ltr">{CLINIC.phone}</span>
                </a>
              </Reveal>
            </div>

            <div className="lg:col-span-7 lg:col-start-6">
              {FAQS.map((faq, index) => {
                const isOpen = openFaq === index;
                return (
                  <div
                    key={faq.question}
                    className="border-b border-ink/30 first:border-t"
                  >
                    <h3>
                      <button
                        type="button"
                        id={`faq-trigger-${index}`}
                        aria-expanded={isOpen}
                        aria-controls={`faq-panel-${index}`}
                        onClick={() => setOpenFaq(isOpen ? null : index)}
                        className="flex w-full items-start justify-between gap-6 py-6 text-start"
                      >
                        <span className="text-[1.25rem] leading-[1.3] tracking-[-0.03em] sm:text-[1.45rem]">
                          {faq.question}
                        </span>
                        <span
                          className="plus-mark mt-1 !h-5 !w-5 shrink-0"
                          data-open={isOpen}
                        />
                      </button>
                    </h3>
                    <div
                      id={`faq-panel-${index}`}
                      role="region"
                      aria-labelledby={`faq-trigger-${index}`}
                      className={cn(
                        "grid transition-[grid-template-rows,opacity] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]",
                        isOpen
                          ? "grid-rows-[1fr] opacity-100"
                          : "grid-rows-[0fr] opacity-0",
                      )}
                    >
                      <div className="overflow-hidden" inert={!isOpen}>
                        <p className="max-w-2xl pb-7 pe-10 text-[0.95rem] leading-[1.7] text-ink/75">
                          {faq.answer}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ------------------------------ Closing ------------------------------ */}
        <section className="bg-cream">
          <div className="mx-auto w-full max-w-[1600px] px-5 pb-24 sm:px-8 md:pb-32 lg:px-[3.75rem]">
            <div className="flex flex-col gap-8 rounded-[4px] bg-sand/70 p-8 md:flex-row md:items-end md:justify-between md:p-14">
              <div>
                <p className="eyebrow text-muted">{t.readyEyebrow}</p>
                <RevealLines
                  className="closing-title mt-4 text-[clamp(2.4rem,4.6vw,4rem)] leading-[0.95] tracking-[-0.045em]"
                  lines={toLines(t.closingLines)}
                />
              </div>
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => openBooking()}
                  className="btn btn-dark"
                >
                  {t.bookAppointment}
                  <ArrowUpRight
                    size={15}
                    strokeWidth={1.6}
                    className="rtl:-scale-x-100"
                  />
                </button>
                <Link href="/demo" className="btn btn-outline">
                  {t.clinicDemo}
                  <ArrowRight
                    size={15}
                    strokeWidth={1.6}
                    className="rtl:rotate-180"
                  />
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* -------------------------------- Footer -------------------------------- */}
      <footer className="relative bg-cream">
        <div
          aria-hidden="true"
          className="bg-gold h-24 md:h-40"
          style={{
            clipPath: rtl
              ? "polygon(0 0, 100% 100%, 0 100%)"
              : "polygon(0 100%, 100% 0, 100% 100%)",
          }}
        />
        <div className="grain bg-gold relative -mt-px">
          <div className="mx-auto w-full max-w-[1600px] px-5 pb-8 pt-10 sm:px-8 lg:px-[3.75rem]">
            <div className="grid gap-10 pb-16 md:grid-cols-12 md:gap-8">
              <div className="md:col-span-4">
                <BrandMark />
                <p className="mt-6 max-w-[16rem] text-xs leading-[1.6] text-ink/80">
                  {t.footerCopyright(year)}
                </p>
              </div>
              <nav aria-label={t.footerPages} className="md:col-span-2">
                <p className="eyebrow">{t.footerPages}</p>
                <ul className="mt-5 space-y-2 text-xs">
                  {t.nav.map((link) => (
                    <li key={link.href}>
                      <a
                        href={link.href}
                        className="transition-opacity hover:opacity-60"
                      >
                        {link.label}
                      </a>
                    </li>
                  ))}
                  <li>
                    <Link
                      href="/patient/nuv-1042"
                      className="transition-opacity hover:opacity-60"
                    >
                      {t.patientPortal}
                    </Link>
                  </li>
                  <li>
                    <Link
                      href={t.switchHref}
                      hrefLang={rtl ? "en" : "ar"}
                      className="transition-opacity hover:opacity-60"
                    >
                      {rtl ? "English" : "العربية"}
                    </Link>
                  </li>
                </ul>
              </nav>
              <div className="md:col-span-3">
                <p className="eyebrow">{t.footerHours}</p>
                <dl className="mt-5 space-y-2 text-xs">
                  {CLINIC.hours.map((entry) => (
                    <div key={entry.days} className="flex gap-6">
                      <dt className="w-28 shrink-0 text-ink/70">
                        {entry.days}
                      </dt>
                      <dd className="tabular-nums">{entry.hours}</dd>
                    </div>
                  ))}
                </dl>
              </div>
              <div className="md:col-span-3">
                <p className="eyebrow">{t.footerContact}</p>
                <address className="mt-5 space-y-2 text-xs not-italic leading-[1.6]">
                  <p>
                    {CLINIC.name}
                    <br />
                    {CLINIC.addressLine1}
                    <br />
                    {CLINIC.addressLine2}
                  </p>
                  <p>
                    <a
                      href={`tel:${CLINIC.phone.replace(/[^+\d]/g, "")}`}
                      className="transition-opacity hover:opacity-60"
                      dir="ltr"
                    >
                      {CLINIC.phone}
                    </a>
                    <br />
                    <a
                      href={`mailto:${CLINIC.email}`}
                      className="transition-opacity hover:opacity-60"
                    >
                      {CLINIC.email}
                    </a>
                  </p>
                </address>
              </div>
            </div>
            <div className="flex flex-col gap-2 border-t border-ink/60 pt-5 text-[0.6875rem] uppercase sm:flex-row sm:items-center sm:justify-between">
              <p>{t.footerLeft}</p>
              <p>{t.footerRight}</p>
            </div>
          </div>
        </div>
      </footer>

      {booking ? (
        <SmartBookingModal
          key={booking.key}
          open={Boolean(booking)}
          onClose={() => setBooking(null)}
          initialTreatmentId={booking.treatmentId}
          locale={locale}
        />
      ) : null}
    </div>
  );
}
