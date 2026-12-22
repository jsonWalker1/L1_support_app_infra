// ============================================
// Validation Middleware
// ============================================

/**
 * Validates ticket data
 * @param {Object} data - Ticket data
 * @returns {Object} { valid: boolean, errors: string[] }
 */
export function validateTicket(data) {
  const errors = [];
  
  if (!data.title || typeof data.title !== 'string' || data.title.trim().length === 0) {
    errors.push('Title is required and must be a non-empty string');
  }
  
  if (data.title && data.title.length > 255) {
    errors.push('Title must be max 255 characters');
  }
  
  if (!data.description || typeof data.description !== 'string' || data.description.trim().length === 0) {
    errors.push('Description is required and must be a non-empty string');
  }
  
  if (data.priority !== undefined && !['low', 'normal', 'high', 'urgent'].includes(data.priority)) {
    errors.push('Priority must be one of: low, normal, high, urgent');
  }
  
  if (data.status !== undefined && !['open', 'in-progress', 'resolved'].includes(data.status)) {
    errors.push('Status must be one of: open, in-progress, resolved');
  }
  
  if (data.location && typeof data.location !== 'string') {
    errors.push('Location must be a string');
  }
  
  if (data.location && data.location.length > 100) {
    errors.push('Location must be max 100 characters');
  }
  
  if (data.notes && typeof data.notes !== 'string') {
    errors.push('Notes must be a string');
  }
  
  if (data.deadline && isNaN(Date.parse(data.deadline))) {
    errors.push('Deadline must be a valid date');
  }
  
  return {
    valid: errors.length === 0,
    errors
  };
}
