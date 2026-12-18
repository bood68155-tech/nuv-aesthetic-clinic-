"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Clock,
  MapPin,
  Sparkles,
} from "lucide-react";
import SmartBookingModal from "@/components/booking/SmartBookingModal";
import BeforeAfterBox from "@/components/clinic/BeforeAfterBox";
import ConsentSignature from "@/components/clinic/ConsentSignature";
import PackagesAndStock from "@/components/clinic/PackagesAndStock";
import {
  BEFORE_AFTER_CASES,
  CLINIC,
  SESSION_PACKAGES,
  getCaseByPatient,
  getDoctor,
  getTreatment,
  preTreatmentChecklists,
  type Patient,
  type SessionPackage,
} from "@/data/mockClinicData";
import {
  cn,
  dateForOffset,
  formatFullDate,
  formatLongDate,
  formatShortDate,
} from "@/lib/format";

export default function PatientPortal({ patient }: { patient: Patient }) {
  const [bookingOpen, setBookingOpen] = useState(false);
  const [checkedPrep, setCheckedPrep] = useState<Record<string, boolean>>({});

  const doctor = getDoctor(patient.doctorId);
  const nextTreatment = getTreatment(patient.nextVisit.treatmentId);
  const nextDoctor =
    getDoctor(patient.nextVisit.doctorId) ?? doctor ?? undefined;
  const [patientPackages, setPatientPackages] = useState<SessionPackage[]>(() =>
    SESSION_PACKAGES.filter((item) => item.patientId === patient.id).map(
      (item) => ({ ...item }),
    ),
  );

  useEffect(() => {
    const controller = new AbortController();

    void (async () => {
      try {
        const response = await fetch("/api/clinic", {
          cache: "no-store",
          signal: controller.signal,
        });
        if (!response.ok) return;
        const data = (await response.json()) as {
          sessionPackages?: SessionPackage[];
        };
        if (!Array.isArray(data.sessionPackages)) return;
        setPatientPackages(
          data.sessionPackages.filter((item) => item.patientId === patient.id),
        );
      } catch {
        // Keep the mock packages already in state as a safe fallback.
      }
    })();

    return () => controller.abort();
  }, [patient.id]);
  const remainingSessions = patientPackages.reduce(
    (total, item) =>
      total + Math.max(0, item.sessionsTotal - item.sessionsUsed),
    0,
  );
  const caseItem = getCaseByPatient(patient.id) ?? BEFORE_AFTER_CASES[0];
  const checklist = preTreatmentChecklists[patient.id] ?? [];
  const checkedCount = checklist.filter((item) => checkedPrep[item.id]).length;
  const allPrepared = checklist.length > 0 && checkedCount === checklist.length;

  const visitDate = dateForOffset(patient.nextVisit.dayOffset);
  const isToday = patient.nextVisit.dayOffset === 0;
  const visitDateLabel = isToday ? "Today" : formatLongDate(visitDate);
  const firstName = patient.name.split(" ")[0];

  const openBooking = () => setBookingOpen(true);
  const togglePrep = (id: string) => {
    setCheckedPrep((current) => ({ ...current, [id]: !current[id] }));
  };

  return (
    <div className="min-h-screen bg-cream">
      {/* Top bar */}
      <header className="sticky top-0 z-40 border-b border-line bg-cream/85 backdrop-blur-xl">
        <div className="mx-auto flex h-[4.5rem] w-full max-w-[1400px] items-center justify-between gap-4 px-5 sm:px-8 lg:px-10">
          <Link href="/" className="flex items-center gap-3">
            <span className="font-display text-[1.55rem] font-semibold leading-none tracking-[-0.045em] text-ink">
              NUV
              <sup className="ml-0.5 text-[0.48em] font-medium">®</sup>
            </span>
            <span className="hidden h-4 w-px bg-line-dark sm:block" />
            <span className="hidden text-[0.625rem] font-semibold uppercase tracking-[0.18em] text-muted sm:block">
              Patient care portal
            </span>
          </Link>
          <div className="flex items-center gap-2.5">
            <Link href="/" className="link-quiet hidden sm:inline-flex">
              <ArrowLeft size={13} strokeWidth={1.8} />
              Back to clinic
            </Link>
            <button
              type="button"
              onClick={openBooking}
              className="btn btn-dark btn-sm"
            >
              Book a visit
              <ArrowRight size={14} strokeWidth={1.8} />
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1400px] px-5 pb-20 pt-9 sm:px-8 lg:px-10 lg:pt-14">
        {/* Hero */}
        <section className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:items-stretch lg:gap-10">
          <div className="flex flex-col justify-center py-2">
            <p className="eyebrow text-muted">
              Patient care portal · {patient.id.toUpperCase()}
            </p>
            <h1 className="mt-4 font-display text-[2.9rem] font-medium leading-[0.93] tracking-[-0.045em] text-ink sm:text-[4.2rem] xl:text-[4.9rem]">
              Hello, {firstName}.
              <br />
              <span className="text-muted">Your care, in one calm place.</span>
            </h1>
            <p className="mt-6 max-w-xl text-sm leading-[1.8] text-muted sm:text-[0.9375rem]">
              Your plan, preparation notes, consent and results — gathered
              together so you always know what comes next. If anything feels
              unclear, your care team is only a message away.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={openBooking}
                className="btn btn-dark"
              >
                Book next visit
                <ArrowRight size={15} strokeWidth={1.8} />
              </button>
              <a href="#packages" className="btn btn-outline">
                View active packages
              </a>
            </div>

            <dl className="mt-9 grid max-w-lg grid-cols-3 gap-4 border-t border-line pt-6">
              <div>
                <dt className="text-[0.625rem] font-semibold uppercase tracking-[0.16em] text-muted">
                  Sessions left
                </dt>
                <dd className="mt-2 font-display text-[2rem] font-medium leading-none tracking-[-0.045em] text-ink">
                  {remainingSessions}
                </dd>
              </div>
              <div>
                <dt className="text-[0.625rem] font-semibold uppercase tracking-[0.16em] text-muted">
                  Active plans
                </dt>
                <dd className="mt-2 font-display text-[2rem] font-medium leading-none tracking-[-0.045em] text-ink">
                  {
                    patientPackages.filter(
                      (item) => item.sessionsUsed < item.sessionsTotal,
                    ).length
                  }
                </dd>
              </div>
              <div>
                <dt className="text-[0.625rem] font-semibold uppercase tracking-[0.16em] text-muted">
                  Lead clinician
                </dt>
                <dd className="mt-2.5 text-sm font-semibold leading-tight text-ink">
                  {doctor?.name}
                </dd>
              </div>
            </dl>
          </div>

          <aside className="flex flex-col justify-between overflow-hidden rounded-[2rem] bg-ink p-6 text-cream sm:p-8">
            <div>
              <div className="flex items-center justify-between gap-3">
                <p className="text-[0.625rem] font-semibold uppercase tracking-[0.18em] text-cream/50">
                  Your next visit
                </p>
                <span className="rounded-full border border-cream/15 px-3 py-1 text-[0.625rem] font-medium text-cream/65">
                  {isToday ? "Today" : formatShortDate(visitDate)}
                </span>
              </div>

              <p className="mt-6 font-display text-[2.7rem] font-medium leading-[0.95] tracking-[-0.045em] text-cream sm:text-[3.2rem]">
                {visitDateLabel}
              </p>
              <p className="mt-2 text-sm text-cream/55">
                {formatFullDate(visitDate)}
              </p>

              <div className="mt-7 space-y-4 border-t border-cream/10 pt-6">
                <div className="flex items-start justify-between gap-4">
                  <span className="text-xs text-cream/45">Time</span>
                  <span className="flex items-center gap-2 text-right text-sm font-medium text-cream">
                    <Clock size={14} strokeWidth={1.8} className="text-cream/50" />
                    {patient.nextVisit.time} · {nextTreatment?.duration}
                  </span>
                </div>
                <div className="flex items-start justify-between gap-4">
                  <span className="text-xs text-cream/45">Treatment</span>
                  <span className="max-w-[62%] text-right text-sm font-medium text-cream">
                    {nextTreatment?.name}
                  </span>
                </div>
                <div className="flex items-start justify-between gap-4">
                  <span className="text-xs text-cream/45">Clinician</span>
                  <span className="flex items-center gap-2.5 text-right">
                    {nextDoctor ? (
                      <span className="relative h-8 w-8 overflow-hidden rounded-full border border-cream/15 bg-cream/10">
                        <Image
                          src={nextDoctor.image}
                          alt=""
                          fill
                          sizes="32px"
                          className="object-cover"
                        />
                      </span>
                    ) : null}
                    <span className="text-sm font-medium text-cream">
                      {nextDoctor?.name}
                    </span>
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-8 border-t border-cream/10 pt-5">
              <p className="flex items-start gap-2 text-xs leading-relaxed text-cream/55">
                <MapPin
                  size={14}
                  strokeWidth={1.8}
                  className="mt-0.5 shrink-0 text-cream/40"
                />
                {CLINIC.name} · {CLINIC.addressLine1},{" "}
                {CLINIC.addressLine2}
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={openBooking}
                  className="btn btn-light btn-sm flex-1"
                >
                  Add another visit
                  <ArrowRight size={14} strokeWidth={1.8} />
                </button>
                <a
                  href="#consent"
                  className="btn btn-outline-light btn-sm flex-1"
                >
                  Review consent
                </a>
              </div>
            </div>
          </aside>
        </section>

        {/* Packages + prep checklist */}
        <section id="packages" className="mt-20 scroll-mt-28">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="eyebrow text-muted">Your plan</p>
              <h2 className="mt-3 font-display text-[2.2rem] font-medium leading-[0.98] tracking-[-0.045em] text-ink sm:text-[2.8rem]">
                Active packages &amp; sessions.
              </h2>
            </div>
            <p className="max-w-sm text-sm leading-relaxed text-muted">
              Track what is included, what you have used and what remains.
              Your care team logs each session with you in clinic.
            </p>
          </div>

          <div className="mt-7 grid gap-6 xl:grid-cols-[1.45fr_0.55fr]">
            <PackagesAndStock
              packages={patientPackages}
              showTabs={false}
              initialTab="packages"
            />

            <aside className="flex flex-col rounded-[1.75rem] border border-line bg-sand/70 p-6">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="eyebrow text-muted">Before your visit</p>
                  <h3 className="mt-2 font-display text-[1.7rem] font-medium leading-[1.05] tracking-[-0.045em] text-ink">
                    A little preparation goes a long way.
                  </h3>
                </div>
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-ink/10 bg-ivory text-ink">
                  <Sparkles size={17} strokeWidth={1.7} />
                </span>
              </div>

              <p className="mt-3 text-xs leading-relaxed text-muted">
                For your {nextTreatment?.name.toLowerCase()} appointment
                {isToday ? " today" : ` on ${formatLongDate(visitDate)}`} at{" "}
                {patient.nextVisit.time}. Tick each item as you go.
              </p>

              <ul className="mt-5 space-y-2.5">
                {checklist.map((item) => {
                  const checked = Boolean(checkedPrep[item.id]);
                  return (
                    <li key={item.id}>
                      <label
                        className={cn(
                          "flex cursor-pointer items-start gap-3 rounded-2xl border px-3.5 py-3.5 text-xs leading-[1.65] transition-all duration-300",
                          checked
                            ? "border-ink/15 bg-ivory text-muted"
                            : "border-line bg-ivory/60 text-ink hover:border-ink/20",
                        )}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => togglePrep(item.id)}
                          className="sr-only"
                        />
                        <span
                          className={cn(
                            "mt-0.5 grid h-[18px] w-[18px] shrink-0 place-items-center rounded-md border transition-colors",
                            checked
                              ? "border-ink bg-ink text-cream"
                              : "border-line-dark bg-ivory text-transparent",
                          )}
                          aria-hidden="true"
                        >
                          <Check size={12} strokeWidth={2.4} />
                        </span>
                        <span className={checked ? "line-through decoration-line-dark" : ""}>
                          {item.text}
                        </span>
                      </label>
                    </li>
                  );
                })}
              </ul>

              <div className="mt-auto pt-5">
                <div className="flex items-center justify-between gap-3 text-[0.6875rem] text-muted">
                  <span>
                    {checkedCount} of {checklist.length} ready
                  </span>
                  <span className="tabular-nums">
                    {checklist.length > 0
                      ? Math.round((checkedCount / checklist.length) * 100)
                      : 0}
                    %
                  </span>
                </div>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-ivory">
                  <div
                    className="h-full rounded-full bg-ink transition-all duration-500"
                    style={{
                      width: `${checklist.length > 0 ? (checkedCount / checklist.length) * 100 : 0}%`,
                    }}
                  />
                </div>
                <p
                  className={cn(
                    "mt-3 rounded-2xl border px-3.5 py-3 text-xs leading-relaxed",
                    allPrepared
                      ? "border-sage/20 bg-sage/10 text-sage"
                      : "border-line bg-ivory/70 text-muted",
                  )}
                  role="status"
                >
                  {allPrepared
                    ? "You're all set. Arrive a few minutes early and we'll take care of the rest."
                    : "If you are unsure about a medication or product, call us before your visit."}
                </p>
              </div>
            </aside>
          </div>
        </section>

        {/* Consent */}
        <section id="consent" className="mt-20 scroll-mt-28">
          <div className="grid gap-5 lg:grid-cols-[1fr_auto] lg:items-end">
            <div>
              <p className="eyebrow text-muted">Consent &amp; signatures</p>
              <h2 className="mt-3 max-w-2xl font-display text-[2.2rem] font-medium leading-[0.98] tracking-[-0.045em] text-ink sm:text-[2.8rem]">
                Paperwork, without the paperwork.
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-muted">
              Review and sign your consent for the upcoming treatment before
              you arrive. You can read everything at your own pace and ask
              your clinician anything on the day.
            </p>
          </div>

          <div className="mt-7">
            <ConsentSignature
              patientName={patient.name}
              patientId={patient.id}
              treatmentName={nextTreatment?.name ?? "Treatment"}
              doctorName={nextDoctor?.name ?? "NUV care team"}
            />
          </div>
        </section>

        {/* Before & after */}
        {caseItem ? (
          <section id="results" className="mt-20 scroll-mt-28">
            <div className="grid gap-5 lg:grid-cols-[1fr_auto] lg:items-end">
              <div>
                <p className="eyebrow text-muted">Your progress</p>
                <h2 className="mt-3 max-w-2xl font-display text-[2.2rem] font-medium leading-[0.98] tracking-[-0.045em] text-ink sm:text-[2.8rem]">
                  Progress, in your own time.
                </h2>
              </div>
              <p className="max-w-md text-sm leading-relaxed text-muted">
                Drag the handle to revisit where you started on{" "}
                {caseItem.treatmentLabel.toLowerCase()}. Small, steady changes
                are the ones that last.
              </p>
            </div>

            <div className="mt-7 grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
              <BeforeAfterBox
                beforeSrc={caseItem.beforeImage}
                afterSrc={caseItem.afterImage}
                beforeAlt={`Illustrative before image for ${patient.name}`}
                afterAlt={`Illustrative after image for ${patient.name}`}
                ariaLabel={`Illustrative before and after comparison for ${patient.name}`}
              />

              <article className="flex flex-col rounded-[1.75rem] border border-line bg-ivory p-6 sm:p-7">
                <p className="eyebrow text-muted">Case notes · illustrative</p>
                <h3 className="mt-3 font-display text-[2rem] font-medium leading-[1.02] tracking-[-0.045em] text-ink">
                  {caseItem.title}
                </h3>
                <p className="mt-4 text-sm leading-[1.75] text-muted">
                  {caseItem.summary}
                </p>

                <dl className="mt-6 space-y-3 border-t border-line pt-5 text-sm">
                  <div className="flex items-start justify-between gap-4">
                    <dt className="text-xs text-muted">Protocol</dt>
                    <dd className="max-w-[64%] text-right text-xs font-medium leading-relaxed text-ink">
                      {caseItem.protocol}
                    </dd>
                  </div>
                  <div className="flex items-start justify-between gap-4">
                    <dt className="text-xs text-muted">Timeframe</dt>
                    <dd className="text-right text-xs font-medium text-ink">
                      {caseItem.timeframe}
                    </dd>
                  </div>
                  <div className="flex items-start justify-between gap-4">
                    <dt className="text-xs text-muted">Focus</dt>
                    <dd className="max-w-[64%] text-right text-xs font-medium leading-relaxed text-ink">
                      {caseItem.focus}
                    </dd>
                  </div>
                </dl>

                <blockquote className="mt-6 rounded-2xl border border-line bg-cream px-4 py-4">
                  <p className="font-display text-[1.05rem] font-medium leading-[1.45] tracking-[-0.02em] text-ink">
                    &ldquo;{caseItem.quote}&rdquo;
                  </p>
                  <footer className="mt-2.5 text-[0.625rem] font-semibold uppercase tracking-[0.14em] text-muted">
                    {patient.name} · {patient.id}
                  </footer>
                </blockquote>
              </article>
            </div>

            <p className="mt-4 max-w-3xl text-xs leading-relaxed text-muted">
              Illustrative demo imagery. The before and after views are styled
              from the same portrait to demonstrate the portal interface and do
              not represent a clinical outcome. Individual results always vary
              and are discussed with your doctor before treatment.
            </p>
          </section>
        ) : null}

        {/* Footer */}
        <footer className="mt-20 flex flex-col gap-5 border-t border-line pt-7 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <span className="font-display text-lg font-semibold tracking-[-0.045em] text-ink">
              NUV
              <sup className="ml-0.5 text-[0.5em] font-medium">®</sup>
            </span>
            <span className="text-muted">
              Aesthetics · {CLINIC.addressLine1}, {CLINIC.addressLine2}
            </span>
          </div>
          <p className="max-w-md leading-relaxed sm:text-right">
            Demo patient portal ·{" "}
            <span className="text-ink">{patient.id}</span> · For a real
            appointment, call {CLINIC.phone}.
          </p>
        </footer>
      </main>

      {bookingOpen ? (
        <SmartBookingModal
          open={bookingOpen}
          onClose={() => setBookingOpen(false)}
          initialTreatmentId={patient.nextVisit.treatmentId}
          initialDoctorId={patient.nextVisit.doctorId}
        />
      ) : null}
    </div>
  );
}
