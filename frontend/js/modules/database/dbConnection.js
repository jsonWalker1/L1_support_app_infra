// ============================================
// Database Connection Module
// ============================================

import pg from 'pg';
const { Pool } = pg;

import { getConnectionConfig } from '../../../database/config.js';

// Vytvoření connection poolu
let pool = null;

/**
 * Získání nebo vytvoření database connection poolu
 * @returns {pg.Pool} PostgreSQL connection pool
 */
export function getPool() {
  if (!pool) {
    const config = getConnectionConfig();
    
    pool = new Pool({
      user: config.user,
      password: config.password,
      host: config.host,
      port: config.port,
      database: config.database,
      ssl: config.ssl,
      max: 20, // Maximální počet klientů v poolu
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 2000,
    });
    
    // Error handling
    pool.on('error', (err) => {
      console.error('Unexpected error on idle client', err);
    });
  }
  
  return pool;
}

/**
 * Testování připojení k databázi
 * @returns {Promise<boolean>} True pokud je připojení úspěšné
 */
export async function testConnection() {
  try {
    const pool = getPool();
    const result = await pool.query('SELECT NOW()');
    console.log('Database connection successful:', result.rows[0]);
    return true;
  } catch (error) {
    console.error('Database connection failed:', error);
    return false;
  }
}

/**
 * Zavření všech připojení v poolu
 * @returns {Promise<void>}
 */
export async function closePool() {
  if (pool) {
    await pool.end();
    pool = null;
    console.log('Database pool closed');
  }
}

