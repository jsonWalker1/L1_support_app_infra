// ============================================
// Tickets Routes
// ============================================

import express from 'express';
import {
  getTickets,
  getTicketById,
  createTicket,
  updateTicket,
  deleteTicket
} from '../controllers/ticketController.js';
import { asyncHandler } from '../middleware/errorHandler.js';

const router = express.Router();

// ID musí být celé číslo v rozsahu databáze
router.param('id', (req, res, next, id) => {
  if (!/^\d{1,9}$/.test(id)) {
    return res.status(400).json({
      success: false,
      error: { message: 'Ticket ID must be a number' }
    });
  }
  next();
});

// GET /api/tickets - Získání všech ticketů
router.get('/', asyncHandler(getTickets));

// GET /api/tickets/:id - Získání ticketu podle ID
router.get('/:id', asyncHandler(getTicketById));

// POST /api/tickets - Vytvoření nového ticketu
router.post('/', asyncHandler(createTicket));

// PUT /api/tickets/:id - Aktualizace ticketu
router.put('/:id', asyncHandler(updateTicket));

// DELETE /api/tickets/:id - Smazání ticketu
router.delete('/:id', asyncHandler(deleteTicket));

export default router;

