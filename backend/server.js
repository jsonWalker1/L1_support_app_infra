import express from 'express';
import { fileURLToPath } from 'url';

import { serverConfig } from './config/server.js';
import { getPool } from './config/database.js';
import { asyncHandler, errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import dashboardRoutes from './routes/dashboard.js';
import ticketRoutes from './routes/tickets.js';

const app = express();

app.use(express.json());
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Reports whether the server can reach the database
app.get('/api/health', asyncHandler(async (req, res) => {
  try {
    await getPool().query('SELECT 1');
    res.json({ success: true, database: 'ok' });
  } catch (error) {
    console.error('Health check failed:', error.message);
    res.status(503).json({ success: false, database: 'unavailable' });
  }
}));

app.use('/api/tickets', ticketRoutes);
app.use('/api/dashboard', dashboardRoutes);

// On the server Nginx serves the frontend. This is for local development.
app.use(express.static(fileURLToPath(new URL('../frontend', import.meta.url))));

app.use(notFoundHandler);
app.use(errorHandler);

app.listen(serverConfig.port, serverConfig.host, () => {
  console.log(`Server is running on http://${serverConfig.host}:${serverConfig.port}`);
});
