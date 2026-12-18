"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
} from "react";
import Image from "next/image";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  CheckCircle2,
  Clock,
  Download,
  LoaderCircle,
  MapPin,
  ShieldCheck,
  X,
} from "lucide-react";
import {
  CLINIC,
  DOCTORS,
  TREATMENTS,
  getDoctor,
  getTreatment,
  type DoctorId,
  type TreatmentId,
} from "@/data/mockClinicData";
import {
  cn,
  formatCHF,
  getUpcomingDays,
  initials,
  type BookingDay,
} from "@/lib/format";

type BookingStep = "details" | "prepare" | "confirmed";

interface FieldErrors {
  name?: string;
  email?: string;
  phone?: string;
  prep?: string;
  time?: string;
}

export interface BookingConfirmation {
  reference: string;
  treatmentId: TreatmentId;
  doctorId: DoctorId;
  dateLabel: string;
  time: string;
}

export interface SmartBookingModalProps {
  open: boolean;
  onClose: () => void;
  initialTreatmentId?: TreatmentId;
  initialDoctorId?: DoctorId;
  onConfirmed?: (booking: BookingConfirmation) => void;
}

const STEP_LABELS: { id: BookingStep; label: string }[] = [
  { id: "details", label: "Care & time" },
  { id: "prepare", label: "Details & prep" },
  { id: "confirmed", label: "Confirmed" },
];

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function SummaryCard({
  treatment,
  doctor,
  day,
  time,
}: {
  treatment: (typeof TREATMENTS)[number];
  doctor: (typeof DOCTORS)[number];
  day: BookingDay | undefined;
  time: string;
}) {
  return (
    <aside className="hidden overflow-hidden rounded-[1.75rem] bg-ink text-cream lg:flex lg:flex-col">
      <div className="flex items-center justify-between border-b border-white/10 px-6 py-5">
        <span className="font-display text-lg font-semibold tracking-[-0.045em]">
          NUV<sup className="ml-0.5 text-[0.55em] font-medium">®</sup>
        </span>
        <span className="text-[0.625rem] font-semibold uppercase tracking-[0.18em] text-cream/50">
          Visit summary
        </span>
      </div>

      <div className="flex flex-1 flex-col px-6 py-6">
        <p className="text-[0.625rem] font-semibold uppercase tracking-[0.18em] text-cream/45">
          Your consultation
        </p>
        <h3 className="mt-3 font-display text-[2rem] font-medium leading-[1.02] tracking-[-0.045em]">
          {treatment.name}
        </h3>
        <p className="mt-3 text-[0.8125rem] leading-relaxed text-cream/60">
          {treatment.tagline}
        </p>

        <div className="mt-7 space-y-4 border-t border-white/10 pt-6">
          <div className="flex items-start justify-between gap-4">
            <span className="text-xs text-cream/45">Clinician</span>
            <div className="flex items-center gap-2.5 text-right">
              <span className="relative h-8 w-8 overflow-hidden rounded-full border border-cream/15 bg-cream/10">
                <Image
                  src={doctor.image}
                  alt=""
                  fill
                  sizes="32px"
                  className="object-cover"
                />
              </span>
              <div>
                <p className="text-xs font-medium text-cream">{doctor.name}</p>
                <p className="mt-0.5 text-[0.625rem] text-cream/45">
                  {doctor.role}
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-start justify-between gap-4">
            <span className="text-xs text-cream/45">Date</span>
            <p className="text-right text-xs font-medium text-cream">
              {day ? `${day.weekday}, ${day.day} ${day.monthLong}` : "—"}
            </p>
          </div>

          <div className="flex items-start justify-between gap-4">
            <span className="text-xs text-cream/45">Time</span>
            <p
              className={cn(
                "text-xs font-medium",
                time ? "text-cream" : "text-cream/35",
              )}
            >
              {time ? `${time} · ${treatment.duration}` : "Select a time"}
            </p>
          </div>

          <div className="flex items-start justify-between gap-4">
            <span className="text-xs text-cream/45">Location</span>
            <p className="text-right text-xs font-medium text-cream">
              {CLINIC.addressLine1}
              <br />
              <span className="font-normal text-cream/50">
                {CLINIC.addressLine2}
              </span>
            </p>
          </div>
        </div>

        <div className="mt-auto pt-8">
          <div className="rounded-2xl border border-white/10 bg-white/[0.045] p-4">
            <div className="flex items-center justify-between gap-3 text-xs">
              <span className="text-cream/55">Consultation</span>
              <span className="font-medium text-cream">Complimentary</span>
            </div>
            <div className="mt-2.5 flex items-center justify-between gap-3 text-xs">
              <span className="text-cream/55">Treatment</span>
              <span className="font-medium text-cream">
                from {formatCHF(treatment.fromPrice)}
              </span>
            </div>
            <div className="mt-2.5 flex items-center justify-between gap-3 border-t border-white/10 pt-2.5 text-xs">
              <span className="text-cream/55">Package option</span>
              <span className="text-right font-medium text-cream">
                {treatment.packageSessions} sessions ·{" "}
                {formatCHF(treatment.packagePrice)}
              </span>
            </div>
          </div>
          <p className="mt-3 text-[0.6875rem] leading-relaxed text-cream/40">
            No payment is taken today. Your final plan and quote are confirmed
            at consultation.
          </p>
        </div>
      </div>
    </aside>
  );
}

export default function SmartBookingModal({
  open,
  onClose,
  initialTreatmentId,
  initialDoctorId,
  onConfirmed,
}: SmartBookingModalProps) {
  const fallbackTreatment =
    getTreatment(initialTreatmentId ?? "") ?? TREATMENTS[0];
  const fallbackDoctor =
    (initialDoctorId &&
    fallbackTreatment.doctorIds.includes(initialDoctorId)
      ? getDoctor(initialDoctorId)
      : undefined) ??
    getDoctor(fallbackTreatment.doctorIds[0]) ??
    DOCTORS[0];

  const days = useMemo(() => getUpcomingDays(6), []);

  const [step, setStep] = useState<BookingStep>("details");
  const [treatmentId, setTreatmentId] = useState<TreatmentId>(
    fallbackTreatment.id,
  );
  const [doctorId, setDoctorId] = useState<DoctorId>(fallbackDoctor.id);
  const [dayKey, setDayKey] = useState<string | null>(null);
  const [selectedTime, setSelectedTime] = useState("");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [prepAcknowledged, setPrepAcknowledged] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [reference, setReference] = useState("");

  const dialogRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose);

  const treatment = getTreatment(treatmentId) ?? TREATMENTS[0];
  const eligibleDoctors = useMemo(
    () => DOCTORS.filter((doctor) => treatment.doctorIds.includes(doctor.id)),
    [treatment.doctorIds],
  );
  const doctor = getDoctor(doctorId) ?? eligibleDoctors[0] ?? DOCTORS[0];
  const selectedDay = days.find((day) => day.key === dayKey) ?? days[0];
  const stepIndex = STEP_LABELS.findIndex((item) => item.id === step);

  useEffect(() => {
    closeRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!open) return;

    const previousFocus =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusTimer = window.setTimeout(() => {
      dialogRef.current?.focus();
    }, 40);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeRef.current();
        return;
      }
      if (event.key !== "Tab" || !dialogRef.current) return;

      const focusable = Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((element) => element.offsetParent !== null);

      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (
        event.shiftKey &&
        (document.activeElement === first ||
          document.activeElement === dialogRef.current)
      ) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = originalOverflow;
      document.removeEventListener("keydown", handleKeyDown);
      previousFocus?.focus();
    };
  }, [open]);

  const scrollBodyToTop = useCallback(() => {
    bodyRef.current?.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const handleClose = useCallback(() => {
    onClose();
  }, [onClose]);

  if (!open) return null;

  const handleTreatmentChange = (nextId: TreatmentId) => {
    const nextTreatment = getTreatment(nextId);
    if (!nextTreatment) return;
    setTreatmentId(nextId);
    setSelectedTime("");
    setDayKey(null);
    setFieldErrors({});
    if (!nextTreatment.doctorIds.includes(doctorId)) {
      setDoctorId(nextTreatment.doctorIds[0] ?? DOCTORS[0].id);
    }
  };

  const handleDoctorChange = (nextId: DoctorId) => {
    setDoctorId(nextId);
    setSelectedTime("");
    setFieldErrors((current) => ({ ...current, time: undefined }));
  };

  const handleContinue = () => {
    if (!selectedTime) {
      setFieldErrors({ time: "Choose a time that suits you to continue." });
      return;
    }
    setFieldErrors({});
    setStep("prepare");
    scrollBodyToTop();
  };

  const handleConfirm = async (event?: FormEvent) => {
    event?.preventDefault();
    if (submitting) return;

    const errors: FieldErrors = {};
    if (fullName.trim().length < 2) {
      errors.name = "Please enter your full name.";
    }
    if (!EMAIL_PATTERN.test(email.trim())) {
      errors.email = "Enter a valid email address.";
    }
    if (phone.replace(/\D/g, "").length < 7) {
      errors.phone = "Enter a phone number we can reach you on.";
    }
    if (!prepAcknowledged) {
      errors.prep = "Please confirm that you have read the preparation notes.";
    }
    if (!selectedTime) {
      errors.time = "Please return to step one and choose a time.";
    }

    setFieldErrors(errors);
    if (Object.keys(errors).length > 0 || !selectedTime) return;

    const fallbackReference = `NUV-${Math.random()
      .toString(36)
      .slice(2, 7)
      .toUpperCase()}`;
    let confirmationReference = fallbackReference;

    setSubmitting(true);
    try {
      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          patientName: fullName.trim(),
          patientEmail: email.trim(),
          patientPhone: phone.trim(),
          treatmentId: treatment.id,
          doctorId: doctor.id,
          appointmentDate: selectedDay?.key ?? "",
          appointmentTime: selectedTime,
          durationMinutes: treatment.durationMinutes,
          notes: notes.trim(),
        }),
      });
      if (response.ok) {
        const data = (await response.json()) as {
          booking?: { reference?: string };
        };
        if (data.booking?.reference) {
          confirmationReference = data.booking.reference;
        }
      }
    } catch {
      // Keep the booking usable even when the API or database is unavailable.
    }

    // Allow the confirming state to remain readable for a short moment.
    await new Promise((resolve) => window.setTimeout(resolve, 350));

    setReference(confirmationReference);
    setSubmitting(false);
    setStep("confirmed");
    scrollBodyToTop();
    onConfirmed?.({
      reference: confirmationReference,
      treatmentId: treatment.id,
      doctorId: doctor.id,
      dateLabel: selectedDay?.fullDate ?? "",
      time: selectedTime,
    });
  };

  const handleAddToCalendar = () => {
    if (!selectedDay || !selectedTime) return;

    const start = new Date(selectedDay.date);
    const [hours, minutes] = selectedTime.split(":").map(Number);
    start.setHours(hours || 9, minutes || 0, 0, 0);
    const end = new Date(
      start.getTime() + treatment.durationMinutes * 60 * 1000,
    );

    const pad = (value: number) => String(value).padStart(2, "0");
    const stamp = (date: Date) =>
      `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}T${pad(date.getHours())}${pad(date.getMinutes())}00`;
    const escapeIcs = (value: string) =>
      value.replace(/\\/g, "\\\\").replace(/,/g, "\\,").replace(/;/g, "\\;").replace(/\n/g, "\\n");

    const description = [
      `Consultation with ${doctor.name} (${doctor.role}).`,
      `Reference: ${reference}.`,
      "Please follow the pre-visit preparation notes sent with your confirmation.",
      "This is a demo booking created on the NUV Aesthetics showcase site.",
    ].join("\n");

    const ics = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//NUV Aesthetics//Consultation Booking//EN",
      "CALSCALE:GREGORIAN",
      "BEGIN:VEVENT",
      `UID:${reference}@nuvaesthetics.ch`,
      `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, "").split(".")[0]}Z`,
      `DTSTART:${stamp(start)}`,
      `DTEND:${stamp(end)}`,
      `SUMMARY:${escapeIcs(`NUV Aesthetics — ${treatment.name}`)}`,
      `LOCATION:${escapeIcs(`${CLINIC.addressLine1}, ${CLINIC.addressLine2}`)}`,
      `DESCRIPTION:${escapeIcs(description)}`,
      "END:VEVENT",
      "END:VCALENDAR",
    ].join("\r\n");

    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `nuv-consultation-${reference}.ics`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  };

  const inputError = (key: keyof FieldErrors) => fieldErrors[key];

  return (
    <div className="fixed inset-0 z-[100] flex items-end justify-center sm:items-center sm:p-5">
      <button
        type="button"
        aria-label="Close booking dialog"
        tabIndex={-1}
        onClick={handleClose}
        className="absolute inset-0 cursor-default bg-ink/45 backdrop-blur-[6px]"
      />

      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="booking-title"
        tabIndex={-1}
        className="relative z-10 flex max-h-[95dvh] w-full max-w-[1080px] flex-col overflow-hidden rounded-t-[2rem] border border-white/20 bg-cream shadow-[0_40px_120px_-30px_rgba(20,18,16,0.65)] outline-none sm:max-h-[92dvh] sm:rounded-[2rem]"
      >
        <header className="flex shrink-0 items-center justify-between gap-4 border-b border-line px-5 py-4 sm:px-7">
          <div className="flex items-center gap-3">
            <span className="font-display text-xl font-semibold leading-none tracking-[-0.045em] text-ink">
              NUV<sup className="ml-0.5 text-[0.5em] font-medium">®</sup>
            </span>
            <span className="hidden h-4 w-px bg-line-dark sm:block" />
            <span className="hidden text-[0.6875rem] font-medium uppercase tracking-[0.16em] text-muted sm:block">
              Aesthetics · Private consultation
            </span>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close booking"
            className="grid h-10 w-10 place-items-center rounded-full border border-line text-ink transition-colors hover:border-ink hover:bg-ink hover:text-cream"
          >
            <X size={17} strokeWidth={1.8} />
          </button>
        </header>

        <div className="grid shrink-0 grid-cols-3 gap-3 border-b border-line bg-ivory/60 px-5 py-3.5 sm:px-7">
          {STEP_LABELS.map((item, index) => (
            <div key={item.id}>
              <div
                className={cn(
                  "h-[3px] rounded-full transition-colors duration-500",
                  index <= stepIndex ? "bg-ink" : "bg-line",
                )}
              />
              <p
                className={cn(
                  "mt-2 text-[0.625rem] font-semibold uppercase tracking-[0.14em] transition-colors",
                  index === stepIndex
                    ? "text-ink"
                    : index < stepIndex
                      ? "text-muted"
                      : "text-muted/55",
                )}
              >
                <span className="mr-1.5 tabular-nums">
                  {String(index + 1).padStart(2, "0")}
                </span>
                {item.label}
              </p>
            </div>
          ))}
        </div>

        <div ref={bodyRef} className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
          {step === "details" ? (
            <div className="grid gap-6 p-5 sm:p-7 lg:grid-cols-[1.42fr_0.78fr] lg:gap-7">
              <div>
                <p className="eyebrow text-muted">Step one of two</p>
                <h2
                  id="booking-title"
                  className="mt-2 font-display text-[2rem] font-medium leading-[1.02] tracking-[-0.045em] text-ink sm:text-[2.45rem]"
                >
                  Reserve your consultation.
                </h2>
                <p className="mt-3 max-w-lg text-sm leading-[1.7] text-muted">
                  Choose the care, doctor and time that suit you. Every visit
                  begins with an unhurried assessment — no payment is taken
                  online.
                </p>

                <fieldset className="mt-7">
                  <legend className="field-label">01 · Treatment</legend>
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    {TREATMENTS.map((item) => {
                      const active = item.id === treatmentId;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => handleTreatmentChange(item.id)}
                          className={cn(
                            "group rounded-2xl border p-4 text-left transition-all duration-300",
                            active
                              ? "border-ink bg-ivory shadow-[0_16px_36px_-28px_rgba(30,28,26,0.55)]"
                              : "border-line bg-ivory/45 hover:border-ink/25 hover:bg-ivory",
                          )}
                        >
                          <span className="flex items-start justify-between gap-3">
                            <span className="text-sm font-semibold leading-snug text-ink">
                              {item.name}
                            </span>
                            <span
                              className={cn(
                                "mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border transition-colors",
                                active
                                  ? "border-ink bg-ink text-cream"
                                  : "border-line-dark text-transparent",
                              )}
                              aria-hidden="true"
                            >
                              <Check size={11} strokeWidth={2.4} />
                            </span>
                          </span>
                          <span className="mt-1 block text-xs text-muted">
                            {item.category} · {item.duration}
                          </span>
                          <span className="mt-3 block text-xs font-medium text-ink">
                            from {formatCHF(item.fromPrice)}
                            <span className="font-normal text-muted">
                              {" "}
                              {item.priceNote}
                            </span>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </fieldset>

                <fieldset className="mt-7">
                  <legend className="field-label">02 · Doctor</legend>
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    {eligibleDoctors.map((item) => {
                      const active = item.id === doctorId;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => handleDoctorChange(item.id)}
                          className={cn(
                            "flex items-center gap-3 rounded-2xl border p-3 text-left transition-all duration-300",
                            active
                              ? "border-ink bg-ivory shadow-[0_16px_36px_-28px_rgba(30,28,26,0.55)]"
                              : "border-line bg-ivory/45 hover:border-ink/25 hover:bg-ivory",
                          )}
                        >
                          <span className="relative h-11 w-11 shrink-0 overflow-hidden rounded-full border border-line bg-sand">
                            <Image
                              src={item.image}
                              alt=""
                              fill
                              sizes="44px"
                              className="object-cover"
                            />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm font-semibold text-ink">
                              {item.name}
                            </span>
                            <span className="mt-0.5 block truncate text-xs text-muted">
                              {item.role} · {item.years} yrs
                            </span>
                          </span>
                          <span
                            className={cn(
                              "grid h-5 w-5 shrink-0 place-items-center rounded-full border transition-colors",
                              active
                                ? "border-ink bg-ink text-cream"
                                : "border-line-dark text-transparent",
                            )}
                            aria-hidden="true"
                          >
                            <Check size={11} strokeWidth={2.4} />
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  <p className="mt-2.5 text-xs leading-relaxed text-muted">
                    {doctor.bio}
                  </p>
                </fieldset>

                <fieldset className="mt-7">
                  <legend className="field-label">03 · Day</legend>
                  <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
                    {days.map((day) => {
                      const active = day.key === selectedDay?.key;
                      return (
                        <button
                          key={day.key}
                          type="button"
                          aria-pressed={active}
                          aria-label={`${day.fullDate}`}
                          onClick={() => {
                            setDayKey(day.key);
                            setFieldErrors((current) => ({
                              ...current,
                              time: undefined,
                            }));
                          }}
                          className={cn(
                            "flex min-w-[4.5rem] shrink-0 flex-col items-center rounded-2xl border px-3 py-3 transition-all duration-300",
                            active
                              ? "border-ink bg-ink text-cream"
                              : "border-line bg-ivory/45 text-ink hover:border-ink/25 hover:bg-ivory",
                          )}
                        >
                          <span
                            className={cn(
                              "text-[0.625rem] font-semibold uppercase tracking-[0.14em]",
                              active ? "text-cream/60" : "text-muted",
                            )}
                          >
                            {day.weekday}
                          </span>
                          <span className="mt-1 font-display text-xl font-medium leading-none tracking-[-0.04em]">
                            {day.day}
                          </span>
                          <span
                            className={cn(
                              "mt-1 text-[0.625rem]",
                              active ? "text-cream/60" : "text-muted",
                            )}
                          >
                            {day.month}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </fieldset>

                <fieldset className="mt-6">
                  <legend className="field-label">
                    04 · Time
                    <span className="ml-2 font-normal normal-case tracking-normal text-muted/80">
                      {doctor.name} · {treatment.duration}
                    </span>
                  </legend>
                  <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
                    {doctor.slots.map((slot) => {
                      const active = slot === selectedTime;
                      return (
                        <button
                          key={slot}
                          type="button"
                          aria-pressed={active}
                          onClick={() => {
                            setSelectedTime(slot);
                            setFieldErrors((current) => ({
                              ...current,
                              time: undefined,
                            }));
                          }}
                          className={cn(
                            "rounded-full border px-2 py-2.5 text-xs font-medium tabular-nums transition-all duration-300",
                            active
                              ? "border-ink bg-ink text-cream"
                              : "border-line bg-ivory/45 text-ink hover:border-ink/30 hover:bg-ivory",
                          )}
                        >
                          {slot}
                        </button>
                      );
                    })}
                  </div>
                  {inputError("time") ? (
                    <p className="mt-2.5 text-xs text-clay" role="alert">
                      {inputError("time")}
                    </p>
                  ) : null}
                </fieldset>

                <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-xs leading-relaxed text-muted">
                    {selectedTime
                      ? `${selectedDay?.fullDate} at ${selectedTime} · ${treatment.duration}`
                      : "Select a time above to continue."}
                  </p>
                  <button
                    type="button"
                    onClick={handleContinue}
                    disabled={!selectedTime}
                    className="btn btn-dark w-full sm:w-auto"
                  >
                    Continue to details
                    <ArrowRight size={15} strokeWidth={1.8} />
                  </button>
                </div>
              </div>

              <SummaryCard
                treatment={treatment}
                doctor={doctor}
                day={selectedDay}
                time={selectedTime}
              />
            </div>
          ) : null}

          {step === "prepare" ? (
            <div className="grid gap-6 p-5 sm:p-7 lg:grid-cols-[1.42fr_0.78fr] lg:gap-7">
              <div>
                <button
                  type="button"
                  onClick={() => {
                    setStep("details");
                    scrollBodyToTop();
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-muted transition-colors hover:text-ink"
                >
                  <ArrowLeft size={14} strokeWidth={1.8} />
                  Back to care &amp; time
                </button>
                <p className="eyebrow mt-5 text-muted">Step two of two</p>
                <h2
                  id="booking-title"
                  className="mt-2 font-display text-[2rem] font-medium leading-[1.02] tracking-[-0.045em] text-ink sm:text-[2.45rem]"
                >
                  A few details, then it&apos;s booked.
                </h2>
                <p className="mt-3 max-w-lg text-sm leading-[1.7] text-muted">
                  We&apos;ll use these only to confirm your visit and send your
                  preparation notes. It takes less than a minute.
                </p>

                <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1.5 rounded-2xl border border-line bg-ivory px-4 py-3 text-xs text-muted lg:hidden">
                  <span className="font-semibold text-ink">
                    {treatment.name}
                  </span>
                  <span className="h-3 w-px bg-line" />
                  <span>{doctor.name}</span>
                  <span className="h-3 w-px bg-line" />
                  <span>
                    {selectedDay?.weekday} {selectedDay?.day}{" "}
                    {selectedDay?.month}, {selectedTime}
                  </span>
                </div>

                <form onSubmit={handleConfirm} noValidate className="mt-7">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <label htmlFor="booking-name" className="field-label">
                        Full name
                      </label>
                      <input
                        id="booking-name"
                        type="text"
                        value={fullName}
                        onChange={(event) => {
                          setFullName(event.target.value);
                          setFieldErrors((current) => ({
                            ...current,
                            name: undefined,
                          }));
                        }}
                        autoComplete="name"
                        placeholder="e.g. Anna Müller"
                        aria-invalid={Boolean(inputError("name"))}
                        aria-describedby={
                          inputError("name") ? "booking-name-error" : undefined
                        }
                        className="field"
                      />
                      {inputError("name") ? (
                        <p
                          id="booking-name-error"
                          className="mt-1.5 text-xs text-clay"
                        >
                          {inputError("name")}
                        </p>
                      ) : null}
                    </div>

                    <div>
                      <label htmlFor="booking-email" className="field-label">
                        Email
                      </label>
                      <input
                        id="booking-email"
                        type="email"
                        value={email}
                        onChange={(event) => {
                          setEmail(event.target.value);
                          setFieldErrors((current) => ({
                            ...current,
                            email: undefined,
                          }));
                        }}
                        autoComplete="email"
                        placeholder="name@email.com"
                        aria-invalid={Boolean(inputError("email"))}
                        aria-describedby={
                          inputError("email")
                            ? "booking-email-error"
                            : undefined
                        }
                        className="field"
                      />
                      {inputError("email") ? (
                        <p
                          id="booking-email-error"
                          className="mt-1.5 text-xs text-clay"
                        >
                          {inputError("email")}
                        </p>
                      ) : null}
                    </div>

                    <div>
                      <label htmlFor="booking-phone" className="field-label">
                        Phone
                      </label>
                      <input
                        id="booking-phone"
                        type="tel"
                        value={phone}
                        onChange={(event) => {
                          setPhone(event.target.value);
                          setFieldErrors((current) => ({
                            ...current,
                            phone: undefined,
                          }));
                        }}
                        autoComplete="tel"
                        placeholder="+41 79 000 00 00"
                        aria-invalid={Boolean(inputError("phone"))}
                        aria-describedby={
                          inputError("phone")
                            ? "booking-phone-error"
                            : undefined
                        }
                        className="field"
                      />
                      {inputError("phone") ? (
                        <p
                          id="booking-phone-error"
                          className="mt-1.5 text-xs text-clay"
                        >
                          {inputError("phone")}
                        </p>
                      ) : null}
                    </div>

                    <div className="sm:col-span-2">
                      <label htmlFor="booking-notes" className="field-label">
                        Anything we should know?{" "}
                        <span className="font-normal normal-case tracking-normal text-muted/80">
                          Optional
                        </span>
                      </label>
                      <textarea
                        id="booking-notes"
                        value={notes}
                        onChange={(event) => setNotes(event.target.value)}
                        rows={3}
                        placeholder="Concerns, previous treatments, medication or accessibility needs."
                        className="field resize-none"
                      />
                    </div>
                  </div>

                  <div className="mt-7 rounded-[1.5rem] border border-line bg-sand/65 p-5 sm:p-6">
                    <div className="flex items-start gap-3">
                      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-ink/10 bg-ivory text-ink">
                        <ShieldCheck size={17} strokeWidth={1.7} />
                      </span>
                      <div>
                        <p className="eyebrow text-muted">
                          Before your visit
                        </p>
                        <h3 className="mt-1 font-display text-xl font-medium tracking-[-0.035em] text-ink">
                          {treatment.name} preparation
                        </h3>
                      </div>
                    </div>

                    <ul className="mt-5 space-y-3.5">
                      {treatment.preCare.map((item, index) => (
                        <li
                          key={item}
                          className="flex gap-3 border-t border-ink/8 pt-3.5 text-[0.8125rem] leading-[1.65] text-ink/80 first:border-t-0 first:pt-0"
                        >
                          <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border border-ink/15 bg-ivory text-[0.625rem] font-semibold tabular-nums text-ink">
                            {index + 1}
                          </span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="mt-5 rounded-2xl border border-clay/15 bg-clay/[0.055] px-4 py-3 text-xs leading-relaxed text-clay">
                      Laser &amp; skin treatments: please arrive with clean,
                      product-free skin and avoid sun exposure or active tans
                      for two weeks beforehand. If you are unsure about a
                      medication, call us before your visit.
                    </div>

                    <label className="mt-4 flex cursor-pointer items-start gap-3 text-[0.8125rem] leading-relaxed text-ink">
                      <input
                        type="checkbox"
                        checked={prepAcknowledged}
                        onChange={(event) => {
                          setPrepAcknowledged(event.target.checked);
                          setFieldErrors((current) => ({
                            ...current,
                            prep: undefined,
                          }));
                        }}
                        className="sr-only"
                      />
                      <span
                        className={cn(
                          "mt-0.5 grid h-[18px] w-[18px] shrink-0 place-items-center rounded-md border transition-colors",
                          prepAcknowledged
                            ? "border-ink bg-ink text-cream"
                            : "border-line-dark bg-ivory text-transparent",
                        )}
                        aria-hidden="true"
                      >
                        <Check size={12} strokeWidth={2.4} />
                      </span>
                      <span>
                        I have read the preparation notes and will contact the
                        clinic if anything changes.
                      </span>
                    </label>
                    {inputError("prep") ? (
                      <p className="mt-2 pl-8 text-xs text-clay" role="alert">
                        {inputError("prep")}
                      </p>
                    ) : null}
                  </div>

                  {inputError("time") ? (
                    <p className="mt-4 text-xs text-clay" role="alert">
                      {inputError("time")}
                    </p>
                  ) : null}

                  <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <button
                      type="button"
                      onClick={() => {
                        setStep("details");
                        scrollBodyToTop();
                      }}
                      className="btn btn-outline w-full sm:w-auto"
                    >
                      <ArrowLeft size={15} strokeWidth={1.8} />
                      Back
                    </button>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="btn btn-dark w-full sm:w-auto sm:min-w-[14rem]"
                    >
                      {submitting ? (
                        <>
                          <LoaderCircle
                            size={15}
                            strokeWidth={1.8}
                            className="animate-spin"
                          />
                          Confirming…
                        </>
                      ) : (
                        <>
                          Confirm appointment
                          <Check size={15} strokeWidth={2} />
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </div>

              <SummaryCard
                treatment={treatment}
                doctor={doctor}
                day={selectedDay}
                time={selectedTime}
              />
            </div>
          ) : null}

          {step === "confirmed" ? (
            <div className="mx-auto max-w-2xl px-5 py-9 text-center sm:px-8 sm:py-12">
              <span className="mx-auto grid h-16 w-16 place-items-center rounded-full border border-sage/20 bg-sage/10 text-sage">
                <CheckCircle2 size={30} strokeWidth={1.6} />
              </span>
              <p className="eyebrow mt-6 text-muted">
                Appointment confirmed · {reference}
              </p>
              <h2
                id="booking-title"
                className="mt-3 font-display text-[2.3rem] font-medium leading-[1] tracking-[-0.045em] text-ink sm:text-[3rem]"
              >
                You&apos;re booked,{" "}
                {fullName.trim().split(/\s+/)[0] || "welcome"}.
              </h2>
              <p className="mx-auto mt-4 max-w-md text-sm leading-[1.75] text-muted">
                Your consultation is reserved. A confirmation and preparation
                notes would normally arrive at{" "}
                <span className="font-medium text-ink">{email.trim()}</span>.
              </p>

              <div className="mt-7 overflow-hidden rounded-[1.5rem] border border-line bg-ivory text-left">
                <div className="grid gap-5 border-b border-line px-5 py-5 sm:grid-cols-[1.2fr_1fr] sm:px-6">
                  <div>
                    <p className="eyebrow text-muted">Your visit</p>
                    <p className="mt-2 font-display text-2xl font-medium leading-tight tracking-[-0.04em] text-ink">
                      {treatment.name}
                    </p>
                    <p className="mt-1.5 text-sm text-muted">
                      {treatment.duration} · with {doctor.name}
                    </p>
                  </div>
                  <div className="sm:border-l sm:border-line sm:pl-5">
                    <p className="eyebrow text-muted">Date &amp; time</p>
                    <p className="mt-2 flex items-center gap-2 text-sm font-semibold text-ink">
                      <CalendarDays size={15} strokeWidth={1.8} />
                      {selectedDay?.weekday} {selectedDay?.day}{" "}
                      {selectedDay?.monthLong}
                    </p>
                    <p className="mt-1.5 flex items-center gap-2 text-sm text-muted">
                      <Clock size={14} strokeWidth={1.8} />
                      {selectedTime} —{" "}
                      {selectedDay
                        ? (() => {
                            const [h, m] = selectedTime.split(":").map(Number);
                            const end = new Date(selectedDay.date);
                            end.setHours(h || 0, m || 0, 0, 0);
                            end.setMinutes(
                              end.getMinutes() + treatment.durationMinutes,
                            );
                            return `${String(end.getHours()).padStart(2, "0")}:${String(end.getMinutes()).padStart(2, "0")}`;
                          })()
                        : ""}
                    </p>
                  </div>
                </div>
                <div className="grid gap-4 px-5 py-5 sm:grid-cols-2 sm:px-6">
                  <div className="flex items-start gap-3">
                    <MapPin
                      size={16}
                      strokeWidth={1.8}
                      className="mt-0.5 shrink-0 text-muted"
                    />
                    <div className="text-sm leading-relaxed">
                      <p className="font-medium text-ink">{CLINIC.name}</p>
                      <p className="text-muted">
                        {CLINIC.addressLine1}, {CLINIC.addressLine2}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full border border-line bg-sand text-[0.625rem] font-semibold text-ink">
                      {initials(fullName.trim() || "Guest")}
                    </span>
                    <div className="text-sm leading-relaxed">
                      <p className="font-medium text-ink">
                        {fullName.trim() || "Guest"}
                      </p>
                      <p className="text-muted">
                        {phone.trim()} · Ref. {reference}
                      </p>
                    </div>
                  </div>
                </div>
                {notes.trim() ? (
                  <div className="border-t border-line bg-sand/45 px-5 py-3.5 text-xs leading-relaxed text-muted sm:px-6">
                    <span className="font-semibold text-ink">Your note:</span>{" "}
                    {notes.trim()}
                  </div>
                ) : null}
              </div>

              <div className="mt-5 rounded-2xl border border-line bg-sand/55 px-5 py-4 text-left">
                <p className="text-xs font-semibold text-ink">
                  Before you arrive
                </p>
                <ul className="mt-2.5 space-y-2">
                  {treatment.preCare.map((item) => (
                    <li
                      key={item}
                      className="flex gap-2.5 text-xs leading-[1.65] text-muted"
                    >
                      <Check
                        size={13}
                        strokeWidth={2}
                        className="mt-0.5 shrink-0 text-sage"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-center">
                <button
                  type="button"
                  onClick={handleAddToCalendar}
                  className="btn btn-outline w-full sm:w-auto"
                >
                  <Download size={15} strokeWidth={1.8} />
                  Add to calendar
                </button>
                <button
                  type="button"
                  onClick={handleClose}
                  className="btn btn-dark w-full sm:w-auto"
                >
                  Done
                  <Check size={15} strokeWidth={2} />
                </button>
              </div>

              <p className="mt-5 text-[0.6875rem] leading-relaxed text-muted">
                Demo confirmation — no real appointment has been created. To
                change or cancel a real visit, call {CLINIC.phone}.
              </p>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
