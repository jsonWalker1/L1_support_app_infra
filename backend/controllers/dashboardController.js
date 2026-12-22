// ============================================
// Dashboard Controller
// ============================================

import { getPool } from '../config/database.js';

/**
 * Returns the dashboard statistics
 */
export async function getDashboardStats(req, res, next) {
  try {
    const pool = getPool();
    
    // Statistics from the view
    const statsResult = await pool.query('SELECT * FROM dashboard_stats');
    // PostgreSQL returns COUNT as text, so convert it to numbers
    const stats = Object.fromEntries(
      Object.entries(statsResult.rows[0]).map(([name, count]) => [name, Number(count)])
    );
    
    // Average time to resolve, in hours
    const avgTimeResult = await pool.query(`
      SELECT 
        AVG(EXTRACT(EPOCH FROM (updated_at - created_at)) / 3600) as avg_hours
      FROM tickets
      WHERE status = 'resolved'
        AND updated_at IS NOT NULL
    `);
    
    const avgHours = avgTimeResult.rows[0]?.avg_hours || 0;
    stats.avg_resolution_hours = parseFloat(Number(avgHours).toFixed(2));
    
    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Returns the most common locations
 */
export async function getTopLocations(req, res, next) {
  try {
    const pool = getPool();
    const limit = parseInt(req.query.limit || '5', 10);
    
    const result = await pool.query(`
      SELECT 
        location,
        COUNT(*)::int as count
      FROM tickets
      WHERE location IS NOT NULL AND location != ''
      GROUP BY location
      ORDER BY count DESC
      LIMIT $1
    `, [limit]);
    
    res.json({
      success: true,
      data: result.rows
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Returns the urgent tickets
 */
export async function getUrgentTickets(req, res, next) {
  try {
    const pool = getPool();
    const limit = parseInt(req.query.limit || '5', 10);
    
    const result = await pool.query(`
      SELECT *
      FROM tickets
      WHERE priority IN ('urgent', 'high')
        AND status != 'resolved'
      ORDER BY 
        CASE priority
          WHEN 'urgent' THEN 1
          WHEN 'high' THEN 2
        END,
        created_at DESC
      LIMIT $1
    `, [limit]);
    
    res.json({
      success: true,
      data: result.rows
    });
  } catch (error) {
    next(error);
  }
}

