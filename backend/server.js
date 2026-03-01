// ============================================
// Jednoduchý Express Server - Jeden testovací endpoint
// ============================================

import express from 'express';
import cors from 'cors';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Vytvoření Express aplikace
const app = express();

// ============================================
// Middleware
// ============================================

// CORS - povol všechny originy
app.use(cors());

// Body parser
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// ============================================
// API Routes
// ============================================

// Jednoduchý testovací endpoint
app.get('/api/test', (req, res) => {
  res.json({
    success: true,
    message: 'API funguje! 🎉',
    timestamp: new Date().toISOString(),
    data: {
      test: 'Toto je testovací endpoint',
      status: 'working'
    }
  });
});

// Endpoint pro inicializaci databáze (vytvoří tabulky a vloží testovací data)
app.post('/api/db/init', async (req, res) => {
  try {
    const { readFileSync } = await import('fs');
    const { getPool } = await import('./config/database.js');
    const pool = getPool();
    
    // Načtení SQL souborů
    const schemaPath = join(__dirname, '..', 'sql', 'schema.sql');
    const seedPath = join(__dirname, '..', 'sql', 'seed.sql');
    
    const schemaSQL = readFileSync(schemaPath, 'utf8');
    const seedSQL = readFileSync(seedPath, 'utf8');
    
    console.log('📝 Creating database tables...');
    
    // Spuštění schema (vytvoření tabulek)
    await pool.query(schemaSQL);
    console.log('✅ Database tables created');
    
    // Zkontroluj, zda už nejsou nějaká data
    const existingTickets = await pool.query('SELECT COUNT(*) as count FROM tickets');
    const ticketCount = parseInt(existingTickets.rows[0].count);
    
    if (ticketCount === 0) {
      console.log('📦 Inserting test data...');
      // Spuštění seed (testovací data)
      await pool.query(seedSQL);
      console.log('✅ Test data inserted');
    } else {
      console.log(`ℹ️  Database already has ${ticketCount} tickets, skipping seed`);
    }
    
    // Zkontroluj výsledek
    const tablesResult = await pool.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public'
      ORDER BY table_name
    `);
    
    const ticketsResult = await pool.query('SELECT COUNT(*) as count FROM tickets');
    const finalTicketCount = parseInt(ticketsResult.rows[0].count);
    
    res.json({
      success: true,
      message: 'Database initialized successfully! ✅',
      data: {
        tables_created: tablesResult.rows.map(row => row.table_name),
        tables_count: tablesResult.rows.length,
        tickets_count: finalTicketCount
      }
    });
  } catch (error) {
    console.error('Database initialization error:', error);
    res.status(500).json({
      success: false,
      message: 'Chyba při inicializaci databáze',
      error: {
        message: error.message,
        code: error.code,
        detail: error.detail
      }
    });
  }
});

// Návod endpoint - ukáže přesně, co nastavit na Railway
app.get('/api/setup-guide', (req, res) => {
  res.json({
    success: true,
    message: 'Návod pro nastavení Railway',
    steps: [
      {
        step: 1,
        title: 'Otevři Railway → PostgreSQL service → Variables',
        description: 'Zkopíruj si hodnoty těchto variables:',
        variables_to_copy: [
          'PGHOST (nebo RAILWAY_TCP_PROXY_DOMAIN)',
          'PGPORT (nebo RAILWAY_TCP_PROXY_PORT)',
          'PGUSER',
          'PGPASSWORD',
          'PGDATABASE'
        ]
      },
      {
        step: 2,
        title: 'Otevři Railway → Web service (frontend) → Variables',
        description: 'Přidej každou variable z kroku 1',
        action: 'Klikni "+ New Variable" a přidej každou variable s hodnotou z PostgreSQL service'
      },
      {
        step: 3,
        title: 'Ulož a počkej na redeploy',
        description: 'Railway automaticky redeployne aplikaci'
      },
      {
        step: 4,
        title: 'Otestuj',
        description: 'Otevři /api/debug/env a zkontroluj, že všechny variables jsou SET'
      }
    ],
    alternative: {
      title: 'Nebo použij Reference Variables (jednodušší)',
      steps: [
        'Railway → Web service → Variables',
        'Klikni "+ New Variable" → "Reference Variable"',
        'Vyber PostgreSQL service',
        'Vyber variable (PGHOST, PGPORT, atd.)',
        'Opakuj pro všechny variables'
      ]
    },
    current_status: {
      DATABASE_URL: process.env.DATABASE_URL ? 'SET ✅' : 'NOT SET ❌',
      PGHOST: process.env.PGHOST || process.env.RAILWAY_TCP_PROXY_DOMAIN || 'NOT SET ❌',
      PGPORT: process.env.PGPORT || process.env.RAILWAY_TCP_PROXY_PORT || 'NOT SET ❌',
      PGUSER: process.env.PGUSER || process.env.POSTGRES_USER || 'NOT SET ❌',
      PGPASSWORD: (process.env.PGPASSWORD || process.env.POSTGRES_PASSWORD) ? 'SET ✅' : 'NOT SET ❌',
      PGDATABASE: process.env.PGDATABASE || process.env.POSTGRES_DB || 'NOT SET ❌'
    }
  });
});

// Diagnostický endpoint - zobrazí environment variables (bez citlivých dat)
app.get('/api/debug/env', (req, res) => {
  // Zkontroluj všechny možné database variables
  const dbVars = {
    // DATABASE_URL (nejjednodušší způsob)
    DATABASE_URL: process.env.DATABASE_URL ? `SET (${process.env.DATABASE_URL.length} chars)` : 'NOT SET',
    
    // Railway automatické variables
    PGHOST: process.env.PGHOST || 'NOT SET',
    PGPORT: process.env.PGPORT || 'NOT SET',
    PGUSER: process.env.PGUSER || 'NOT SET',
    PGPASSWORD: process.env.PGPASSWORD ? 'SET (****)' : 'NOT SET',
    PGDATABASE: process.env.PGDATABASE || 'NOT SET',
    
    // Alternativní názvy
    POSTGRES_USER: process.env.POSTGRES_USER || 'NOT SET',
    POSTGRES_PASSWORD: process.env.POSTGRES_PASSWORD ? 'SET (****)' : 'NOT SET',
    POSTGRES_DB: process.env.POSTGRES_DB || 'NOT SET',
    
    // Railway TCP Proxy
    RAILWAY_TCP_PROXY_DOMAIN: process.env.RAILWAY_TCP_PROXY_DOMAIN || 'NOT SET',
    RAILWAY_TCP_PROXY_PORT: process.env.RAILWAY_TCP_PROXY_PORT || 'NOT SET',
    
    // Obecné
    PORT: process.env.PORT || 'NOT SET',
    NODE_ENV: process.env.NODE_ENV || 'NOT SET'
  };
  
  // Zkontroluj, zda máme DATABASE_URL nebo všechny jednotlivé variables
  const hasDatabaseUrl = !!process.env.DATABASE_URL;
  const hasIndividualVars = !!(process.env.PGHOST || process.env.RAILWAY_TCP_PROXY_DOMAIN) && 
                              !!(process.env.PGUSER || process.env.POSTGRES_USER) &&
                              !!(process.env.PGPASSWORD || process.env.POSTGRES_PASSWORD);
  
  res.json({
    success: true,
    message: 'Environment variables check',
    environment_variables: dbVars,
    can_connect: hasDatabaseUrl || hasIndividualVars,
    connection_method: hasDatabaseUrl ? 'DATABASE_URL' : (hasIndividualVars ? 'Individual variables' : 'MISSING'),
    hint: !hasDatabaseUrl && !hasIndividualVars 
      ? 'Na Railway: PostgreSQL service → Variables → zkopíruj variables do web service, nebo použij DATABASE_URL'
      : hasDatabaseUrl 
        ? '✅ Používá se DATABASE_URL'
        : '✅ Používají se jednotlivé variables'
  });
});

// Testovací endpoint pro databázi
app.get('/api/test-db', async (req, res) => {
  try {
    // Nejdřív zkontroluj, zda máme nějaký způsob připojení
    const hasDatabaseUrl = !!process.env.DATABASE_URL;
    const hasIndividualVars = !!(process.env.PGHOST || process.env.RAILWAY_TCP_PROXY_DOMAIN) && 
                                !!(process.env.PGUSER || process.env.POSTGRES_USER) &&
                                !!(process.env.PGPASSWORD || process.env.POSTGRES_PASSWORD);
    
    if (!hasDatabaseUrl && !hasIndividualVars) {
      return res.status(500).json({
        success: false,
        message: 'Chybí environment variables pro databázi',
        hint: 'Na Railway: PostgreSQL service → Variables → zkopíruj variables do web service, nebo použij DATABASE_URL',
        current_config: {
          DATABASE_URL: process.env.DATABASE_URL ? 'SET' : 'NOT SET',
          PGHOST: process.env.PGHOST || process.env.RAILWAY_TCP_PROXY_DOMAIN || 'NOT SET',
          PGUSER: process.env.PGUSER || process.env.POSTGRES_USER || 'NOT SET',
          PGPASSWORD: (process.env.PGPASSWORD || process.env.POSTGRES_PASSWORD) ? 'SET' : 'NOT SET',
          PGDATABASE: process.env.PGDATABASE || process.env.POSTGRES_DB || 'NOT SET'
        }
      });
    }
    
    const { getPool } = await import('./config/database.js');
    const pool = getPool();
    
    // Test 1: Základní připojení - získej aktuální čas z databáze
    const timeResult = await pool.query('SELECT NOW() as current_time, version() as pg_version');
    
    // Test 2: Zkontroluj, zda existuje tabulka tickets
    let ticketsTableExists = false;
    let ticketsCount = 0;
    try {
      const countResult = await pool.query('SELECT COUNT(*) as count FROM tickets');
      ticketsTableExists = true;
      ticketsCount = parseInt(countResult.rows[0].count);
    } catch (tableError) {
      // Tabulka neexistuje
      ticketsTableExists = false;
    }
    
    // Test 3: Zkontroluj všechny tabulky v databázi
    const tablesResult = await pool.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public'
      ORDER BY table_name
    `);
    
    res.json({
      success: true,
      message: 'Databáze funguje! ✅',
      data: {
        database_time: timeResult.rows[0].current_time,
        postgresql_version: timeResult.rows[0].pg_version.split(' ')[0] + ' ' + timeResult.rows[0].pg_version.split(' ')[1],
        tickets_table_exists: ticketsTableExists,
        tickets_count: ticketsCount,
        all_tables: tablesResult.rows.map(row => row.table_name),
        tables_count: tablesResult.rows.length
      }
    });
  } catch (error) {
    console.error('Database test error:', error);
    res.status(500).json({
      success: false,
      message: 'Chyba při připojení k databázi',
      error: {
        message: error.message,
        code: error.code,
        detail: error.detail,
        hint: error.hint
      },
      connection_config: {
        host: process.env.RAILWAY_TCP_PROXY_DOMAIN || 'NOT SET',
        port: process.env.RAILWAY_TCP_PROXY_PORT || 'NOT SET',
        database: process.env.PGDATABASE || 'NOT SET',
        user: process.env.PGUSER ? 'SET' : 'NOT SET',
        password: process.env.POSTGRES_PASSWORD ? 'SET' : 'NOT SET'
      },
      hint: 'Zkontroluj, zda jsou nastavené environment variables: PGUSER, POSTGRES_PASSWORD, RAILWAY_TCP_PROXY_DOMAIN, RAILWAY_TCP_PROXY_PORT, PGDATABASE'
    });
  }
});

// ============================================
// Static Files (pro frontend)
// ============================================

app.use(express.static(join(__dirname, '..')));

// ============================================
// Error Handling
// ============================================

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: {
      message: `Route ${req.method} ${req.path} not found`
    }
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({
    success: false,
    error: {
      message: err.message || 'Internal Server Error'
    }
  });
});

// ============================================
// Server Startup
// ============================================

const PORT = process.env.PORT || 3000;

app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Server běží na portu ${PORT}`);
  console.log(`🌐 API test endpoint: http://0.0.0.0:${PORT}/api/test`);
  console.log(`📄 Frontend: http://0.0.0.0:${PORT}/`);
});
