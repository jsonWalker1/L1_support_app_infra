// ============================================
// Dashboard Routes
// ============================================

import express from 'express';
import {
  getDashboardStats,
  getTopLocations,
  getUrgentTickets
} from '../controllers/dashboardController.js';
import { asyncHandler } from '../middleware/errorHandler.js';

const router = express.Router();

// GET /api/dashboard/stats - Získání dashboard statistik
router.get('/stats', asyncHandler(getDashboardStats));

// GET /api/dashboard/locations - Získání nejčastějších lokací
router.get('/locations', asyncHandler(getTopLocations));

// GET /api/dashboard/urgent - Získání urgentních ticketů
router.get('/urgent', asyncHandler(getUrgentTickets));

export default router;

