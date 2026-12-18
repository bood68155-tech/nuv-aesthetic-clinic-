"use client";

import { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Boxes,
  CalendarDays,
  Check,
  CheckCircle2,
  Clock,
  LayoutDashboard,
  LockKeyhole,
  LogOut,
  Plus,
  ScanFace,
  Search,
  Ticket,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";
import SmartBookingModal, {
  type BookingConfirmation,
} from "@/components/booking/SmartBookingModal";
import PackagesAndStock from "@/components/clinic/PackagesAndStock";
import {
  DOCTORS,
  SESSION_PACKAGES,
  STOCK_ITEMS,
  TODAY_SCHEDULE,
  PATIENTS,
  getDoctor,
  getPatient,
  getTreatment,
  type Appointment,
  type AppointmentStatus,
  type DoctorId,
  type PatientId,
  type SessionPackage,
  type StockItem,
} from "@/data/mockClinicData";
import {
  cn,
  dateForOffset,
  formatFullDate,
  formatLongDate,
  initials,
} from "@/lib/format";

const FaceTreatment3D = dynamic(
  () => import("@/components/3d/FaceTreatment3D"),
  {
    ssr: false,
    loading: () => (
      <div className="grid h-[420px] place-items-center rounded-[1.75rem] border border-line bg-ivory">
        <p className="eyebrow animate-pulse text-muted">
          Preparing 3D treatment studio
        </p>
      </div>
    ),
  },
);

type SectionId = "overview" | "schedule" | "patients" | "packages" | "studio";

const NAV_ITEMS: { id: SectionId; label: string; icon: LucideIcon }[] = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "schedule", label: "Today's schedule", icon: CalendarDays },
  { id: "patients", label: "Patients", icon: Users },
  { id: "packages", label: "Packages & stock", icon: Boxes },
  { id: "studio", label: "3D treatment studio", icon: ScanFace },
];

const SECTION_EYEBROWS: Record<SectionId, string> = {
  overview: "Overview",
  schedule: "Today's schedule",
  patients: "Patient directory",
  packages: "Packages & inventory",
  studio: "3D treatment studio",
};

const STATUS_STYLES: Record<AppointmentStatus, string> = {
  Completed: "border-line bg-sand text-muted",
  Arrived: "border-sage/20 bg-sage/10 text-sage",
  "In treatment": "border-ink bg-ink text-cream",
  Confirmed: "border-ink/15 bg-cream text-ink",
};

function StatusBadge({ status }: { status: AppointmentStatus }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[0.625rem] font-semibold uppercase tracking-[0.12em]",
        STATUS_STYLES[status],
      )}
    >
      {status === "In treatment" ? (
        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-cream" />
      ) : null}
      {status}
    </span>
  );
}

function ScheduleList({ appointments }: { appointments: Appointment[] }) {
  return (
    <ul className="divide-y divide-line">
      {appointments.map((appointment) => {
        const patient = getPatient(appointment.patientId);
        const treatment = getTreatment(appointment.treatmentId);
        const doctor = getDoctor(appointment.doctorId);
        if (!patient || !treatment || !doctor) return null;

        return (
          <li
            key={appointment.id}
            className="grid gap-4 px-5 py-5 transition-colors hover:bg-cream/45 sm:px-6 md:grid-cols-[5.6rem_1fr_auto] md:items-start"
          >
            <div>
              <p className="font-display text-[1.65rem] font-medium leading-none tracking-[-0.045em] text-ink">
                {appointment.time}
              </p>
              <p className="mt-1.5 text-[0.6875rem] text-muted">
                {appointment.durationMinutes} min · {appointment.room}
              </p>
            </div>

            <div className="flex items-start gap-3.5">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-line bg-sand font-display text-xs font-semibold tracking-[-0.02em] text-ink">
                {initials(patient.name)}
              </span>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <p className="text-sm font-semibold text-ink">
                    {patient.name}
                  </p>
                  <span className="text-[0.625rem] font-medium uppercase tracking-[0.12em] text-muted">
                    {patient.id}
                  </span>
                </div>
                <p className="mt-1 text-sm text-ink/80">{treatment.name}</p>
                <p className="mt-1 text-xs leading-relaxed text-muted">
                  {doctor.name} · {appointment.note}
                </p>
                <div className="mt-2.5 md:hidden">
                  <StatusBadge status={appointment.status} />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 md:flex-col md:items-end md:justify-start">
              <div className="hidden md:block">
                <StatusBadge status={appointment.status} />
              </div>
              <Link
                href={`/patient/${patient.id}`}
                className="link-quiet text-xs"
              >
                Open chart
                <ArrowUpRight size={13} strokeWidth={1.8} />
              </Link>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

/* ------------------------------ Demo gate ------------------------------ */

function DemoGate({
  selectedDoctorId,
  onSelectDoctor,
  onEnter,
}: {
  selectedDoctorId: DoctorId;
  onSelectDoctor: (id: DoctorId) => void;
  onEnter: () => void;
}) {
  const doctor = getDoctor(selectedDoctorId) ?? DOCTORS[0];
  const lowStockCount = STOCK_ITEMS.filter(
    (item) => item.quantity <= item.reorderAt,
  ).length;
  const openPackageCount = SESSION_PACKAGES.filter(
    (item) => item.sessionsTotal > item.sessionsUsed,
  ).length;

  return (
    <main className="min-h-screen bg-cream p-3 sm:p-5">
      <div className="mx-auto grid min-h-[calc(100dvh-1.5rem)] max-w-[1520px] grid-cols-1 overflow-hidden rounded-[2rem] border border-line bg-ivory sm:min-h-[calc(100dvh-2.5rem)] lg:grid-cols-[1.04fr_0.96fr]">
        <div className="relative hidden min-h-[700px] lg:block">
          <Image
            src="/images/clinic-lounge.webp"
            alt="The calm, warm lounge at NUV Aesthetics"
            fill
            priority
            sizes="52vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/30 to-ink/15" />
          <div className="absolute inset-x-0 top-0 flex items-center justify-between p-8 xl:p-10">
            <span className="font-display text-2xl font-semibold tracking-[-0.045em] text-cream">
              NUV
              <sup className="ml-0.5 text-[0.5em] font-medium">®</sup>
            </span>
            <span className="text-[0.625rem] font-semibold uppercase tracking-[0.2em] text-cream/60">
              Clinic workspace
            </span>
          </div>
          <div className="absolute inset-x-0 bottom-0 p-8 xl:p-12">
            <p className="eyebrow text-cream/50">NUV Aesthetics · Zürich</p>
            <p className="mt-4 max-w-xl font-display text-[2.8rem] font-medium leading-[0.98] tracking-[-0.045em] text-cream xl:text-[3.4rem]">
              A calmer way to run the clinic day.
            </p>
            <div className="mt-7 flex flex-wrap gap-x-6 gap-y-2.5 border-t border-cream/15 pt-5 text-xs text-cream/65">
              <span className="inline-flex items-center gap-2">
                <CalendarDays size={13} strokeWidth={1.8} />
                Today&apos;s schedule
              </span>
              <span className="inline-flex items-center gap-2">
                <ScanFace size={13} strokeWidth={1.8} />
                3D treatment mapping
              </span>
              <span className="inline-flex items-center gap-2">
                <Boxes size={13} strokeWidth={1.8} />
                Packages &amp; stock
              </span>
            </div>
          </div>
        </div>

        <div className="flex min-w-0 flex-col p-6 sm:p-10 xl:p-14">
          <div className="flex items-center justify-between gap-4">
            <span className="font-display text-xl font-semibold tracking-[-0.045em] text-ink lg:hidden">
              NUV
              <sup className="ml-0.5 text-[0.5em] font-medium">®</sup>
            </span>
            <Link href="/" className="link-quiet ml-auto">
              <ArrowLeft size={13} strokeWidth={1.8} />
              Back to website
            </Link>
          </div>

          <div className="my-auto w-full min-w-0 max-w-[33rem] py-10">
            <p className="eyebrow text-muted">Clinic &amp; doctor workspace</p>
            <h1 className="mt-4 font-display text-[2.65rem] font-medium leading-[0.95] tracking-[-0.045em] text-ink sm:text-[3.5rem]">
              Your clinic day,
              <br />
              <span className="text-muted">at a glance.</span>
            </h1>
            <p className="mt-5 max-w-md text-sm leading-[1.75] text-muted">
              Schedules, patient charts, session packages and stock — arranged
              with the same calm as the clinic itself. Step inside with one
              click; no password needed.
            </p>

            <div className="mt-8">
              <p className="field-label">Enter the demo as</p>
              <div className="space-y-2">
                {DOCTORS.map((item) => {
                  const active = item.id === selectedDoctorId;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => onSelectDoctor(item.id)}
                      className={cn(
                        "flex w-full items-center gap-3 rounded-2xl border p-2.5 pr-4 text-left transition-all duration-300",
                        active
                          ? "border-ink bg-cream shadow-[0_16px_36px_-28px_rgba(30,28,26,0.55)]"
                          : "border-line bg-cream/40 hover:border-ink/20 hover:bg-cream",
                      )}
                    >
                      <span className="relative h-11 w-11 shrink-0 overflow-hidden rounded-xl border border-line bg-sand">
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
                          {item.role} · {item.credentials}
                        </span>
                      </span>
                      <span
                        className={cn(
                          "grid h-6 w-6 shrink-0 place-items-center rounded-full border transition-colors",
                          active
                            ? "border-ink bg-ink text-cream"
                            : "border-line-dark text-transparent",
                        )}
                        aria-hidden="true"
                      >
                        <Check size={12} strokeWidth={2.4} />
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              onClick={onEnter}
              className="btn btn-dark mt-6 !min-h-14 w-full min-w-0 max-w-full !text-sm"
            >
              <span className="min-w-0 truncate">Enter demo workspace as {doctor.name}</span>
              <ArrowRight size={16} strokeWidth={1.8} className="shrink-0" />
            </button>
            <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-[0.6875rem] text-muted">
              <LockKeyhole size={12} strokeWidth={1.8} className="shrink-0" />
              One click · no password · demo data only
            </p>

            <div className="mt-8 grid grid-cols-3 gap-3 border-t border-line pt-5">
              <div>
                <p className="font-display text-2xl font-medium leading-none tracking-[-0.045em] text-ink">
                  {TODAY_SCHEDULE.length}
                </p>
                <p className="mt-1.5 text-xs text-muted">visits today</p>
              </div>
              <div>
                <p className="font-display text-2xl font-medium leading-none tracking-[-0.045em] text-ink">
                  {openPackageCount}
                </p>
                <p className="mt-1.5 text-xs text-muted">open packages</p>
              </div>
              <div>
                <p className="font-display text-2xl font-medium leading-none tracking-[-0.045em] text-ink">
                  {lowStockCount}
                </p>
                <p className="mt-1.5 text-xs text-muted">items to reorder</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

/* ------------------------------ Dashboard ------------------------------ */

function Dashboard({
  doctorId,
  onExit,
}: {
  doctorId: DoctorId;
  onExit: () => void;
}) {
  const doctor = getDoctor(doctorId) ?? DOCTORS[0];
  const lastName = doctor.name.split(" ").slice(-1)[0];

  const [section, setSection] = useState<SectionId>("overview");
  const [packages, setPackages] = useState<SessionPackage[]>(() =>
    SESSION_PACKAGES.map((item) => ({ ...item })),
  );
  const [stock, setStock] = useState<StockItem[]>(() =>
    STOCK_ITEMS.map((item) => ({ ...item })),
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
          source?: string;
          sessionPackages?: SessionPackage[];
          stockItems?: StockItem[];
        };
        if (Array.isArray(data.sessionPackages)) {
          setPackages(data.sessionPackages);
        }
        if (Array.isArray(data.stockItems)) {
          setStock(data.stockItems);
        }
      } catch {
        // The mock data already in state remains usable as a safe fallback.
      }
    })();

    return () => controller.abort();
  }, []);
  const [patientQuery, setPatientQuery] = useState("");
  const [scheduleDoctor, setScheduleDoctor] = useState<"all" | DoctorId>("all");
  const [studioPatientId, setStudioPatientId] = useState<PatientId>("nuv-1044");
  const [bookingOpen, setBookingOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const now = new Date();
  const todayLabel = formatFullDate(now);
  const hour = now.getHours();
  const greeting =
    hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";

  const appointments = TODAY_SCHEDULE;
  const completedCount = appointments.filter(
    (item) => item.status === "Completed",
  ).length;
  const inTreatmentCount = appointments.filter(
    (item) => item.status === "In treatment",
  ).length;
  const upcomingCount = appointments.length - completedCount - inTreatmentCount;
  const remainingSessions = packages.reduce(
    (total, item) =>
      total + Math.max(0, item.sessionsTotal - item.sessionsUsed),
    0,
  );
  const activePackagesCount = packages.filter(
    (item) => item.sessionsTotal - item.sessionsUsed > 0,
  ).length;
  const lowStockItems = stock.filter(
    (item) => item.quantity <= item.reorderAt,
  );
  const filteredSchedule =
    scheduleDoctor === "all"
      ? appointments
      : appointments.filter((item) => item.doctorId === scheduleDoctor);
  const filteredPatients = useMemo(() => {
    const query = patientQuery.trim().toLowerCase();
    if (!query) return PATIENTS;
    return PATIENTS.filter((patient) => {
      const lead = getDoctor(patient.doctorId);
      return [
        patient.name,
        patient.id,
        patient.email,
        patient.skinType,
        ...patient.concerns,
        lead?.name ?? "",
      ].some((value) => value.toLowerCase().includes(query));
    });
  }, [patientQuery]);
  const studioPatient = getPatient(studioPatientId) ?? PATIENTS[0];
  const studioTreatment = getTreatment(studioPatient.nextVisit.treatmentId);
  const focusAppointment =
    appointments.find((item) => item.status === "In treatment") ??
    appointments[0];
  const focusPatient = getPatient(focusAppointment.patientId);
  const focusTreatment = getTreatment(focusAppointment.treatmentId);

  const openBooking = () => setBookingOpen(true);
  const handleConfirmed = (booking: BookingConfirmation) => {
    setToast(
      `Consultation ${booking.reference} requested for ${booking.dateLabel} at ${booking.time}.`,
    );
  };
  const openStudioFor = (patientId: PatientId) => {
    setStudioPatientId(patientId);
    setSection("studio");
  };

  const navButton = (
    item: (typeof NAV_ITEMS)[number],
    mobile = false,
  ) => {
    const Icon = item.icon;
    const active = section === item.id;
    const badge =
      item.id === "schedule"
        ? appointments.length
        : item.id === "packages" && lowStockItems.length > 0
          ? lowStockItems.length
          : null;

    if (mobile) {
      return (
        <button
          key={item.id}
          type="button"
          onClick={() => setSection(item.id)}
          aria-current={active ? "page" : undefined}
          className={cn(
            "inline-flex shrink-0 items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-medium transition-colors",
            active
              ? "border-ink bg-ink text-cream"
              : "border-line bg-ivory text-muted",
          )}
        >
          <Icon size={14} strokeWidth={1.8} />
          {item.label}
          {badge ? (
            <span
              className={cn(
                "rounded-full px-1.5 py-0.5 text-[0.5625rem] font-semibold tabular-nums",
                active ? "bg-cream/15 text-cream" : "bg-sand text-muted",
              )}
            >
              {badge}
            </span>
          ) : null}
        </button>
      );
    }

    return (
      <button
        key={item.id}
        type="button"
        onClick={() => setSection(item.id)}
        aria-current={active ? "page" : undefined}
        className={cn(
          "group flex w-full items-center gap-3 rounded-2xl px-3.5 py-3 text-left text-sm font-medium transition-all duration-300",
          active
            ? "bg-ink text-cream shadow-[0_16px_32px_-22px_rgba(30,28,26,0.7)]"
            : "text-muted hover:bg-sand hover:text-ink",
        )}
      >
        <Icon size={17} strokeWidth={1.7} />
        <span className="flex-1">{item.label}</span>
        {badge ? (
          <span
            className={cn(
              "rounded-full px-2 py-0.5 text-[0.625rem] font-semibold tabular-nums",
              active
                ? "bg-cream/15 text-cream"
                : item.id === "packages"
                  ? "bg-clay/10 text-clay"
                  : "bg-sand text-muted",
            )}
          >
            {badge}
          </span>
        ) : null}
      </button>
    );
  };

  return (
    <div className="flex min-h-screen bg-cream">
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-screen w-[260px] shrink-0 flex-col border-r border-line bg-ivory px-5 py-6 lg:flex">
        <Link href="/" className="inline-flex items-center gap-2 px-2">
          <span className="font-display text-[1.6rem] font-semibold leading-none tracking-[-0.045em] text-ink">
            NUV
            <sup className="ml-0.5 text-[0.48em] font-medium">®</sup>
          </span>
          <span className="border-l border-line pl-2 text-[0.5625rem] font-semibold uppercase leading-[1.35] tracking-[0.16em] text-muted">
            Aesthetics
            <br />
            Workspace
          </span>
        </Link>
        <p className="mt-2 px-2 text-[0.6875rem] text-muted">
          under NUV® Studio
        </p>

        <p className="mt-9 px-3.5 text-[0.625rem] font-semibold uppercase tracking-[0.16em] text-muted/70">
          Clinic
        </p>
        <nav className="mt-2.5 space-y-1" aria-label="Workspace sections">
          {NAV_ITEMS.map((item) => navButton(item))}
        </nav>

        <div className="mt-auto space-y-3 pt-6">
          <div className="rounded-2xl border border-line bg-cream p-3.5">
            <div className="flex items-center gap-3">
              <span className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full border border-line bg-sand">
                <Image
                  src={doctor.image}
                  alt=""
                  fill
                  sizes="40px"
                  className="object-cover"
                />
              </span>
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-ink">
                  {doctor.name}
                </p>
                <p className="mt-0.5 truncate text-[0.6875rem] text-muted">
                  {doctor.role}
                </p>
              </div>
            </div>
            <div className="mt-3 flex items-center gap-1.5 border-t border-line pt-3 text-[0.625rem] font-medium uppercase tracking-[0.12em] text-sage">
              <span className="h-1.5 w-1.5 rounded-full bg-sage" />
              Demo access active
            </div>
          </div>

          <button
            type="button"
            onClick={onExit}
            className="flex w-full items-center gap-2.5 rounded-2xl px-3.5 py-2.5 text-left text-xs font-medium text-muted transition-colors hover:bg-sand hover:text-ink"
          >
            <LogOut size={14} strokeWidth={1.8} />
            Exit demo workspace
          </button>
          <Link
            href="/"
            className="flex w-full items-center gap-2.5 rounded-2xl px-3.5 py-2.5 text-xs font-medium text-muted transition-colors hover:bg-sand hover:text-ink"
          >
            <ArrowLeft size={14} strokeWidth={1.8} />
            Back to website
          </Link>
        </div>
      </aside>

      {/* Main column */}
      <main className="min-w-0 flex-1">
        {/* Mobile header + nav */}
        <div className="sticky top-0 z-30 border-b border-line bg-cream/90 backdrop-blur-xl lg:hidden">
          <div className="flex items-center justify-between gap-3 px-5 py-3.5">
            <span className="font-display text-xl font-semibold leading-none tracking-[-0.045em] text-ink">
              NUV
              <sup className="ml-0.5 text-[0.48em] font-medium">®</sup>
              <span className="ml-2 align-middle font-sans text-[0.5625rem] font-semibold uppercase tracking-[0.16em] text-muted">
                Workspace
              </span>
            </span>
            <button
              type="button"
              onClick={onExit}
              className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-[0.6875rem] font-medium text-muted"
            >
              <LogOut size={12} strokeWidth={1.8} />
              Exit demo
            </button>
          </div>
          <div className="no-scrollbar flex gap-1.5 overflow-x-auto px-4 pb-3">
            {NAV_ITEMS.map((item) => navButton(item, true))}
          </div>
        </div>

        <div className="mx-auto w-full max-w-[1480px] px-5 pb-16 pt-6 sm:px-8 lg:px-10 lg:pb-20 lg:pt-9 xl:px-12">
          <header className="flex flex-col gap-4 border-b border-line pb-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-[0.625rem] font-semibold uppercase tracking-[0.18em] text-muted">
                Workspace <span className="mx-1.5 text-muted/40">/</span>{" "}
                {SECTION_EYEBROWS[section]}
              </p>
              <p className="mt-1.5 text-xs text-muted">{todayLabel}</p>
            </div>
            <div className="flex items-center gap-2.5">
              <span className="hidden items-center gap-1.5 rounded-full border border-line bg-ivory px-3 py-2 text-[0.6875rem] font-medium text-muted sm:inline-flex">
                <LockKeyhole size={12} strokeWidth={1.8} />
                Demo workspace
              </span>
              <button
                type="button"
                onClick={openBooking}
                className="btn btn-dark btn-sm"
              >
                <Plus size={14} strokeWidth={2} />
                New booking
              </button>
            </div>
          </header>

          {/* ---------------------------- Overview ---------------------------- */}
          {section === "overview" ? (
            <div>
              <div className="mt-8">
                <p className="eyebrow text-muted">Overview</p>
                <h1 className="mt-3 max-w-4xl font-display text-[2.35rem] font-medium leading-[0.98] tracking-[-0.045em] text-ink sm:text-[3.1rem]">
                  {greeting}, Dr. {lastName}.
                </h1>
                <p className="mt-4 max-w-2xl text-sm leading-[1.75] text-muted">
                  {appointments.length} visits are on today&apos;s list —{" "}
                  {completedCount} completed, {inTreatmentCount} in treatment and{" "}
                  {upcomingCount} still to come.{" "}
                  {lowStockItems.length > 0
                    ? `${lowStockItems.length} stock item${lowStockItems.length === 1 ? " is" : "s are"} below par.`
                    : "Stock levels are healthy."}
                </p>
              </div>

              <div className="mt-8 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                <div className="rounded-[1.6rem] bg-ink p-5 text-cream sm:p-6">
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-[0.625rem] font-semibold uppercase tracking-[0.16em] text-cream/50">
                      Today&apos;s appointments
                    </p>
                    <CalendarDays size={17} strokeWidth={1.7} className="text-cream/55" />
                  </div>
                  <p className="mt-7 font-display text-[3.2rem] font-medium leading-none tracking-[-0.045em]">
                    {appointments.length}
                  </p>
                  <p className="mt-3 text-xs text-cream/55">
                    {completedCount} completed · {inTreatmentCount} in treatment
                  </p>
                </div>

                <div className="rounded-[1.6rem] border border-line bg-ivory p-5 sm:p-6">
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-[0.625rem] font-semibold uppercase tracking-[0.16em] text-muted">
                      Patients under care
                    </p>
                    <Users size={17} strokeWidth={1.7} className="text-muted" />
                  </div>
                  <p className="mt-7 font-display text-[3.2rem] font-medium leading-none tracking-[-0.045em] text-ink">
                    {PATIENTS.length}
                  </p>
                  <p className="mt-3 text-xs text-muted">
                    All active · 3 doctors
                  </p>
                </div>

                <div className="rounded-[1.6rem] border border-line bg-ivory p-5 sm:p-6">
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-[0.625rem] font-semibold uppercase tracking-[0.16em] text-muted">
                      Sessions remaining
                    </p>
                    <Ticket size={17} strokeWidth={1.7} className="text-muted" />
                  </div>
                  <p className="mt-7 font-display text-[3.2rem] font-medium leading-none tracking-[-0.045em] text-ink">
                    {remainingSessions}
                  </p>
                  <p className="mt-3 text-xs text-muted">
                    Across {activePackagesCount} open package
                    {activePackagesCount === 1 ? "" : "s"}
                  </p>
                </div>

                <div
                  className={cn(
                    "rounded-[1.6rem] border p-5 sm:p-6",
                    lowStockItems.length > 0
                      ? "border-clay/20 bg-clay/[0.045]"
                      : "border-line bg-ivory",
                  )}
                >
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-[0.625rem] font-semibold uppercase tracking-[0.16em] text-muted">
                      Stock to reorder
                    </p>
                    <AlertTriangle
                      size={17}
                      strokeWidth={1.7}
                      className={
                        lowStockItems.length > 0 ? "text-clay" : "text-muted"
                      }
                    />
                  </div>
                  <p
                    className={cn(
                      "mt-7 font-display text-[3.2rem] font-medium leading-none tracking-[-0.045em]",
                      lowStockItems.length > 0 ? "text-clay" : "text-ink",
                    )}
                  >
                    {lowStockItems.length}
                  </p>
                  <p className="mt-3 text-xs text-muted">
                    {lowStockItems.length > 0
                      ? "Below reorder point · review inventory"
                      : "All items above reorder point"}
                  </p>
                </div>
              </div>

              <div className="mt-6 grid gap-6 xl:grid-cols-[1.42fr_0.58fr]">
                <section className="overflow-hidden rounded-[1.75rem] border border-line bg-ivory">
                  <div className="flex flex-wrap items-end justify-between gap-3 border-b border-line px-5 py-5 sm:px-6">
                    <div>
                      <p className="eyebrow text-muted">Live from the clinic</p>
                      <h2 className="mt-1.5 font-display text-[1.8rem] font-medium leading-none tracking-[-0.045em] text-ink">
                        Today&apos;s schedule
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSection("schedule")}
                      className="link-quiet"
                    >
                      View all {appointments.length}
                      <ArrowRight size={13} strokeWidth={1.8} />
                    </button>
                  </div>
                  <ScheduleList appointments={appointments.slice(0, 4)} />
                </section>

                <div className="space-y-6">
                  <section className="rounded-[1.75rem] bg-ink p-6 text-cream">
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-[0.625rem] font-semibold uppercase tracking-[0.16em] text-cream/50">
                        {focusAppointment.status === "In treatment"
                          ? "In the chair now"
                          : "Next on the list"}
                      </p>
                      <span className="rounded-full border border-cream/15 px-2.5 py-1 text-[0.625rem] font-medium text-cream/65">
                        {focusAppointment.room}
                      </span>
                    </div>
                    {focusPatient && focusTreatment ? (
                      <>
                        <p className="mt-5 font-display text-[2rem] font-medium leading-[1.02] tracking-[-0.045em]">
                          {focusPatient.name}
                        </p>
                        <p className="mt-2 text-sm text-cream/65">
                          {focusTreatment.name} · {focusAppointment.time}
                        </p>
                        <p className="mt-4 border-t border-cream/10 pt-4 text-xs leading-relaxed text-cream/55">
                          {focusAppointment.note}
                        </p>
                        <p className="mt-4 rounded-2xl border border-cream/10 bg-white/[0.045] p-3.5 text-xs leading-relaxed text-cream/70">
                          {focusPatient.careNote}
                        </p>
                        <Link
                          href={`/patient/${focusPatient.id}`}
                          className="btn btn-light btn-sm mt-5 w-full"
                        >
                          Open patient chart
                          <ArrowUpRight size={14} strokeWidth={1.8} />
                        </Link>
                      </>
                    ) : null}
                  </section>

                  <section className="rounded-[1.75rem] border border-line bg-ivory p-6">
                    <p className="eyebrow text-muted">Quick actions</p>
                    <div className="mt-3 divide-y divide-line">
                      {[
                        {
                          label: "Open 3D treatment studio",
                          icon: ScanFace,
                          onClick: () => setSection("studio"),
                        },
                        {
                          label: "Review packages & stock",
                          icon: Boxes,
                          onClick: () => setSection("packages"),
                        },
                        {
                          label: "Browse patient directory",
                          icon: Users,
                          onClick: () => setSection("patients"),
                        },
                      ].map((action) => {
                        const Icon = action.icon;
                        return (
                          <button
                            key={action.label}
                            type="button"
                            onClick={action.onClick}
                            className="group flex w-full items-center gap-3 py-3.5 text-left text-sm font-medium text-ink transition-colors hover:text-muted"
                          >
                            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-line bg-cream text-muted transition-colors group-hover:border-ink/20 group-hover:text-ink">
                              <Icon size={14} strokeWidth={1.8} />
                            </span>
                            <span className="flex-1">{action.label}</span>
                            <ArrowUpRight
                              size={14}
                              strokeWidth={1.8}
                              className="text-muted transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                            />
                          </button>
                        );
                      })}
                    </div>
                  </section>
                </div>
              </div>
            </div>
          ) : null}

          {/* ---------------------------- Schedule ---------------------------- */}
          {section === "schedule" ? (
            <div className="mt-8">
              <div className="flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
                <div>
                  <p className="eyebrow text-muted">Today · {todayLabel}</p>
                  <h1 className="mt-3 font-display text-[2.4rem] font-medium leading-[0.98] tracking-[-0.045em] text-ink sm:text-[3.1rem]">
                    Today&apos;s schedule.
                  </h1>
                  <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-muted">
                    {appointments.length} visits across three treatment rooms.
                    Completed visits stay visible so the whole day reads at a
                    glance.
                  </p>
                </div>
                <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-1">
                  <button
                    type="button"
                    onClick={() => setScheduleDoctor("all")}
                    className={cn(
                      "shrink-0 rounded-full border px-3.5 py-2 text-xs font-medium transition-colors",
                      scheduleDoctor === "all"
                        ? "border-ink bg-ink text-cream"
                        : "border-line bg-ivory text-muted hover:border-ink/25 hover:text-ink",
                    )}
                  >
                    All doctors · {appointments.length}
                  </button>
                  {DOCTORS.map((item) => {
                    const count = appointments.filter(
                      (appointment) => appointment.doctorId === item.id,
                    ).length;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setScheduleDoctor(item.id)}
                        className={cn(
                          "shrink-0 rounded-full border px-3.5 py-2 text-xs font-medium transition-colors",
                          scheduleDoctor === item.id
                            ? "border-ink bg-ink text-cream"
                            : "border-line bg-ivory text-muted hover:border-ink/25 hover:text-ink",
                        )}
                      >
                        {item.name.replace("Dr. ", "Dr. ")} · {count}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-7 grid gap-4 sm:grid-cols-3">
                {[
                  {
                    label: "Completed",
                    value: completedCount,
                    icon: CheckCircle2,
                    tone: "text-muted",
                  },
                  {
                    label: "In clinic now",
                    value: appointments.filter(
                      (item) =>
                        item.status === "In treatment" ||
                        item.status === "Arrived",
                    ).length,
                    icon: Clock,
                    tone: "text-sage",
                  },
                  {
                    label: "Still to come",
                    value: appointments.filter((item) => item.status === "Confirmed")
                      .length,
                    icon: CalendarDays,
                    tone: "text-ink",
                  },
                ].map((stat) => {
                  const Icon = stat.icon;
                  return (
                    <div
                      key={stat.label}
                      className="flex items-center gap-4 rounded-2xl border border-line bg-ivory px-5 py-4"
                    >
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-line bg-cream">
                        <Icon size={16} strokeWidth={1.7} className={stat.tone} />
                      </span>
                      <div>
                        <p className="font-display text-2xl font-medium leading-none tracking-[-0.045em] text-ink">
                          {stat.value}
                        </p>
                        <p className="mt-1 text-[0.6875rem] uppercase tracking-[0.12em] text-muted">
                          {stat.label}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              <section className="mt-5 overflow-hidden rounded-[1.75rem] border border-line bg-ivory">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-5 py-4 sm:px-6">
                  <p className="text-sm font-semibold text-ink">
                    {scheduleDoctor === "all"
                      ? "All appointments"
                      : getDoctor(scheduleDoctor)?.name}
                  </p>
                  <p className="text-xs text-muted">
                    Showing {filteredSchedule.length} of {appointments.length}
                  </p>
                </div>
                {filteredSchedule.length > 0 ? (
                  <ScheduleList appointments={filteredSchedule} />
                ) : (
                  <div className="px-6 py-14 text-center">
                    <p className="font-display text-xl font-medium tracking-[-0.03em] text-ink">
                      No visits scheduled for this doctor today.
                    </p>
                    <p className="mt-1.5 text-sm text-muted">
                      Choose another clinician or view all appointments.
                    </p>
                  </div>
                )}
              </section>
            </div>
          ) : null}

          {/* ---------------------------- Patients ---------------------------- */}
          {section === "patients" ? (
            <div className="mt-8">
              <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
                <div>
                  <p className="eyebrow text-muted">Patient directory</p>
                  <h1 className="mt-3 font-display text-[2.4rem] font-medium leading-[0.98] tracking-[-0.045em] text-ink sm:text-[3.1rem]">
                    Patients under care.
                  </h1>
                  <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-muted">
                    A calm, single view of every patient — concerns, lead
                    clinician, next visit and direct access to their care
                    portal.
                  </p>
                </div>
                <label className="relative block w-full lg:w-72">
                  <span className="sr-only">Search patients</span>
                  <Search
                    size={15}
                    strokeWidth={1.8}
                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted"
                  />
                  <input
                    type="search"
                    value={patientQuery}
                    onChange={(event) => setPatientQuery(event.target.value)}
                    placeholder="Search name, concern or ID"
                    className="field !rounded-full !py-3 !pl-10 !text-xs"
                  />
                </label>
              </div>

              <section className="mt-7 overflow-hidden rounded-[1.75rem] border border-line bg-ivory">
                <div className="hidden grid-cols-12 gap-4 border-b border-line bg-cream/50 px-6 py-3 text-[0.625rem] font-semibold uppercase tracking-[0.16em] text-muted xl:grid">
                  <span className="col-span-3">Patient</span>
                  <span className="col-span-3">Focus areas</span>
                  <span className="col-span-2">Lead clinician</span>
                  <span className="col-span-2">Next visit</span>
                  <span className="col-span-2 text-right">Care</span>
                </div>

                {filteredPatients.length === 0 ? (
                  <div className="px-6 py-14 text-center">
                    <p className="font-display text-xl font-medium tracking-[-0.03em] text-ink">
                      No patients match &ldquo;{patientQuery}&rdquo;.
                    </p>
                    <button
                      type="button"
                      onClick={() => setPatientQuery("")}
                      className="link-quiet mt-3"
                    >
                      Clear search
                    </button>
                  </div>
                ) : (
                  <ul className="divide-y divide-line">
                    {filteredPatients.map((patient) => {
                      const lead = getDoctor(patient.doctorId);
                      const visitDate = dateForOffset(
                        patient.nextVisit.dayOffset,
                      );
                      const visitLabel =
                        patient.nextVisit.dayOffset === 0
                          ? `Today · ${patient.nextVisit.time}`
                          : `${formatLongDate(visitDate).replace(/^\w+, /, "")} · ${patient.nextVisit.time}`;
                      const visitTreatment = getTreatment(
                        patient.nextVisit.treatmentId,
                      );

                      return (
                        <li
                          key={patient.id}
                          className="grid grid-cols-1 gap-4 px-5 py-5 transition-colors hover:bg-cream/45 sm:px-6 xl:grid-cols-12 xl:items-center"
                        >
                          <div className="flex items-center gap-3.5 xl:col-span-3">
                            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-line bg-sand font-display text-sm font-semibold tracking-[-0.02em] text-ink">
                              {initials(patient.name)}
                            </span>
                            <div className="min-w-0">
                              <p className="truncate text-sm font-semibold text-ink">
                                {patient.name}
                              </p>
                              <p className="mt-0.5 truncate text-xs text-muted">
                                {patient.id} · {patient.age} yrs · Skin type{" "}
                                {patient.skinType}
                              </p>
                            </div>
                          </div>

                          <div className="xl:col-span-3">
                            <div className="flex flex-wrap gap-1.5">
                              {patient.concerns.slice(0, 2).map((concern) => (
                                <span
                                  key={concern}
                                  className="rounded-full border border-line bg-cream px-2.5 py-1 text-[0.6875rem] text-ink/80"
                                >
                                  {concern}
                                </span>
                              ))}
                              {patient.concerns.length > 2 ? (
                                <span className="rounded-full bg-sand px-2.5 py-1 text-[0.6875rem] text-muted">
                                  +{patient.concerns.length - 2}
                                </span>
                              ) : null}
                            </div>
                          </div>

                          <div className="xl:col-span-2">
                            <p className="text-xs font-medium text-ink">
                              {lead?.name ?? "Care team"}
                            </p>
                            <p className="mt-0.5 text-[0.6875rem] text-muted">
                              {lead?.role}
                            </p>
                          </div>

                          <div className="xl:col-span-2">
                            <p className="text-xs font-medium text-ink">
                              {visitLabel}
                            </p>
                            <p className="mt-0.5 text-[0.6875rem] leading-relaxed text-muted">
                              {visitTreatment?.name}
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center gap-2 xl:col-span-2 xl:justify-end">
                            <button
                              type="button"
                              onClick={() => openStudioFor(patient.id)}
                              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-line px-3.5 text-[0.6875rem] font-semibold text-ink transition-colors hover:border-ink hover:bg-ink hover:text-cream"
                            >
                              <ScanFace size={13} strokeWidth={1.8} />
                              3D map
                            </button>
                            <Link
                              href={`/patient/${patient.id}`}
                              aria-label={`Open care portal for ${patient.name}`}
                              className="inline-flex h-9 items-center gap-1.5 rounded-full bg-ink px-3.5 text-[0.6875rem] font-semibold text-cream transition-colors hover:bg-ink-soft"
                            >
                              Portal
                              <ArrowUpRight size={13} strokeWidth={1.8} />
                            </Link>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </section>
            </div>
          ) : null}

          {/* ---------------------------- Packages & stock ---------------------------- */}
          {section === "packages" ? (
            <div className="mt-8">
              <p className="eyebrow text-muted">Clinic operations</p>
              <h1 className="mt-3 font-display text-[2.4rem] font-medium leading-[0.98] tracking-[-0.045em] text-ink sm:text-[3.1rem]">
                Packages &amp; stock.
              </h1>
              <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-muted">
                Log a completed session in one click and keep a close eye on
                vials, injectables and skincare. Changes you make here are saved
                to the clinic database when it is connected.
              </p>
              <div className="mt-7">
                <PackagesAndStock
                  packages={packages}
                  stock={stock}
                  onPackagesChange={setPackages}
                  onStockChange={setStock}
                />
              </div>
            </div>
          ) : null}

          {/* ---------------------------- 3D studio ---------------------------- */}
          {section === "studio" ? (
            <div className="mt-8">
              <div className="flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
                <div>
                  <p className="eyebrow text-muted">Interactive treatment chart</p>
                  <h1 className="mt-3 font-display text-[2.4rem] font-medium leading-[0.98] tracking-[-0.045em] text-ink sm:text-[3.1rem]">
                    3D treatment studio.
                  </h1>
                  <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-muted">
                    Rotate the face, click a treatment zone, then log the
                    modality, dose and session notes. Use the quick zone buttons
                    if you prefer to work from a list.
                  </p>
                </div>
              </div>

              <div className="mt-7 rounded-[1.75rem] border border-line bg-ivory p-5 sm:p-6">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                  <div>
                    <p className="field-label">Patient in focus</p>
                    <div className="flex flex-wrap gap-1.5">
                      {PATIENTS.map((patient) => {
                        const active = patient.id === studioPatientId;
                        return (
                          <button
                            key={patient.id}
                            type="button"
                            aria-pressed={active}
                            onClick={() => setStudioPatientId(patient.id)}
                            className={cn(
                              "rounded-full border px-3.5 py-2 text-xs font-medium transition-all duration-300",
                              active
                                ? "border-ink bg-ink text-cream"
                                : "border-line bg-cream text-muted hover:border-ink/25 hover:text-ink",
                            )}
                          >
                            {patient.name}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  <div className="rounded-2xl border border-line bg-cream px-4 py-3 lg:max-w-xs">
                    <p className="text-xs font-semibold text-ink">
                      {studioPatient.name} · {studioPatient.id}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-muted">
                      {studioTreatment?.name} · {studioPatient.concerns.join(", ")}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-5">
                <FaceTreatment3D
                  key={studioPatient.id}
                  patientId={studioPatient.id}
                  patientName={studioPatient.name}
                />
              </div>

              <p className="mt-4 max-w-3xl text-xs leading-relaxed text-muted">
                Demo 3D model for interface demonstration only — not a medical
                device or diagnostic tool. Doses, zones and notes are saved to
                the clinic database when it is connected, and must not be used
                for treatment planning.
              </p>
            </div>
          ) : null}
        </div>
      </main>

      {bookingOpen ? (
        <SmartBookingModal
          open={bookingOpen}
          onClose={() => setBookingOpen(false)}
          onConfirmed={handleConfirmed}
        />
      ) : null}

      {toast ? (
        <div
          className="fixed bottom-5 left-1/2 z-[60] flex w-[calc(100%-2rem)] max-w-md -translate-x-1/2 items-start gap-3 rounded-2xl border border-ink/10 bg-ink px-4 py-3.5 text-xs leading-relaxed text-cream shadow-[0_24px_60px_-20px_rgba(20,18,16,0.6)] sm:left-auto sm:right-6 sm:translate-x-0"
          role="status"
          aria-live="polite"
        >
          <CheckCircle2
            size={16}
            strokeWidth={1.8}
            className="mt-0.5 shrink-0 text-cream/70"
          />
          <p className="flex-1">{toast}</p>
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Dismiss notification"
            className="grid h-6 w-6 shrink-0 place-items-center rounded-full text-cream/60 transition-colors hover:bg-cream/10 hover:text-cream"
          >
            <X size={13} strokeWidth={1.9} />
          </button>
        </div>
      ) : null}
    </div>
  );
}

export default function Workspace() {
  const [entered, setEntered] = useState(false);
  const [selectedDoctorId, setSelectedDoctorId] =
    useState<DoctorId>("dr-amira");

  if (!entered) {
    return (
      <DemoGate
        selectedDoctorId={selectedDoctorId}
        onSelectDoctor={setSelectedDoctorId}
        onEnter={() => setEntered(true)}
      />
    );
  }

  return (
    <Dashboard
      doctorId={selectedDoctorId}
      onExit={() => setEntered(false)}
    />
  );
}
