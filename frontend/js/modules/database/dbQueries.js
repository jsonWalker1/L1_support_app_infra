// ============================================
// Database Queries Module
// ============================================

import { getPool } from './dbConnection.js';

/**
 * Vytvoření nového ticketu
 * @param {Object} ticketData - Data ticketu
 * @returns {Promise<Object>} Vytvořený ticket
 */
export async function createTicket(ticketData) {
  const pool = getPool();
  const query = `
    INSERT INTO tickets (title, description, location, priority, status, deadline, notes)
    VALUES ($1, $2, $3, $4, $5, $6, $7)
    RETURNING *
  `;
  
  const values = [
    ticketData.title,
    ticketData.description,
    ticketData.location || null,
    ticketData.priority || 'normal',
    ticketData.status || 'open',
    ticketData.deadline || null,
    ticketData.notes || null
  ];
  
  try {
    const result = await pool.query(query, values);
    return result.rows[0];
  } catch (error) {
    console.error('Error creating ticket:', error);
    throw error;
  }
}

/**
 * Získání všech ticketů s volitelnými filtry
 * @param {Object} filters - Filtry pro vyhledávání
 * @returns {Promise<Array>} Seznam ticketů
 */
export async function getTickets(filters = {}) {
  const pool = getPool();
  let query = 'SELECT * FROM tickets WHERE 1=1';
  const values = [];
  let paramIndex = 1;
  
  // Filtrování podle statusu
  if (filters.status) {
    query += ` AND status = $${paramIndex}`;
    values.push(filters.status);
    paramIndex++;
  }
  
  // Filtrování podle priority
  if (filters.priority) {
    query += ` AND priority = $${paramIndex}`;
    values.push(filters.priority);
    paramIndex++;
  }
  
  // Filtrování podle lokace
  if (filters.location) {
    query += ` AND location ILIKE $${paramIndex}`;
    values.push(`%${filters.location}%`);
    paramIndex++;
  }
  
  // Full-text search
  if (filters.search) {
    query += ` AND (to_tsvector('czech', title || ' ' || description) @@ plainto_tsquery('czech', $${paramIndex}))`;
    values.push(filters.search);
    paramIndex++;
  }
  
  // Filtrování podle data vytvoření
  if (filters.createdFrom) {
    query += ` AND created_at >= $${paramIndex}`;
    values.push(filters.createdFrom);
    paramIndex++;
  }
  
  if (filters.createdTo) {
    query += ` AND created_at <= $${paramIndex}`;
    values.push(filters.createdTo);
    paramIndex++;
  }
  
  // Řazení
  const orderBy = filters.orderBy || 'created_at';
  const orderDir = filters.orderDir || 'DESC';
  query += ` ORDER BY ${orderBy} ${orderDir}`;
  
  // Limit a offset pro paginaci
  if (filters.limit) {
    query += ` LIMIT $${paramIndex}`;
    values.push(filters.limit);
    paramIndex++;
  }
  
  if (filters.offset) {
    query += ` OFFSET $${paramIndex}`;
    values.push(filters.offset);
  }
  
  try {
    const result = await pool.query(query, values);
    return result.rows;
  } catch (error) {
    console.error('Error getting tickets:', error);
    throw error;
  }
}

/**
 * Získání ticketu podle ID
 * @param {number} ticketId - ID ticketu
 * @returns {Promise<Object|null>} Ticket nebo null
 */
export async function getTicketById(ticketId) {
  const pool = getPool();
  const query = 'SELECT * FROM tickets WHERE id = $1';
  
  try {
    const result = await pool.query(query, [ticketId]);
    return result.rows[0] || null;
  } catch (error) {
    console.error('Error getting ticket by ID:', error);
    throw error;
  }
}

/**
 * Aktualizace ticketu
 * @param {number} ticketId - ID ticketu
 * @param {Object} updateData - Data k aktualizaci
 * @returns {Promise<Object>} Aktualizovaný ticket
 */
export async function updateTicket(ticketId, updateData) {
  const pool = getPool();
  const allowedFields = ['title', 'description', 'location', 'priority', 'status', 'deadline', 'notes'];
  const updates = [];
  const values = [];
  let paramIndex = 1;
  
  // Sestavení SET části dotazu
  for (const field of allowedFields) {
    if (updateData.hasOwnProperty(field)) {
      updates.push(`${field} = $${paramIndex}`);
      values.push(updateData[field]);
      paramIndex++;
    }
  }
  
  if (updates.length === 0) {
    throw new Error('No valid fields to update');
  }
  
  values.push(ticketId);
  const query = `
    UPDATE tickets 
    SET ${updates.join(', ')}
    WHERE id = $${paramIndex}
    RETURNING *
  `;
  
  try {
    const result = await pool.query(query, values);
    return result.rows[0];
  } catch (error) {
    console.error('Error updating ticket:', error);
    throw error;
  }
}

/**
 * Smazání ticketu
 * @param {number} ticketId - ID ticketu
 * @returns {Promise<boolean>} True pokud bylo smazáno
 */
export async function deleteTicket(ticketId) {
  const pool = getPool();
  const query = 'DELETE FROM tickets WHERE id = $1 RETURNING id';
  
  try {
    const result = await pool.query(query, [ticketId]);
    return result.rows.length > 0;
  } catch (error) {
    console.error('Error deleting ticket:', error);
    throw error;
  }
}

/**
 * Získání dashboard statistik
 * @returns {Promise<Object>} Statistiky
 */
export async function getDashboardStats() {
  const pool = getPool();
  const query = 'SELECT * FROM dashboard_stats';
  
  try {
    const result = await pool.query(query);
    return result.rows[0];
  } catch (error) {
    console.error('Error getting dashboard stats:', error);
    throw error;
  }
}

/**
 * Získání ticketů s kalendářovými událostmi pro dané datum
 * @param {Date} date - Datum
 * @returns {Promise<Array>} Seznam ticketů s událostmi
 */
export async function getTicketsByDate(date) {
  const pool = getPool();
  const query = `
    SELECT t.*, ce.event_date, ce.event_time
    FROM tickets t
    INNER JOIN calendar_events ce ON t.id = ce.ticket_id
    WHERE ce.event_date = $1
    ORDER BY ce.event_time
  `;
  
  try {
    const result = await pool.query(query, [date]);
    return result.rows;
  } catch (error) {
    console.error('Error getting tickets by date:', error);
    throw error;
  }
}

/**
 * Vytvoření kalendářové události
 * @param {Object} eventData - Data události
 * @returns {Promise<Object>} Vytvořená událost
 */
export async function createCalendarEvent(eventData) {
  const pool = getPool();
  const query = `
    INSERT INTO calendar_events (ticket_id, event_date, event_time)
    VALUES ($1, $2, $3)
    RETURNING *
  `;
  
  const values = [
    eventData.ticketId,
    eventData.eventDate,
    eventData.eventTime || null
  ];
  
  try {
    const result = await pool.query(query, values);
    return result.rows[0];
  } catch (error) {
    console.error('Error creating calendar event:', error);
    throw error;
  }
}

