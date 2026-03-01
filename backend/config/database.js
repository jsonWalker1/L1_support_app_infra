// ============================================
// Database Configuration
// ============================================

import pg from 'pg';
const { Pool } = pg;

/**
 * Vytvoření PostgreSQL connection poolu
 * Railway automaticky poskytuje DATABASE_URL nebo jednotlivé variables
 */
function createPool() {
  let config;
  
  // Railway obvykle poskytuje DATABASE_URL s celým connection stringem
  if (process.env.DATABASE_URL) {
    config = {
      connectionString: process.env.DATABASE_URL,
      ssl: {
        rejectUnauthorized: false
      },
      max: 20,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 2000,
    };
    console.log('🔌 Using DATABASE_URL from Railway');
  } else {
    // Fallback na jednotlivé proměnné (Railway je může poskytnout automaticky)
    config = {
      user: process.env.PGUSER || process.env.POSTGRES_USER || '',
      password: process.env.PGPASSWORD || process.env.POSTGRES_PASSWORD || '',
      host: process.env.PGHOST || process.env.RAILWAY_TCP_PROXY_DOMAIN || 'localhost',
      port: parseInt(process.env.PGPORT || process.env.RAILWAY_TCP_PROXY_PORT || '5432', 10),
      database: process.env.PGDATABASE || process.env.POSTGRES_DB || 'railway',
      ssl: (process.env.PGHOST || process.env.RAILWAY_TCP_PROXY_DOMAIN) ? { rejectUnauthorized: false } : false,
      max: 20,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 2000,
    };
    console.log('🔌 Using individual database variables');
  }
  
  const pool = new Pool(config);
  
  // Error handling
  pool.on('error', (err) => {
    console.error('Unexpected error on idle client', err);
  });
  
  return pool;
}

// Singleton instance
let poolInstance = null;

/**
 * Získání database pool instance
 * @returns {pg.Pool} PostgreSQL connection pool
 */
export function getPool() {
  if (!poolInstance) {
    poolInstance = createPool();
  }
  return poolInstance;
}

/**
 * Testování připojení k databázi
 * @returns {Promise<boolean>} True pokud je připojení úspěšné
 */
export async function testConnection() {
  try {
    const pool = getPool();
    const result = await pool.query('SELECT NOW()');
    console.log('✅ Database connection successful:', result.rows[0].now);
    return true;
  } catch (error) {
    console.error('❌ Database connection failed:', error.message);
    return false;
  }
}

/**
 * Zavření všech připojení v poolu
 * @returns {Promise<void>}
 */
export async function closePool() {
  if (poolInstance) {
    await poolInstance.end();
    poolInstance = null;
    console.log('Database pool closed');
  }
}

