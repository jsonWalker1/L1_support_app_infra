import pg from 'pg';

let pool = null;

/**
 * Returns the shared PostgreSQL connection pool.
 *
 * Uses DATABASE_URL, or the standard PGHOST, PGPORT, PGUSER, PGPASSWORD and
 * PGDATABASE variables, which the pg library reads by itself.
 */
export function getPool() {
  if (!pool) {
    pool = new pg.Pool({
      ...(process.env.DATABASE_URL && { connectionString: process.env.DATABASE_URL }),
      max: 20,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 2000,
    });
    pool.on('error', (error) => console.error('Idle database client failed:', error.message));
  }
  return pool;
}
