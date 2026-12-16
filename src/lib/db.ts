import { Pool } from "@neondatabase/serverless";

const globalForDb = globalThis as unknown as {
  nuvNeonPool?: Pool;
};

export function isDatabaseConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL?.trim());
}

/**
 * Returns a shared Neon pool when DATABASE_URL is configured.
 * Returns null when the variable is missing so callers can use the mock fallback.
 */
export function getDbPool(): Pool | null {
  const connectionString = process.env.DATABASE_URL?.trim();
  if (!connectionString) return null;

  if (!globalForDb.nuvNeonPool) {
    globalForDb.nuvNeonPool = new Pool({
      connectionString,
      max: 5,
    });
  }

  return globalForDb.nuvNeonPool;
}
