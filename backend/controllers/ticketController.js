// ============================================
// Ticket Controller
// ============================================

import { getPool } from '../config/database.js';
import { validateTicket } from '../middleware/validation.js';

/**
 * Returns all tickets, with optional filters
 */
export async function getTickets(req, res, next) {
  try {
    const pool = getPool();
    const { status, priority, location, search, limit = 50, offset = 0 } = req.query;
    
    let query = 'SELECT * FROM tickets WHERE 1=1';
    const values = [];
    let paramIndex = 1;
    
    // Filter by status
    if (status) {
      query += ` AND status = $${paramIndex}`;
      values.push(status);
      paramIndex++;
    }
    
    // Filter by priority
    if (priority) {
      query += ` AND priority = $${paramIndex}`;
      values.push(priority);
      paramIndex++;
    }
    
    // Filter by location
    if (location) {
      query += ` AND location ILIKE $${paramIndex}`;
      values.push(`%${location}%`);
      paramIndex++;
    }
    
    // Full-text search
    if (search) {
      query += ` AND (to_tsvector('simple', title || ' ' || description) @@ plainto_tsquery('simple', $${paramIndex}))`;
      values.push(search);
      paramIndex++;
    }
    
    // Sorting
    query += ' ORDER BY created_at DESC';
    
    // Limit and offset
    query += ` LIMIT $${paramIndex}`;
    values.push(parseInt(limit, 10));
    paramIndex++;
    
    query += ` OFFSET $${paramIndex}`;
    values.push(parseInt(offset, 10));
    
    const result = await pool.query(query, values);
    
    res.json({
      success: true,
      data: result.rows,
      count: result.rows.length
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Returns one ticket by ID
 */
export async function getTicketById(req, res, next) {
  try {
    const pool = getPool();
    const { id } = req.params;
    
    const result = await pool.query('SELECT * FROM tickets WHERE id = $1', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: { message: 'Ticket not found' }
      });
    }
    
    res.json({
      success: true,
      data: result.rows[0]
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Creates a ticket
 */
export async function createTicket(req, res, next) {
  try {
    const validation = validateTicket(req.body);
    
    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        error: {
          message: 'Validation failed',
          details: validation.errors
        }
      });
    }
    
    const pool = getPool();
    const { title, description, location, priority = 'normal', status = 'open', deadline, notes } = req.body;
    
    const query = `
      INSERT INTO tickets (title, description, location, priority, status, deadline, notes)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *
    `;
    
    const values = [
      title.trim(),
      description.trim(),
      location?.trim() || null,
      priority,
      status,
      deadline || null,
      notes?.trim() || null
    ];
    
    const result = await pool.query(query, values);
    
    res.status(201).json({
      success: true,
      data: result.rows[0]
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Updates a ticket
 */
export async function updateTicket(req, res, next) {
  try {
    const pool = getPool();
    const { id } = req.params;
    const updateData = req.body;
    
    // Fill in missing required fields, so only the submitted data is checked
    const validation = validateTicket({ title: '-', description: '-', ...updateData });
    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        error: {
          message: 'Validation failed',
          details: validation.errors
        }
      });
    }
    
    const allowedFields = ['title', 'description', 'location', 'priority', 'status', 'deadline', 'notes'];
    const updates = [];
    const values = [];
    let paramIndex = 1;
    
    // Build the SET part of the query
    for (const field of allowedFields) {
      if (Object.hasOwn(updateData, field)) {
        updates.push(`${field} = $${paramIndex}`);
        values.push(field === 'title' || field === 'description' || field === 'location' || field === 'notes' 
          ? (updateData[field]?.trim() || null)
          : updateData[field]);
        paramIndex++;
      }
    }
    
    if (updates.length === 0) {
      return res.status(400).json({
        success: false,
        error: { message: 'No valid fields to update' }
      });
    }
    
    values.push(id);
    const query = `
      UPDATE tickets 
      SET ${updates.join(', ')}
      WHERE id = $${paramIndex}
      RETURNING *
    `;
    
    const result = await pool.query(query, values);
    
    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: { message: 'Ticket not found' }
      });
    }
    
    res.json({
      success: true,
      data: result.rows[0]
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Deletes a ticket
 */
export async function deleteTicket(req, res, next) {
  try {
    const pool = getPool();
    const { id } = req.params;
    
    const result = await pool.query('DELETE FROM tickets WHERE id = $1 RETURNING id', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: { message: 'Ticket not found' }
      });
    }
    
    res.json({
      success: true,
      message: 'Ticket deleted successfully'
    });
  } catch (error) {
    next(error);
  }
}

