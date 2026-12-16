/**
 * Quick Neon Postgres check: verifies the eight clinic tables and prints row counts.
 *
 * Run with: npm run db:check
 */
import { Pool } from "@neondatabase/serverless";

try {
  process.loadEnvFile(".env.local");
} catch {
  // .env.local is optional when DATABASE_URL is already set by the host.
}

const connectionString = process.env.DATABASE_URL?.trim();
if (!connectionString) {
  console.error("DATABASE_URL is missing. Add it to .env.local before running db:check.");
  process.exit(1);
}

const REQUIRED_TABLES = [
  "patients",
  "doctors",
  "treatments",
  "session_packages",
  "appointments",
  "inventory_stock",
  "treatment_logs_3d",
  "consent_signatures",
];

const pool = new Pool({ connectionString, max: 1 });

try {
  const existingResult = await pool.query(
    `SELECT table_name
     FROM information_schema.tables
     WHERE table_schema = 'public' AND table_name = ANY($1::text[])
     ORDER BY table_name`,
    [REQUIRED_TABLES],
  );
  const existing = new Set(existingResult.rows.map((row) => row.table_name));
  const missing = REQUIRED_TABLES.filter((table) => !existing.has(table));

  if (missing.length > 0) {
    console.error(`Missing tables: ${missing.join(", ")}`);
    process.exitCode = 1;
  }

  console.log("Table                 Rows");
  console.log("--------------------- ----");
  for (const table of REQUIRED_TABLES) {
    if (!existing.has(table)) continue;
    const result = await pool.query(`SELECT COUNT(*)::int AS count FROM ${table}`);
    const count = result.rows[0]?.count ?? 0;
    console.log(`${table.padEnd(21)} ${String(count).padStart(4)}`);
    if (count === 0) process.exitCode = 1;
  }

  if (process.exitCode !== 1) {
    console.log("All 8 tables exist and contain rows.");
  }
} catch (error) {
  console.error("Database check failed:", error instanceof Error ? error.message : error);
  process.exitCode = 1;
} finally {
  await pool.end();
}
