import { Pool } from 'pg';
import { attachDatabasePool } from '@vercel/functions';

const globalForDb = globalThis as unknown as {
  __buildwhatPool?: Pool;
};

/**
 * Shared pooled node-postgres client for Vercel Fluid compute.
 * Reads pooled DATABASE_URL strictly on the server (never exposed via VITE_*).
 */
export function getDbPool(): Pool {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error('DATABASE_URL is not configured in server environment.');
  }

  if (!globalForDb.__buildwhatPool) {
    const pool = new Pool({
      connectionString,
      max: 5,
      idleTimeoutMillis: 15_000,
      connectionTimeoutMillis: 10_000,
      ssl: { rejectUnauthorized: true },
    });
    attachDatabasePool(pool);
    globalForDb.__buildwhatPool = pool;
  }

  return globalForDb.__buildwhatPool;
}
