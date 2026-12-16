import { randomBytes, randomUUID } from "node:crypto";
import type { QueryResultRow } from "@neondatabase/serverless";
import { getDbPool } from "@/lib/db";
import {
  DOCTORS,
  PATIENTS,
  SESSION_PACKAGES,
  STOCK_ITEMS,
  TODAY_SCHEDULE,
  TREATMENTS,
  type Appointment,
  type AppointmentStatus,
  type Doctor,
  type DoctorId,
  type Patient,
  type PatientId,
  type SessionPackage,
  type StockCategory,
  type StockItem,
  type Treatment,
  type TreatmentId,
} from "@/data/mockClinicData";

export type ClinicDataSource = "database" | "fallback";

export interface ClinicSnapshot {
  source: ClinicDataSource;
  doctors: Doctor[];
  treatments: Treatment[];
  patients: Patient[];
  sessionPackages: SessionPackage[];
  appointments: Appointment[];
  stockItems: StockItem[];
}

export type TreatmentLogMode = "Botox" | "Filler" | "Laser";

export interface TreatmentLogRecord {
  id: string;
  patientId: string;
  zoneId: string;
  zoneLabel: string;
  zoneIndex: string;
  mode: TreatmentLogMode;
  dose: number;
  unit: string;
  notes: string;
  time: string;
  loggedAt: string;
}

export interface CreatedBooking {
  id: string;
  reference: string;
  patientName: string;
  patientEmail: string;
  patientPhone: string;
  treatmentId: string;
  doctorId: string;
  appointmentDate: string;
  appointmentTime: string;
  durationMinutes: number;
  room: string;
  status: AppointmentStatus;
  notes: string;
  createdAt: string;
}

export interface NewBookingInput {
  patientName: string;
  patientEmail: string;
  patientPhone: string;
  treatmentId: string;
  doctorId: string;
  appointmentDate: string;
  appointmentTime: string;
  durationMinutes?: number;
  notes?: string;
}

export interface NewTreatmentLogInput {
  patientId: string;
  zoneId: string;
  zoneLabel: string;
  zoneIndex: string;
  mode: string;
  dose: number;
  notes?: string;
}

export interface NewConsentInput {
  patientId: string;
  patientName: string;
  treatmentName: string;
  doctorName: string;
  signatureDataUrl: string;
  signedAt?: string;
}

export interface ConsentRecord {
  id: string;
  patientId: string;
  patientName: string;
  treatmentName: string;
  doctorName: string;
  signedAt: string;
  createdAt: string;
}

const MODE_LIMITS: Record<TreatmentLogMode, { unit: string; max: number }> = {
  Botox: { unit: "U", max: 400 },
  Filler: { unit: "ml", max: 20 },
  Laser: { unit: "passes", max: 60 },
};

function fallbackSnapshot(): ClinicSnapshot {
  return {
    source: "fallback",
    doctors: DOCTORS.map((item) => ({ ...item })),
    treatments: TREATMENTS.map((item) => ({ ...item })),
    patients: PATIENTS.map((item) => ({ ...item })),
    sessionPackages: SESSION_PACKAGES.map((item) => ({ ...item })),
    appointments: TODAY_SCHEDULE.map((item) => ({ ...item })),
    stockItems: STOCK_ITEMS.map((item) => ({ ...item })),
  };
}

function parseArray<T>(value: unknown): T[] {
  if (Array.isArray(value)) return value as T[];
  if (typeof value === "string") {
    try {
      const parsed: unknown = JSON.parse(value);
      return Array.isArray(parsed) ? (parsed as T[]) : [];
    } catch {
      return [];
    }
  }
  return [];
}

function toNumber(value: unknown, fallback = 0): number {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function toIsoString(value: unknown): string {
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return value.toISOString();
  }
  if (typeof value === "string") {
    const date = new Date(value);
    if (!Number.isNaN(date.getTime())) return date.toISOString();
  }
  return new Date().toISOString();
}

function dayOffsetFromDate(dateString: string): number {
  const today = new Date();
  today.setHours(12, 0, 0, 0);
  const target = new Date(`${dateString}T12:00:00`);
  if (Number.isNaN(target.getTime())) return 0;
  return Math.round((target.getTime() - today.getTime()) / 86_400_000);
}

/* ------------------------------ Row types ------------------------------ */

interface DoctorRow extends QueryResultRow {
  id: string;
  name: string;
  role: string;
  credentials: string;
  focus: unknown;
  bio: string;
  image: string;
  years: number;
  languages: unknown;
  slots: unknown;
}

interface TreatmentRow extends QueryResultRow {
  id: string;
  name: string;
  short_name: string;
  tagline: string;
  category: string;
  description: string;
  duration: string;
  duration_minutes: number;
  recommended: string;
  from_price: string | number;
  price_note: string;
  package_price: string | number;
  package_sessions: number;
  package_label: string;
  includes: unknown;
  pre_care: unknown;
  ideal_for: string;
  doctor_ids: unknown;
}

interface PatientRow extends QueryResultRow {
  id: string;
  name: string;
  age: number;
  email: string;
  phone: string;
  joined: string;
  skin_type: string;
  concerns: unknown;
  doctor_id: string;
  status: Patient["status"];
  next_visit_day_offset: number;
  next_visit_time: string;
  next_visit_treatment_id: string;
  next_visit_doctor_id: string;
  care_note: string;
}

interface PackageRow extends QueryResultRow {
  id: string;
  patient_id: string;
  treatment_id: string;
  treatment_name: string;
  practitioner_id: string;
  sessions_total: number;
  sessions_used: number;
  purchased_on: string;
  expires_on: string;
}

interface AppointmentRow extends QueryResultRow {
  id: string;
  patient_id: string;
  treatment_id: string;
  doctor_id: string;
  appointment_date: string;
  appointment_time: string;
  duration_minutes: number;
  room: string;
  status: AppointmentStatus;
  note: string | null;
}

interface StockRow extends QueryResultRow {
  id: string;
  name: string;
  brand: string;
  category: StockCategory;
  unit: string;
  quantity: number;
  reorder_at: number;
  lot: string;
  expiry: string;
  location: string;
}

interface TreatmentLogRow extends QueryResultRow {
  id: string;
  patient_id: string;
  zone_id: string;
  zone_label: string;
  zone_index: string;
  mode: TreatmentLogMode;
  dose: string | number;
  unit: string;
  notes: string;
  time_label: string;
  logged_at: Date | string;
}

interface ConsentRow extends QueryResultRow {
  id: string;
  patient_id: string;
  patient_name: string;
  treatment_name: string;
  doctor_name: string;
  signed_at: Date | string;
  created_at: Date | string;
}

interface BookingRow extends QueryResultRow {
  id: string;
  reference: string;
  patient_name: string;
  patient_email: string;
  patient_phone: string;
  treatment_id: string;
  doctor_id: string;
  appointment_date: string;
  appointment_time: string;
  duration_minutes: number;
  room: string;
  status: AppointmentStatus;
  note: string | null;
  created_at: Date | string;
}

/* ------------------------------ Mappers ------------------------------ */

function mapDoctor(row: DoctorRow): Doctor {
  return {
    id: row.id as DoctorId,
    name: row.name,
    role: row.role,
    credentials: row.credentials,
    focus: parseArray<string>(row.focus),
    bio: row.bio,
    image: row.image,
    years: toNumber(row.years),
    languages: parseArray<string>(row.languages),
    slots: parseArray<string>(row.slots),
  };
}

function mapTreatment(row: TreatmentRow): Treatment {
  return {
    id: row.id as TreatmentId,
    name: row.name,
    shortName: row.short_name,
    tagline: row.tagline,
    category: row.category,
    description: row.description,
    duration: row.duration,
    durationMinutes: toNumber(row.duration_minutes),
    recommended: row.recommended,
    fromPrice: toNumber(row.from_price),
    priceNote: row.price_note,
    packagePrice: toNumber(row.package_price),
    packageSessions: toNumber(row.package_sessions),
    packageLabel: row.package_label,
    includes: parseArray<string>(row.includes),
    preCare: parseArray<string>(row.pre_care),
    idealFor: row.ideal_for,
    doctorIds: parseArray<DoctorId>(row.doctor_ids),
  };
}

function mapPatient(row: PatientRow): Patient {
  return {
    id: row.id as PatientId,
    name: row.name,
    age: toNumber(row.age),
    email: row.email,
    phone: row.phone,
    joined: row.joined,
    skinType: row.skin_type,
    concerns: parseArray<string>(row.concerns),
    doctorId: row.doctor_id as DoctorId,
    status: row.status,
    nextVisit: {
      dayOffset: toNumber(row.next_visit_day_offset),
      time: row.next_visit_time,
      treatmentId: row.next_visit_treatment_id as TreatmentId,
      doctorId: row.next_visit_doctor_id as DoctorId,
    },
    careNote: row.care_note,
  };
}

function mapPackage(row: PackageRow): SessionPackage {
  return {
    id: row.id,
    patientId: row.patient_id as PatientId,
    treatmentId: row.treatment_id as TreatmentId,
    treatmentName: row.treatment_name,
    practitionerId: row.practitioner_id as DoctorId,
    sessionsTotal: toNumber(row.sessions_total),
    sessionsUsed: toNumber(row.sessions_used),
    purchasedOn: row.purchased_on,
    expiresOn: row.expires_on,
  };
}

function mapAppointment(row: AppointmentRow): Appointment {
  return {
    id: row.id,
    dayOffset: dayOffsetFromDate(row.appointment_date),
    time: row.appointment_time,
    durationMinutes: toNumber(row.duration_minutes),
    patientId: row.patient_id as PatientId,
    treatmentId: row.treatment_id as TreatmentId,
    doctorId: row.doctor_id as DoctorId,
    room: row.room,
    status: row.status,
    note: row.note ?? undefined,
  };
}

function mapStock(row: StockRow): StockItem {
  return {
    id: row.id,
    name: row.name,
    brand: row.brand,
    category: row.category,
    unit: row.unit,
    quantity: toNumber(row.quantity),
    reorderAt: toNumber(row.reorder_at),
    lot: row.lot,
    expiry: row.expiry,
    location: row.location,
  };
}

function mapTreatmentLog(row: TreatmentLogRow): TreatmentLogRecord {
  return {
    id: row.id,
    patientId: row.patient_id,
    zoneId: row.zone_id,
    zoneLabel: row.zone_label,
    zoneIndex: row.zone_index,
    mode: row.mode,
    dose: toNumber(row.dose),
    unit: row.unit,
    notes: row.notes,
    time: row.time_label,
    loggedAt: toIsoString(row.logged_at),
  };
}

function mapConsent(row: ConsentRow): ConsentRecord {
  return {
    id: row.id,
    patientId: row.patient_id,
    patientName: row.patient_name,
    treatmentName: row.treatment_name,
    doctorName: row.doctor_name,
    signedAt: toIsoString(row.signed_at),
    createdAt: toIsoString(row.created_at),
  };
}

/* ------------------------------ Reads ------------------------------ */

export async function getClinicSnapshot(): Promise<ClinicSnapshot> {
  const pool = getDbPool();
  if (!pool) return fallbackSnapshot();

  try {
    const [doctorsResult, treatmentsResult, patientsResult, packagesResult, appointmentsResult, stockResult] =
      await Promise.all([
        pool.query<DoctorRow>(
          `SELECT id, name, role, credentials, focus, bio, image, years, languages, slots
           FROM doctors
           ORDER BY CASE id WHEN 'dr-elena' THEN 1 WHEN 'dr-marc' THEN 2 WHEN 'dr-amira' THEN 3 ELSE 99 END, id`,
        ),
        pool.query<TreatmentRow>(
          `SELECT id, name, short_name, tagline, category, description, duration,
                  duration_minutes, recommended, from_price, price_note, package_price,
                  package_sessions, package_label, includes, pre_care, ideal_for, doctor_ids
           FROM treatments
           ORDER BY CASE id
             WHEN 'laser-hair-removal' THEN 1
             WHEN 'skin-rejuvenation-pico' THEN 2
             WHEN 'dermal-fillers-botox' THEN 3
             WHEN 'medical-facials' THEN 4
             ELSE 99
           END, id`,
        ),
        pool.query<PatientRow>(
          `SELECT id, name, age, email, phone, to_char(joined, 'YYYY-MM-DD') AS joined,
                  skin_type, concerns, doctor_id, status, next_visit_day_offset,
                  to_char(next_visit_time, 'HH24:MI') AS next_visit_time,
                  next_visit_treatment_id, next_visit_doctor_id, care_note
           FROM patients
           ORDER BY id`,
        ),
        pool.query<PackageRow>(
          `SELECT id, patient_id, treatment_id, treatment_name, practitioner_id,
                  sessions_total, sessions_used,
                  to_char(purchased_on, 'YYYY-MM-DD') AS purchased_on,
                  to_char(expires_on, 'YYYY-MM-DD') AS expires_on
           FROM session_packages
           ORDER BY id`,
        ),
        pool.query<AppointmentRow>(
          `SELECT id, patient_id, treatment_id, doctor_id,
                  to_char(appointment_date, 'YYYY-MM-DD') AS appointment_date,
                  to_char(appointment_time, 'HH24:MI') AS appointment_time,
                  duration_minutes, room, status, note
           FROM appointments
           WHERE patient_id IS NOT NULL
           ORDER BY appointment_date, appointment_time, id`,
        ),
        pool.query<StockRow>(
          `SELECT id, name, brand, category, unit, quantity, reorder_at, lot,
                  to_char(expiry, 'YYYY-MM-DD') AS expiry, location
           FROM inventory_stock
           ORDER BY id`,
        ),
      ]);

    const doctors = doctorsResult.rows.map(mapDoctor);
    const treatments = treatmentsResult.rows.map(mapTreatment);
    const patients = patientsResult.rows.map(mapPatient);
    const sessionPackages = packagesResult.rows.map(mapPackage);
    const appointments = appointmentsResult.rows.map(mapAppointment);
    const stockItems = stockResult.rows.map(mapStock);

    if (doctors.length === 0 || treatments.length === 0 || patients.length === 0) {
      return fallbackSnapshot();
    }

    return {
      source: "database",
      doctors,
      treatments,
      patients,
      sessionPackages,
      appointments,
      stockItems,
    };
  } catch (error) {
    console.error(
      "Clinic database read failed; using mock fallback:",
      error instanceof Error ? error.message : "unknown error",
    );
    return fallbackSnapshot();
  }
}

export async function listTreatmentLogs(
  patientId?: string,
): Promise<TreatmentLogRecord[] | null> {
  const pool = getDbPool();
  if (!pool) return null;

  const result = patientId
    ? await pool.query<TreatmentLogRow>(
        `SELECT id::text AS id, patient_id, zone_id, zone_label, zone_index, mode,
                dose, unit, notes,
                to_char(logged_at AT TIME ZONE 'Europe/Zurich', 'HH24:MI') AS time_label,
                logged_at
         FROM treatment_logs_3d
         WHERE patient_id = $1
         ORDER BY logged_at DESC`,
        [patientId],
      )
    : await pool.query<TreatmentLogRow>(
        `SELECT id::text AS id, patient_id, zone_id, zone_label, zone_index, mode,
                dose, unit, notes,
                to_char(logged_at AT TIME ZONE 'Europe/Zurich', 'HH24:MI') AS time_label,
                logged_at
         FROM treatment_logs_3d
         ORDER BY logged_at DESC
         LIMIT 200`,
      );

  return result.rows.map(mapTreatmentLog);
}

export async function listConsentSignatures(
  patientId?: string,
): Promise<ConsentRecord[] | null> {
  const pool = getDbPool();
  if (!pool) return null;

  const result = patientId
    ? await pool.query<ConsentRow>(
        `SELECT id::text AS id, patient_id, patient_name, treatment_name,
                doctor_name, signed_at, created_at
         FROM consent_signatures
         WHERE patient_id = $1
         ORDER BY signed_at DESC`,
        [patientId],
      )
    : await pool.query<ConsentRow>(
        `SELECT id::text AS id, patient_id, patient_name, treatment_name,
                doctor_name, signed_at, created_at
         FROM consent_signatures
         ORDER BY signed_at DESC
         LIMIT 200`,
      );

  return result.rows.map(mapConsent);
}

/* ------------------------------ Writes ------------------------------ */

export async function createBooking(
  input: NewBookingInput,
): Promise<{ ok: true; booking: CreatedBooking } | { ok: false; error: string }> {
  const pool = getDbPool();
  if (!pool) return { ok: false, error: "Database is not configured." };

  const patientName = input.patientName.trim();
  const patientEmail = input.patientEmail.trim().toLowerCase();
  const patientPhone = input.patientPhone.trim();
  const treatmentId = input.treatmentId.trim();
  const doctorId = input.doctorId.trim();
  const appointmentDate = input.appointmentDate.trim();
  const appointmentTime = input.appointmentTime.trim();
  const notes = (input.notes ?? "").trim().slice(0, 1000);
  const durationMinutes = Math.min(
    240,
    Math.max(10, Math.round(Number(input.durationMinutes) || 40)),
  );

  if (patientName.length < 2 || patientName.length > 160) {
    return { ok: false, error: "Enter a valid patient name." };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(patientEmail) || patientEmail.length > 254) {
    return { ok: false, error: "Enter a valid email address." };
  }
  if (patientPhone.replace(/\D/g, "").length < 7 || patientPhone.length > 60) {
    return { ok: false, error: "Enter a valid phone number." };
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(appointmentDate)) {
    return { ok: false, error: "Choose a valid appointment date." };
  }
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(appointmentTime)) {
    return { ok: false, error: "Choose a valid appointment time." };
  }

  const exists = await pool.query<QueryResultRow>(
    `SELECT
       EXISTS (SELECT 1 FROM treatments WHERE id = $1) AS treatment_ok,
       EXISTS (SELECT 1 FROM doctors WHERE id = $2) AS doctor_ok`,
    [treatmentId, doctorId],
  );
  if (!exists.rows[0]?.treatment_ok || !exists.rows[0]?.doctor_ok) {
    return { ok: false, error: "Unknown treatment or doctor." };
  }

  const reference = `NUV-${randomBytes(3).toString("hex").toUpperCase()}`;
  const id = `apt-${randomUUID()}`;

  const result = await pool.query<BookingRow>(
    `INSERT INTO appointments (
       id, reference, patient_name, patient_email, patient_phone,
       treatment_id, doctor_id, appointment_date, appointment_time,
       duration_minutes, room, status, note, source
     )
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8::date, $9::time, $10, 'Room 01', 'Confirmed', $11, 'website')
     RETURNING id, reference, patient_name, patient_email, patient_phone,
               treatment_id, doctor_id,
               to_char(appointment_date, 'YYYY-MM-DD') AS appointment_date,
               to_char(appointment_time, 'HH24:MI') AS appointment_time,
               duration_minutes, room, status, note, created_at`,
    [
      id,
      reference,
      patientName,
      patientEmail,
      patientPhone,
      treatmentId,
      doctorId,
      appointmentDate,
      appointmentTime,
      durationMinutes,
      notes,
    ],
  );

  const row = result.rows[0];
  return {
    ok: true,
    booking: {
      id: row.id,
      reference: row.reference,
      patientName: row.patient_name,
      patientEmail: row.patient_email,
      patientPhone: row.patient_phone,
      treatmentId: row.treatment_id,
      doctorId: row.doctor_id,
      appointmentDate: row.appointment_date,
      appointmentTime: row.appointment_time,
      durationMinutes: toNumber(row.duration_minutes),
      room: row.room,
      status: row.status,
      notes: row.note ?? "",
      createdAt: toIsoString(row.created_at),
    },
  };
}

export async function logSessionForPackage(
  packageId: string,
): Promise<SessionPackage | null> {
  const pool = getDbPool();
  if (!pool) return null;

  const result = await pool.query<PackageRow>(
    `UPDATE session_packages
     SET sessions_used = sessions_used + 1
     WHERE id = $1 AND sessions_used < sessions_total
     RETURNING id, patient_id, treatment_id, treatment_name, practitioner_id,
               sessions_total, sessions_used,
               to_char(purchased_on, 'YYYY-MM-DD') AS purchased_on,
               to_char(expires_on, 'YYYY-MM-DD') AS expires_on`,
    [packageId],
  );

  return result.rows[0] ? mapPackage(result.rows[0]) : null;
}

export async function updateStockQuantity(
  itemId: string,
  delta: number,
): Promise<StockItem | null> {
  const pool = getDbPool();
  if (!pool) return null;

  const safeDelta = Math.trunc(delta);
  if (!Number.isFinite(safeDelta) || safeDelta === 0 || Math.abs(safeDelta) > 1000) {
    return null;
  }

  const result = await pool.query<StockRow>(
    `UPDATE inventory_stock
     SET quantity = GREATEST(0, quantity + $2::int), updated_at = now()
     WHERE id = $1
     RETURNING id, name, brand, category, unit, quantity, reorder_at, lot,
               to_char(expiry, 'YYYY-MM-DD') AS expiry, location`,
    [itemId, safeDelta],
  );

  return result.rows[0] ? mapStock(result.rows[0]) : null;
}

export async function createTreatmentLog(
  input: NewTreatmentLogInput,
): Promise<
  { ok: true; entry: TreatmentLogRecord } | { ok: false; error: string }
> {
  const pool = getDbPool();
  if (!pool) return { ok: false, error: "Database is not configured." };

  const patientId = input.patientId.trim();
  const zoneId = input.zoneId.trim();
  const zoneLabel = input.zoneLabel.trim();
  const zoneIndex = input.zoneIndex.trim();
  const mode = input.mode.trim() as TreatmentLogMode;
  const notes = (input.notes ?? "").trim().slice(0, 280);
  const dose = Number(input.dose);

  if (!patientId || !zoneId || !zoneLabel || !zoneIndex) {
    return { ok: false, error: "Choose a patient and treatment zone." };
  }
  if (!(mode in MODE_LIMITS)) {
    return { ok: false, error: "Choose a valid treatment type." };
  }
  if (!Number.isFinite(dose) || dose <= 0 || dose > MODE_LIMITS[mode].max) {
    return { ok: false, error: `Enter a valid ${mode.toLowerCase()} dose.` };
  }

  const result = await pool.query<TreatmentLogRow>(
    `INSERT INTO treatment_logs_3d (
       patient_id, zone_id, zone_label, zone_index, mode, dose, unit, notes
     )
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
     RETURNING id::text AS id, patient_id, zone_id, zone_label, zone_index, mode,
               dose, unit, notes,
               to_char(logged_at AT TIME ZONE 'Europe/Zurich', 'HH24:MI') AS time_label,
               logged_at`,
    [patientId, zoneId, zoneLabel, zoneIndex, mode, dose, MODE_LIMITS[mode].unit, notes],
  );

  return { ok: true, entry: mapTreatmentLog(result.rows[0]) };
}

export async function deleteTreatmentLog(id: string): Promise<boolean> {
  const pool = getDbPool();
  if (!pool) return false;

  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)) {
    return false;
  }

  const result = await pool.query<QueryResultRow>(
    `DELETE FROM treatment_logs_3d WHERE id = $1::uuid RETURNING id::text AS id`,
    [id],
  );
  return (result.rowCount ?? 0) > 0;
}

export async function createConsentSignature(
  input: NewConsentInput,
): Promise<{ ok: true; consent: ConsentRecord } | { ok: false; error: string }> {
  const pool = getDbPool();
  if (!pool) return { ok: false, error: "Database is not configured." };

  const patientId = input.patientId.trim();
  const patientName = input.patientName.trim().slice(0, 160);
  const treatmentName = input.treatmentName.trim().slice(0, 160);
  const doctorName = input.doctorName.trim().slice(0, 160);
  const signatureDataUrl = input.signatureDataUrl.trim();
  const signedAtDate = input.signedAt ? new Date(input.signedAt) : new Date();
  const signedAt = Number.isNaN(signedAtDate.getTime())
    ? new Date()
    : signedAtDate;

  if (!patientId || !patientName || !treatmentName || !doctorName) {
    return { ok: false, error: "Consent details are incomplete." };
  }
  if (
    !signatureDataUrl.startsWith("data:image/") ||
    signatureDataUrl.length > 3_000_000
  ) {
    return { ok: false, error: "The signature image is not valid." };
  }

  const result = await pool.query<ConsentRow>(
    `INSERT INTO consent_signatures (
       patient_id, patient_name, treatment_name, doctor_name,
       signature_data_url, signed_at
     )
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING id::text AS id, patient_id, patient_name, treatment_name,
               doctor_name, signed_at, created_at`,
    [
      patientId,
      patientName,
      treatmentName,
      doctorName,
      signatureDataUrl,
      signedAt.toISOString(),
    ],
  );

  return { ok: true, consent: mapConsent(result.rows[0]) };
}
