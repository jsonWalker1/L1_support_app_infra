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

// GET /api/dashboard/stats - dashboard statistics
router.get('/stats', asyncHandler(getDashboardStats));

// GET /api/dashboard/locations - most common locations
router.get('/locations', asyncHandler(getTopLocations));

// GET /api/dashboard/urgent - urgent tickets
router.get('/urgent', asyncHandler(getUrgentTickets));

export default router;

