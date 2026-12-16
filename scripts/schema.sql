-- NUV Aesthetics — Neon Postgres schema
-- Safe to run more than once. Tables are created only when they do not exist.

CREATE TABLE IF NOT EXISTS doctors (
  id text PRIMARY KEY,
  name text NOT NULL,
  role text NOT NULL,
  credentials text NOT NULL,
  focus jsonb NOT NULL DEFAULT '[]'::jsonb,
  bio text NOT NULL DEFAULT '',
  image text NOT NULL,
  years integer NOT NULL DEFAULT 0,
  languages jsonb NOT NULL DEFAULT '[]'::jsonb,
  slots jsonb NOT NULL DEFAULT '[]'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS treatments (
  id text PRIMARY KEY,
  name text NOT NULL,
  short_name text NOT NULL,
  tagline text NOT NULL,
  category text NOT NULL,
  description text NOT NULL,
  duration text NOT NULL,
  duration_minutes integer NOT NULL,
  recommended text NOT NULL,
  from_price numeric(10, 2) NOT NULL,
  price_note text NOT NULL,
  package_price numeric(10, 2) NOT NULL,
  package_sessions integer NOT NULL,
  package_label text NOT NULL,
  includes jsonb NOT NULL DEFAULT '[]'::jsonb,
  pre_care jsonb NOT NULL DEFAULT '[]'::jsonb,
  ideal_for text NOT NULL,
  doctor_ids jsonb NOT NULL DEFAULT '[]'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS patients (
  id text PRIMARY KEY,
  name text NOT NULL,
  age integer NOT NULL,
  email text NOT NULL,
  phone text NOT NULL,
  joined date NOT NULL,
  skin_type text NOT NULL,
  concerns jsonb NOT NULL DEFAULT '[]'::jsonb,
  doctor_id text NOT NULL REFERENCES doctors(id),
  status text NOT NULL CHECK (status IN ('Active', 'Follow-up', 'New')),
  next_visit_day_offset integer NOT NULL DEFAULT 0,
  next_visit_time time NOT NULL,
  next_visit_treatment_id text NOT NULL REFERENCES treatments(id),
  next_visit_doctor_id text NOT NULL REFERENCES doctors(id),
  care_note text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS session_packages (
  id text PRIMARY KEY,
  patient_id text NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  treatment_id text NOT NULL REFERENCES treatments(id),
  treatment_name text NOT NULL,
  practitioner_id text NOT NULL REFERENCES doctors(id),
  sessions_total integer NOT NULL CHECK (sessions_total > 0),
  sessions_used integer NOT NULL DEFAULT 0 CHECK (sessions_used >= 0 AND sessions_used <= sessions_total),
  purchased_on date NOT NULL,
  expires_on date NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS appointments (
  id text PRIMARY KEY,
  reference text UNIQUE,
  patient_id text REFERENCES patients(id) ON DELETE SET NULL,
  patient_name text,
  patient_email text,
  patient_phone text,
  treatment_id text NOT NULL REFERENCES treatments(id),
  doctor_id text NOT NULL REFERENCES doctors(id),
  appointment_date date NOT NULL,
  appointment_time time NOT NULL,
  duration_minutes integer NOT NULL DEFAULT 40,
  room text NOT NULL DEFAULT 'Room 01',
  status text NOT NULL DEFAULT 'Confirmed'
    CHECK (status IN ('Confirmed', 'Arrived', 'In treatment', 'Completed')),
  note text,
  source text NOT NULL DEFAULT 'seed' CHECK (source IN ('seed', 'website', 'workspace')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS inventory_stock (
  id text PRIMARY KEY,
  name text NOT NULL,
  brand text NOT NULL,
  category text NOT NULL,
  unit text NOT NULL,
  quantity integer NOT NULL DEFAULT 0 CHECK (quantity >= 0),
  reorder_at integer NOT NULL DEFAULT 0 CHECK (reorder_at >= 0),
  lot text NOT NULL,
  expiry date NOT NULL,
  location text NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS treatment_logs_3d (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id text NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  zone_id text NOT NULL,
  zone_label text NOT NULL,
  zone_index text NOT NULL,
  mode text NOT NULL CHECK (mode IN ('Botox', 'Filler', 'Laser')),
  dose numeric(10, 2) NOT NULL CHECK (dose > 0),
  unit text NOT NULL,
  notes text NOT NULL DEFAULT '',
  logged_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS consent_signatures (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id text NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  patient_name text NOT NULL,
  treatment_name text NOT NULL,
  doctor_name text NOT NULL,
  signature_data_url text NOT NULL,
  signed_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_patients_doctor_id ON patients(doctor_id);
CREATE INDEX IF NOT EXISTS idx_session_packages_patient_id ON session_packages(patient_id);
CREATE INDEX IF NOT EXISTS idx_appointments_date ON appointments(appointment_date);
CREATE INDEX IF NOT EXISTS idx_appointments_doctor_id ON appointments(doctor_id);
CREATE INDEX IF NOT EXISTS idx_treatment_logs_patient_id ON treatment_logs_3d(patient_id);
CREATE INDEX IF NOT EXISTS idx_consent_signatures_patient_id ON consent_signatures(patient_id, signed_at DESC);
