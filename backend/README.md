# Backend API

Modulární Express.js backend pro L1 Support Manager.

## Struktura

```
backend/
├── config/          # Konfigurace (database, server)
├── controllers/     # Business logika (ticketController, dashboardController)
├── middleware/      # Middleware (errorHandler, validation)
├── routes/          # API routes (tickets, dashboard)
├── utils/           # Utility funkce
└── server.js        # Hlavní server soubor
```

## API Endpoints

### Tickets

- `GET /api/tickets` - Získání všech ticketů (s filtry: ?status=open&priority=high&search=text)
- `GET /api/tickets/:id` - Získání ticketu podle ID
- `POST /api/tickets` - Vytvoření nového ticketu
- `PUT /api/tickets/:id` - Aktualizace ticketu
- `DELETE /api/tickets/:id` - Smazání ticketu

### Dashboard

- `GET /api/dashboard/stats` - Dashboard statistiky
- `GET /api/dashboard/locations` - Nejčastější lokace (?limit=5)
- `GET /api/dashboard/urgent` - Urgentní tickety (?limit=5)

### Health Check

- `GET /api/health` - Kontrola stavu serveru

## Spuštění

```bash
# Development
npm run dev:backend

# Production
npm start
```

## Environment Variables

Potřebné pro Railway:
- `PGUSER` - PostgreSQL username
- `POSTGRES_PASSWORD` - PostgreSQL password
- `RAILWAY_TCP_PROXY_DOMAIN` - Railway TCP proxy domain
- `RAILWAY_TCP_PROXY_PORT` - Railway TCP proxy port
- `PGDATABASE` - Database name
- `PORT` - Server port (Railway automaticky nastaví)
- `NODE_ENV` - Environment (development/production)

