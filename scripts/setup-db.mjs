/**
 * Creates the NUV Aesthetics tables in Neon Postgres and seeds initial data.
 *
 * Run with: npm run db:setup
 * Reads DATABASE_URL from .env.local or the current environment.
 * The credential is never printed.
 */
import fs from "node:fs";
import vm from "node:vm";
import ts from "typescript";
import { Pool } from "@neondatabase/serverless";

try {
  process.loadEnvFile(".env.local");
} catch {
  // .env.local is optional when DATABASE_URL is already set by the host.
}

const connectionString = process.env.DATABASE_URL?.trim();
if (!connectionString) {
  console.error("DATABASE_URL is missing. Add it to .env.local before running db:setup.");
  process.exit(1);
}

function loadMockClinicData() {
  const source = fs.readFileSync("src/data/mockClinicData.ts", "utf8");
  const output = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
    },
  }).outputText;

  const loadedModule = { exports: {} };
  const evaluate = new vm.Script(
    `(function (exports, require, module) {\n${output}\n})`,
    { filename: "mockClinicData.js" },
  ).runInThisContext();

  evaluate(loadedModule.exports, () => {
    throw new Error("mockClinicData.ts must not import other modules");
  }, loadedModule);

  return loadedModule.exports;
}

function signatureDataUrl() {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="140" viewBox="0 0 480 140">
  <path d="M28 94 C58 38, 78 34, 88 78 C96 112, 120 112, 146 62 C164 28, 190 44, 178 80 C170 102, 150 102, 164 74 C180 44, 206 54, 214 82 C222 106, 242 96, 252 70 C262 44, 286 48, 282 74 C278 98, 258 98, 284 82 C308 66, 330 68, 344 78 C354 86, 370 84, 392 70 C414 56, 438 68, 454 78"
        fill="none" stroke="#1e1c1a" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
}

const json = (value) => JSON.stringify(value ?? []);
const {
  DOCTORS,
  TREATMENTS,
  PATIENTS,
  TODAY_SCHEDULE,
  SESSION_PACKAGES,
  STOCK_ITEMS,
} = loadMockClinicData();

const patientById = new Map(PATIENTS.map((patient) => [patient.id, patient]));
const signature = signatureDataUrl();

const TREATMENT_LOGS = [
  {
    id: "11111111-1111-4111-8111-111111111101",
    patientId: "nuv-1043",
    zoneId: "glabella",
    zoneLabel: "Glabella",
    zoneIndex: "02",
    mode: "Botox",
    dose: 18,
    unit: "U",
    notes: "Conservative upper-face dosing. Reviewed brow movement and symmetry.",
    daysAgo: 0,
  },
  {
    id: "11111111-1111-4111-8111-111111111102",
    patientId: "nuv-1043",
    zoneId: "midface",
    zoneLabel: "Mid-face",
    zoneIndex: "04",
    mode: "Filler",
    dose: 1,
    unit: "ml",
    notes: "1 syringe mid-face support. Two-week review booked.",
    daysAgo: 0,
  },
  {
    id: "11111111-1111-4111-8111-111111111103",
    patientId: "nuv-1044",
    zoneId: "midface",
    zoneLabel: "Mid-face",
    zoneIndex: "04",
    mode: "Laser",
    dose: 3,
    unit: "passes",
    notes: "1064 nm low-fluence pico. Test patch complete; no adverse reaction.",
    daysAgo: 0,
  },
  {
    id: "11111111-1111-4111-8111-111111111104",
    patientId: "nuv-1047",
    zoneId: "jawline",
    zoneLabel: "Jawline",
    zoneIndex: "07",
    mode: "Botox",
    dose: 25,
    unit: "U",
    notes: "Masseter reduction. Review symmetry and bite tomorrow.",
    daysAgo: 1,
  },
];

const CONSENTS = [
  {
    id: "22222222-2222-4222-8222-222222222201",
    patientId: "nuv-1042",
    treatmentName: "Laser Hair Removal",
    doctorName: "Dr. Elena Vogt",
    daysAgo: 2,
  },
  {
    id: "22222222-2222-4222-8222-222222222202",
    patientId: "nuv-1043",
    treatmentName: "Dermal Fillers & Botox",
    doctorName: "Dr. Marc Keller",
    daysAgo: 1,
  },
];

const pool = new Pool({ connectionString, max: 3 });

async function seed() {
  const schema = fs.readFileSync(new URL("./schema.sql", import.meta.url), "utf8");
  await pool.query(schema);

  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    for (const doctor of DOCTORS) {
      await client.query(
        `INSERT INTO doctors (id, name, role, credentials, focus, bio, image, years, languages, slots)
         VALUES ($1, $2, $3, $4, $5::jsonb, $6, $7, $8, $9::jsonb, $10::jsonb)
         ON CONFLICT (id) DO UPDATE SET
           name = EXCLUDED.name,
           role = EXCLUDED.role,
           credentials = EXCLUDED.credentials,
           focus = EXCLUDED.focus,
           bio = EXCLUDED.bio,
           image = EXCLUDED.image,
           years = EXCLUDED.years,
           languages = EXCLUDED.languages,
           slots = EXCLUDED.slots`,
        [
          doctor.id,
          doctor.name,
          doctor.role,
          doctor.credentials,
          json(doctor.focus),
          doctor.bio,
          doctor.image,
          doctor.years,
          json(doctor.languages),
          json(doctor.slots),
        ],
      );
    }

    for (const treatment of TREATMENTS) {
      await client.query(
        `INSERT INTO treatments (
           id, name, short_name, tagline, category, description, duration,
           duration_minutes, recommended, from_price, price_note, package_price,
           package_sessions, package_label, includes, pre_care, ideal_for, doctor_ids
         )
         VALUES (
           $1, $2, $3, $4, $5, $6, $7,
           $8, $9, $10, $11, $12,
           $13, $14, $15::jsonb, $16::jsonb, $17, $18::jsonb
         )
         ON CONFLICT (id) DO UPDATE SET
           name = EXCLUDED.name,
           short_name = EXCLUDED.short_name,
           tagline = EXCLUDED.tagline,
           category = EXCLUDED.category,
           description = EXCLUDED.description,
           duration = EXCLUDED.duration,
           duration_minutes = EXCLUDED.duration_minutes,
           recommended = EXCLUDED.recommended,
           from_price = EXCLUDED.from_price,
           price_note = EXCLUDED.price_note,
           package_price = EXCLUDED.package_price,
           package_sessions = EXCLUDED.package_sessions,
           package_label = EXCLUDED.package_label,
           includes = EXCLUDED.includes,
           pre_care = EXCLUDED.pre_care,
           ideal_for = EXCLUDED.ideal_for,
           doctor_ids = EXCLUDED.doctor_ids`,
        [
          treatment.id,
          treatment.name,
          treatment.shortName,
          treatment.tagline,
          treatment.category,
          treatment.description,
          treatment.duration,
          treatment.durationMinutes,
          treatment.recommended,
          treatment.fromPrice,
          treatment.priceNote,
          treatment.packagePrice,
          treatment.packageSessions,
          treatment.packageLabel,
          json(treatment.includes),
          json(treatment.preCare),
          treatment.idealFor,
          json(treatment.doctorIds),
        ],
      );
    }

    for (const patient of PATIENTS) {
      await client.query(
        `INSERT INTO patients (
           id, name, age, email, phone, joined, skin_type, concerns, doctor_id,
           status, next_visit_day_offset, next_visit_time,
           next_visit_treatment_id, next_visit_doctor_id, care_note
         )
         VALUES (
           $1, $2, $3, $4, $5, $6::date, $7, $8::jsonb, $9,
           $10, $11, $12::time, $13, $14, $15
         )
         ON CONFLICT (id) DO UPDATE SET
           name = EXCLUDED.name,
           age = EXCLUDED.age,
           email = EXCLUDED.email,
           phone = EXCLUDED.phone,
           joined = EXCLUDED.joined,
           skin_type = EXCLUDED.skin_type,
           concerns = EXCLUDED.concerns,
           doctor_id = EXCLUDED.doctor_id,
           status = EXCLUDED.status,
           next_visit_day_offset = EXCLUDED.next_visit_day_offset,
           next_visit_time = EXCLUDED.next_visit_time,
           next_visit_treatment_id = EXCLUDED.next_visit_treatment_id,
           next_visit_doctor_id = EXCLUDED.next_visit_doctor_id,
           care_note = EXCLUDED.care_note`,
        [
          patient.id,
          patient.name,
          patient.age,
          patient.email,
          patient.phone,
          patient.joined,
          patient.skinType,
          json(patient.concerns),
          patient.doctorId,
          patient.status,
          patient.nextVisit.dayOffset,
          patient.nextVisit.time,
          patient.nextVisit.treatmentId,
          patient.nextVisit.doctorId,
          patient.careNote,
        ],
      );
    }

    for (const appointment of TODAY_SCHEDULE) {
      const patient = patientById.get(appointment.patientId);
      await client.query(
        `INSERT INTO appointments (
           id, reference, patient_id, patient_name, patient_email, patient_phone,
           treatment_id, doctor_id, appointment_date, appointment_time,
           duration_minutes, room, status, note, source
         )
         VALUES (
           $1, $2, $3, $4, $5, $6,
           $7, $8, CURRENT_DATE + $9::int, $10::time,
           $11, $12, $13, $14, 'seed'
         )
         ON CONFLICT (id) DO UPDATE SET
           reference = EXCLUDED.reference,
           patient_id = EXCLUDED.patient_id,
           patient_name = EXCLUDED.patient_name,
           patient_email = EXCLUDED.patient_email,
           patient_phone = EXCLUDED.patient_phone,
           treatment_id = EXCLUDED.treatment_id,
           doctor_id = EXCLUDED.doctor_id,
           appointment_date = EXCLUDED.appointment_date,
           appointment_time = EXCLUDED.appointment_time,
           duration_minutes = EXCLUDED.duration_minutes,
           room = EXCLUDED.room,
           status = EXCLUDED.status,
           note = EXCLUDED.note`,
        [
          appointment.id,
          `DEMO-${appointment.id.toUpperCase()}`,
          appointment.patientId,
          patient?.name ?? null,
          patient?.email ?? null,
          patient?.phone ?? null,
          appointment.treatmentId,
          appointment.doctorId,
          appointment.dayOffset,
          appointment.time,
          appointment.durationMinutes,
          appointment.room,
          appointment.status,
          appointment.note ?? null,
        ],
      );
    }

    for (const pkg of SESSION_PACKAGES) {
      await client.query(
        `INSERT INTO session_packages (
           id, patient_id, treatment_id, treatment_name, practitioner_id,
           sessions_total, sessions_used, purchased_on, expires_on
         )
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8::date, $9::date)
         ON CONFLICT (id) DO UPDATE SET
           patient_id = EXCLUDED.patient_id,
           treatment_id = EXCLUDED.treatment_id,
           treatment_name = EXCLUDED.treatment_name,
           practitioner_id = EXCLUDED.practitioner_id,
           sessions_total = EXCLUDED.sessions_total,
           sessions_used = EXCLUDED.sessions_used,
           purchased_on = EXCLUDED.purchased_on,
           expires_on = EXCLUDED.expires_on`,
        [
          pkg.id,
          pkg.patientId,
          pkg.treatmentId,
          pkg.treatmentName,
          pkg.practitionerId,
          pkg.sessionsTotal,
          pkg.sessionsUsed,
          pkg.purchasedOn,
          pkg.expiresOn,
        ],
      );
    }

    for (const item of STOCK_ITEMS) {
      await client.query(
        `INSERT INTO inventory_stock (
           id, name, brand, category, unit, quantity, reorder_at, lot, expiry, location
         )
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9::date, $10)
         ON CONFLICT (id) DO UPDATE SET
           name = EXCLUDED.name,
           brand = EXCLUDED.brand,
           category = EXCLUDED.category,
           unit = EXCLUDED.unit,
           quantity = EXCLUDED.quantity,
           reorder_at = EXCLUDED.reorder_at,
           lot = EXCLUDED.lot,
           expiry = EXCLUDED.expiry,
           location = EXCLUDED.location,
           updated_at = now()`,
        [
          item.id,
          item.name,
          item.brand,
          item.category,
          item.unit,
          item.quantity,
          item.reorderAt,
          item.lot,
          item.expiry,
          item.location,
        ],
      );
    }

    for (const log of TREATMENT_LOGS) {
      await client.query(
        `INSERT INTO treatment_logs_3d (
           id, patient_id, zone_id, zone_label, zone_index, mode, dose, unit, notes, logged_at
         )
         VALUES ($1::uuid, $2, $3, $4, $5, $6, $7, $8, $9, now() - ($10::int * interval '1 day'))
         ON CONFLICT (id) DO UPDATE SET
           patient_id = EXCLUDED.patient_id,
           zone_id = EXCLUDED.zone_id,
           zone_label = EXCLUDED.zone_label,
           zone_index = EXCLUDED.zone_index,
           mode = EXCLUDED.mode,
           dose = EXCLUDED.dose,
           unit = EXCLUDED.unit,
           notes = EXCLUDED.notes,
           logged_at = EXCLUDED.logged_at`,
        [
          log.id,
          log.patientId,
          log.zoneId,
          log.zoneLabel,
          log.zoneIndex,
          log.mode,
          log.dose,
          log.unit,
          log.notes,
          log.daysAgo,
        ],
      );
    }

    for (const consent of CONSENTS) {
      const patient = patientById.get(consent.patientId);
      await client.query(
        `INSERT INTO consent_signatures (
           id, patient_id, patient_name, treatment_name, doctor_name,
           signature_data_url, signed_at
         )
         VALUES ($1::uuid, $2, $3, $4, $5, $6, now() - ($7::int * interval '1 day'))
         ON CONFLICT (id) DO UPDATE SET
           patient_id = EXCLUDED.patient_id,
           patient_name = EXCLUDED.patient_name,
           treatment_name = EXCLUDED.treatment_name,
           doctor_name = EXCLUDED.doctor_name,
           signature_data_url = EXCLUDED.signature_data_url,
           signed_at = EXCLUDED.signed_at`,
        [
          consent.id,
          consent.patientId,
          patient?.name ?? consent.patientId,
          consent.treatmentName,
          consent.doctorName,
          signature,
          consent.daysAgo,
        ],
      );
    }

    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

try {
  await seed();
  console.log("Neon schema is ready and seed data is loaded.");
} catch (error) {
  console.error("Database setup failed:", error instanceof Error ? error.message : error);
  process.exitCode = 1;
} finally {
  await pool.end();
}
