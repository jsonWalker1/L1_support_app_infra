// ============================================
// API Client
// ============================================

async function request(path, options = {}) {
  const response = await fetch(`/api${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json' }
  });
  const body = await response.json();
  if (!response.ok) {
    throw new Error(body.error?.message || `HTTP ${response.status}`);
  }
  return body.data;
}

export function getTickets(filters = {}) {
  const used = Object.entries(filters).filter(([, value]) => value);
  return request(`/tickets?${new URLSearchParams(used)}`);
}

export const getTicketById = (id) => request(`/tickets/${id}`);

export const createTicket = (data) =>
  request('/tickets', { method: 'POST', body: JSON.stringify(data) });

export const updateTicket = (id, data) =>
  request(`/tickets/${id}`, { method: 'PUT', body: JSON.stringify(data) });

export const getDashboardStats = () => request('/dashboard/stats');
