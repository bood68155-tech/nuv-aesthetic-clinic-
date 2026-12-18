import type { DoctorId } from "@/data/mockClinicData";

export function cn(
  ...values: Array<string | false | null | undefined>
): string {
  return values.filter(Boolean).join(" ");
}

const numberFormatter = new Intl.NumberFormat("en-US", {
  maximumFractionDigits: 0,
});

/** Demo prices are shown in US dollars (name kept for existing imports). */
export function formatCHF(value: number): string {
  return `$${numberFormatter.format(value)}`;
}

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function dateForOffset(
  dayOffset: number,
  baseDate: Date = new Date(),
): Date {
  const date = new Date(baseDate);
  date.setHours(12, 0, 0, 0);
  date.setDate(date.getDate() + dayOffset);
  return date;
}

export function formatLongDate(date: Date): string {
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(date);
}

export function formatFullDate(date: Date): string {
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

export function formatShortDate(date: Date): string {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function formatMonthYear(isoDate: string): string {
  const date = new Date(`${isoDate}T12:00:00`);
  if (Number.isNaN(date.getTime())) return isoDate;
  return new Intl.DateTimeFormat("en-GB", {
    month: "short",
    year: "numeric",
  }).format(date);
}

export interface BookingDay {
  key: string;
  weekday: string;
  day: string;
  month: string;
  monthLong: string;
  fullDate: string;
  date: Date;
}

/** Returns the next `count` bookable days, skipping Sundays. */
export function getUpcomingDays(
  count = 6,
  from: Date = new Date(),
  locale: "en" | "ar" = "en",
): BookingDay[] {
  const tag = locale === "ar" ? "ar-u-nu-latn" : "en-GB";
  const days: BookingDay[] = [];
  const cursor = new Date(from);
  cursor.setHours(12, 0, 0, 0);
  cursor.setDate(cursor.getDate() + 1);

  while (days.length < count) {
    if (cursor.getDay() !== 0) {
      const date = new Date(cursor);
      days.push({
        key:
          date.getFullYear() +
          "-" +
          String(date.getMonth() + 1).padStart(2, "0") +
          "-" +
          String(date.getDate()).padStart(2, "0"),
        weekday: new Intl.DateTimeFormat(tag, {
          weekday: locale === "ar" ? "long" : "short",
        }).format(date),
        day: String(date.getDate()).padStart(2, "0"),
        month: new Intl.DateTimeFormat(tag, {
          month: locale === "ar" ? "long" : "short",
        }).format(date),
        monthLong: new Intl.DateTimeFormat(tag, { month: "long" }).format(date),
        fullDate:
          locale === "ar"
            ? new Intl.DateTimeFormat(tag, {
                weekday: "long",
                day: "numeric",
                month: "long",
              }).format(date)
            : formatLongDate(date),
        date,
      });
    }
    cursor.setDate(cursor.getDate() + 1);
  }
  return days;
}

export function doctorById(
  doctors: Array<{ id: DoctorId; name: string; role: string }>,
  id: DoctorId,
): { id: DoctorId; name: string; role: string } | undefined {
  return doctors.find((doctor) => doctor.id === id);
}
