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

// The ID has to be a whole number in the database range
router.param('id', (req, res, next, id) => {
  if (!/^\d{1,9}$/.test(id)) {
    return res.status(400).json({
      success: false,
      error: { message: 'Ticket ID must be a number' }
    });
  }
  next();
});

// GET /api/tickets - all tickets
router.get('/', asyncHandler(getTickets));

// GET /api/tickets/:id - one ticket
router.get('/:id', asyncHandler(getTicketById));

// POST /api/tickets - create a ticket
router.post('/', asyncHandler(createTicket));

// PUT /api/tickets/:id - update a ticket
router.put('/:id', asyncHandler(updateTicket));

// DELETE /api/tickets/:id - delete a ticket
router.delete('/:id', asyncHandler(deleteTicket));

export default router;

