// ============================================
// Server Configuration
// ============================================

/**
 * Server configuration
 */
export const serverConfig = {
  port: process.env.PORT || 3000,
  nodeEnv: process.env.NODE_ENV || 'development',
  corsOrigin: process.env.CORS_ORIGIN || '*',
};

/**
 * Zkontroluje, zda jsou všechny potřebné environment variables nastavené
 * @returns {Object} { valid: boolean, missing: string[] }
 */
export function validateEnv() {
  const required = ['PGUSER', 'POSTGRES_PASSWORD', 'RAILWAY_TCP_PROXY_DOMAIN', 'RAILWAY_TCP_PROXY_PORT', 'PGDATABASE'];
  const missing = required.filter(key => !process.env[key]);
  
  return {
    valid: missing.length === 0,
    missing
  };
}

