// ============================================
// L1 Support Manager - Main Application
// ============================================

import { createTicket, getDashboardStats, getTicketById, getTickets, updateTicket } from './modules/api.js';
import { createStatusPieChart, createPriorityPieChart } from './modules/charts/pieChart.js';

// ============================================
// View Management
// ============================================

/**
 * Přepínání mezi view sekcemi (Dashboard, Tickets, Calendar)
 */
function initViewSwitching() {
  const navLinks = document.querySelectorAll('.main-nav__link');
  
  navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      const targetView = link.getAttribute('data-view');
      
      // Pokud je to Dashboard, prostě refreshni stránku
      if (targetView === 'dashboard') {
        e.preventDefault();
        window.location.reload();
        return;
      }
      
      // Pro ostatní view použij normální přepínání
      e.preventDefault();
      
      // Najdi cílovou sekci
      const targetSection = document.querySelector(`.view-section[data-view="${targetView}"]`);
      if (!targetSection) {
        console.error(`View section not found: ${targetView}`);
        return;
      }
      
      // Odstranění aktivního stavu ze všech odkazů
      navLinks.forEach(navLink => {
        navLink.classList.remove('main-nav__link--active');
      });
      
      // Přidání aktivního stavu na kliknutý odkaz
      link.classList.add('main-nav__link--active');
      
      // Skrytí všech view sekcí
      document.querySelectorAll('.view-section').forEach(section => {
        section.classList.remove('view-section--active');
      });
      
      // Zobrazení cílové sekce
      targetSection.classList.add('view-section--active');
    });
  });
}

// ============================================
// Mobile Menu
// ============================================

/**
 * Inicializace mobilního menu
 */
function initMobileMenu() {
  const menuBtn = document.querySelector('.app-header__menu-btn');
  const mainNav = document.querySelector('.app-header__main-nav');
  
  if (menuBtn && mainNav) {
    menuBtn.addEventListener('click', () => {
      const isOpen = mainNav.classList.toggle('is-open');
      menuBtn.setAttribute('aria-expanded', isOpen);
    });
  }
}

// ============================================
// Ticket Form Modal
// ============================================

/**
 * Inicializace formuláře pro vytvoření ticketu
 */
function initTicketForm() {
  const createBtn = document.getElementById('btn-create-ticket');
  const formModal = document.getElementById('ticket-form-modal');
  const ticketForm = document.getElementById('ticket-form');
  const closeBtn = document.getElementById('btn-close-modal');
  const cancelBtn = document.getElementById('btn-cancel-ticket');
  
  // Otevření modalu
  if (createBtn && formModal) {
    createBtn.addEventListener('click', () => {
      formModal.showModal();
    });
  }
  
  // Zavření modalu
  const closeModal = () => {
    if (formModal) {
      formModal.close();
      if (ticketForm) {
        ticketForm.reset();
      }
    }
  };
  
  if (closeBtn) {
    closeBtn.addEventListener('click', closeModal);
  }
  
  if (cancelBtn) {
    cancelBtn.addEventListener('click', closeModal);
  }
  
  // Zavření při kliknutí mimo modal
  if (formModal) {
    formModal.addEventListener('click', (e) => {
      if (e.target === formModal) {
        closeModal();
      }
    });
  }
  
  // Odeslání formuláře
  if (ticketForm) {
    ticketForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      
      // Validace formuláře
      if (!ticketForm.checkValidity()) {
        ticketForm.reportValidity();
        return;
      }
      
      // Získání dat z formuláře
      const formData = new FormData(ticketForm);
      const ticketData = {
        title: formData.get('title'),
        description: formData.get('description'),
        location: formData.get('location') || null,
        priority: formData.get('priority') || 'normal',
        deadline: formData.get('deadline') || null
      };
      
      try {
        await createTicket(ticketData);
        closeModal();
        loadTickets();
        loadDashboardStats();
        showNotification('Ticket byl úspěšně vytvořen', 'success');
      } catch (error) {
        console.error('Error creating ticket:', error);
        showNotification('Ticket se nepodařilo vytvořit', 'error');
      }
    });
  }
}

// ============================================
// Ticket List
// ============================================

/**
 * Načtení a zobrazení ticketů
 */
async function loadTickets() {
  const ticketList = document.getElementById('ticket-list');
  const dashboardList = document.getElementById('dashboard-ticket-list');
  
  try {
    const [tickets, inProgressTickets] = await Promise.all([
      getTickets({
        search: document.getElementById('ticket-search')?.value.trim(),
        status: document.getElementById('filter-status')?.value,
        priority: document.getElementById('filter-priority')?.value
      }),
      getTickets({ status: 'in-progress' })
    ]);
    
    renderTickets(tickets, ticketList);
    renderTickets(inProgressTickets, dashboardList);
  } catch (error) {
    console.error('Error loading tickets:', error);
    showNotification('Chyba při načítání ticketů', 'error');
  }
}

/**
 * Vykreslení seznamu ticketů
 */
function renderTickets(tickets, container) {
  if (!container) return;
  
  if (tickets.length === 0) {
    container.innerHTML = '<p class="ticket-list__empty">Žádné tickety</p>';
    return;
  }
  
  container.innerHTML = tickets.map(ticket => createTicketCard(ticket)).join('');
  
  // Přidání event listenerů na ticket karty
  container.querySelectorAll('.ticket-card').forEach(card => {
    card.addEventListener('click', () => {
      const ticketId = card.getAttribute('data-ticket-id');
      if (ticketId) {
        showTicketDetail(parseInt(ticketId, 10));
      }
    });
  });
}

/**
 * Vytvoření HTML pro ticket kartu
 */
function createTicketCard(ticket) {
  const priorityClass = `ticket-card--priority-${ticket.priority}`;
  const statusClass = `ticket-card__status--${ticket.status}`;
  
  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('cs-CZ', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };
  
  const formatTime = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleTimeString('cs-CZ', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };
  
  const priorityLabels = {
    low: 'Nízká',
    normal: 'Normální',
    high: 'Vysoká',
    urgent: 'Urgentní'
  };
  
  const statusLabels = {
    'open': 'Otevřený',
    'in-progress': 'Rozpracovaný',
    'resolved': 'Vyřešený'
  };
  
  return `
    <article class="ticket-card ${priorityClass}" data-ticket-id="${ticket.id}">
      <header class="ticket-card__header">
        <h3 class="ticket-card__title">${escapeHtml(ticket.title)}</h3>
      </header>
      
      <div class="ticket-card__meta">
        <span class="ticket-card__priority ticket-card__priority--${ticket.priority}">
          ${priorityLabels[ticket.priority] || ticket.priority}
        </span>
        <span class="ticket-card__status ${statusClass}">
          ${statusLabels[ticket.status] || ticket.status}
        </span>
      </div>
      
      <p class="ticket-card__description">${escapeHtml(ticket.description)}</p>
      
      <footer class="ticket-card__footer">
        <div class="ticket-card__info">
          ${ticket.location ? `
            <span class="ticket-card__location">${escapeHtml(ticket.location)}</span>
          ` : ''}
          ${ticket.deadline ? `
            <span class="ticket-card__deadline">
              ${formatDate(ticket.deadline)} ${formatTime(ticket.deadline)}
            </span>
          ` : ''}
        </div>
      </footer>
    </article>
  `;
}

// ============================================
// Ticket Detail Modal
// ============================================

/**
 * Zobrazení detailu ticketu
 */
async function showTicketDetail(ticketId) {
  const detailModal = document.getElementById('ticket-detail-modal');
  const detailContent = document.getElementById('ticket-detail-content');
  
  if (!detailModal || !detailContent) return;
  
  try {
    const ticket = await getTicketById(ticketId);
    
    // Vykreslení detailu
    detailContent.innerHTML = createTicketDetail(ticket);
    detailModal.showModal();
    
    const closeModal = () => detailModal.close();
    document.getElementById('btn-close-detail-modal').onclick = closeModal;
    detailContent.querySelector('[data-action="close"]').onclick = closeModal;
    
    detailContent.querySelectorAll('[data-status]').forEach(button => {
      button.onclick = async () => {
        try {
          await updateTicket(ticket.id, { status: button.dataset.status });
          closeModal();
          loadTickets();
          loadDashboardStats();
        } catch (error) {
          console.error('Error updating ticket:', error);
          showNotification('Stav se nepodařilo změnit', 'error');
        }
      };
    });
  } catch (error) {
    console.error('Error loading ticket detail:', error);
    showNotification('Chyba při načítání detailu ticketu', 'error');
  }
}

/**
 * Vytvoření HTML pro detail ticketu
 */
function createTicketDetail(ticket) {
  const priorityLabels = {
    low: 'Nízká',
    normal: 'Normální',
    high: 'Vysoká',
    urgent: 'Urgentní'
  };
  
  const statusLabels = {
    'open': 'Otevřený',
    'in-progress': 'Rozpracovaný',
    'resolved': 'Vyřešený'
  };
  
  return `
    <div class="ticket-detail">
      <div class="ticket-detail__section">
        <span class="ticket-detail__label">Nadpis</span>
        <p class="ticket-detail__value">${escapeHtml(ticket.title)}</p>
      </div>
      
      <div class="ticket-detail__section">
        <span class="ticket-detail__label">Popis</span>
        <p class="ticket-detail__value">${escapeHtml(ticket.description)}</p>
      </div>
      
      <div class="ticket-detail__section">
        <span class="ticket-detail__label">Priorita</span>
        <p class="ticket-detail__value">${priorityLabels[ticket.priority] || ticket.priority}</p>
      </div>
      
      <div class="ticket-detail__section">
        <span class="ticket-detail__label">Stav</span>
        <p class="ticket-detail__value">${statusLabels[ticket.status] || ticket.status}</p>
      </div>
      
      ${ticket.location ? `
        <div class="ticket-detail__section">
          <span class="ticket-detail__label">Lokace</span>
          <p class="ticket-detail__value">${escapeHtml(ticket.location)}</p>
        </div>
      ` : ''}
      
      ${ticket.deadline ? `
        <div class="ticket-detail__section">
          <span class="ticket-detail__label">Deadline</span>
          <p class="ticket-detail__value">${new Date(ticket.deadline).toLocaleString('cs-CZ')}</p>
        </div>
      ` : ''}
      
      <div class="ticket-detail__actions">
        <button class="btn btn--secondary" data-action="close">Zavřít</button>
        ${Object.entries(statusLabels)
          .filter(([status]) => status !== ticket.status)
          .map(([status, label]) => `<button class="btn btn--primary" data-status="${status}">${label}</button>`)
          .join('')}
      </div>
    </div>
  `;
}

// ============================================
// Filters
// ============================================

/**
 * Inicializace filtrů pro tickety
 */
function initFilters() {
  const searchInput = document.getElementById('ticket-search');
  const statusFilter = document.getElementById('filter-status');
  const priorityFilter = document.getElementById('filter-priority');
  
  const applyFilters = () => loadTickets();
  
  if (searchInput) {
    searchInput.addEventListener('input', debounce(applyFilters, 300));
  }
  
  if (statusFilter) {
    statusFilter.addEventListener('change', applyFilters);
  }
  
  if (priorityFilter) {
    priorityFilter.addEventListener('change', applyFilters);
  }
}

// ============================================
// Dashboard
// ============================================

/**
 * Načtení dashboard statistik
 */
async function loadDashboardStats() {
  try {
    const [stats, tickets] = await Promise.all([getDashboardStats(), getTickets()]);
    
    const setText = (id, value) => {
      const el = document.getElementById(id);
      if (el) el.textContent = value;
    };
    setText('stat-open-tickets', stats.open_tickets);
    setText('stat-resolved-month', stats.resolved_this_month);
    setText('stat-in-progress', stats.in_progress_tickets);
    setText('stat-avg-time', `${stats.avg_resolution_hours}h`);
    
    createStatusPieChart(stats);
    createPriorityPieChart(tickets);
    loadTopLocations(tickets);
    loadUrgentTickets(tickets);
    loadTodayActivities(tickets);
  } catch (error) {
    console.error('Error loading dashboard stats:', error);
  }
}

/**
 * Načtení nejčastějších lokací
 */
function loadTopLocations(tickets) {
  const locationList = document.getElementById('top-locations');
  if (!locationList) return;
  
  // Počítání lokací
  const locationCounts = {};
  tickets.forEach(ticket => {
    if (ticket.location) {
      locationCounts[ticket.location] = (locationCounts[ticket.location] || 0) + 1;
    }
  });
  
  // Seřazení podle počtu
  const sortedLocations = Object.entries(locationCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);
  
  if (sortedLocations.length === 0) {
    locationList.innerHTML = '<li class="location-list__item"><span class="location-list__name">Žádná data</span></li>';
    return;
  }
  
  locationList.innerHTML = sortedLocations.map(([location, count]) => `
    <li class="location-list__item">
      <span class="location-list__name">${escapeHtml(location)}</span>
      <span class="location-list__count">${count}</span>
    </li>
  `).join('');
}

/**
 * Načtení urgentních ticketů
 */
function loadUrgentTickets(tickets) {
  const urgentList = document.getElementById('urgent-tickets');
  if (!urgentList) return;
  
  const urgentTickets = tickets
    .filter(ticket => ticket.status !== 'resolved' && ['urgent', 'high'].includes(ticket.priority))
    .slice(0, 5);
  
  if (urgentTickets.length === 0) {
    urgentList.innerHTML = '<p style="color: rgba(142, 154, 175, 0.5); padding: 1rem; text-align: center;">Žádné urgentní tickety</p>';
    return;
  }
  
  urgentList.innerHTML = urgentTickets.map(ticket => createTicketCard(ticket)).join('');
  
  // Přidání event listenerů
  urgentList.querySelectorAll('.ticket-card').forEach(card => {
    card.addEventListener('click', () => {
      const ticketId = card.getAttribute('data-ticket-id');
      if (ticketId) {
        showTicketDetail(parseInt(ticketId, 10));
      }
    });
  });
}

/**
 * Načtení dnešních aktivit
 */
function loadTodayActivities(tickets) {
  const activityList = document.getElementById('today-activities');
  if (!activityList) return;
  
  const today = new Date().toDateString();
  const todayActivities = tickets
    .filter(ticket => new Date(ticket.updated_at).toDateString() === today)
    .sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at))
    .slice(0, 5)
    .map(ticket => ({
      time: new Date(ticket.updated_at).toLocaleTimeString('cs-CZ', { hour: '2-digit', minute: '2-digit' }),
      text: `${ticket.created_at === ticket.updated_at ? 'Nový ticket' : 'Upraven ticket'} #${ticket.id}: ${ticket.title}`
    }));
  
  if (todayActivities.length === 0) {
    activityList.innerHTML = '<p style="color: rgba(142, 154, 175, 0.5); padding: 1rem; text-align: center;">Žádné aktivity dnes</p>';
    return;
  }
  
  activityList.innerHTML = todayActivities.map(activity => `
    <div class="activity-item">
      <span class="activity-item__time">${activity.time}</span>
      <span class="activity-item__text">${escapeHtml(activity.text)}</span>
    </div>
  `).join('');
}

// ============================================
// Calendar
// ============================================

/**
 * Inicializace kalendáře
 */
function initCalendar() {
  let currentDate = new Date();
  
  const renderCalendar = () => {
    const calendarGrid = document.getElementById('calendar-grid');
    const monthYearEl = document.getElementById('calendar-month-year');
    
    if (!calendarGrid) return;
    
    // Aktualizace měsíce a roku
    if (monthYearEl) {
      const monthNames = [
        'Leden', 'Únor', 'Březen', 'Duben', 'Květen', 'Červen',
        'Červenec', 'Srpen', 'Září', 'Říjen', 'Listopad', 'Prosinec'
      ];
      monthYearEl.textContent = `${monthNames[currentDate.getMonth()]} ${currentDate.getFullYear()}`;
    }
    
    // TODO: Vykreslit kalendář
    calendarGrid.innerHTML = '<p>Kalendář bude implementován později</p>';
  };
  
  // Navigace v kalendáři
  const prevBtn = document.getElementById('btn-calendar-prev');
  const nextBtn = document.getElementById('btn-calendar-next');
  
  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      currentDate.setMonth(currentDate.getMonth() - 1);
      renderCalendar();
    });
  }
  
  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      currentDate.setMonth(currentDate.getMonth() + 1);
      renderCalendar();
    });
  }
  
  // Prvotní vykreslení
  renderCalendar();
}

// ============================================
// Utility Functions
// ============================================

/**
 * Escape HTML pro bezpečné zobrazení textu
 */
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

/**
 * Debounce funkce pro optimalizaci
 */
function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

/**
 * Zobrazení notifikace
 */
function showNotification(message, type = 'info') {
  // TODO: Implementovat notifikační systém
  console.log(`[${type.toUpperCase()}] ${message}`);
  alert(message); // Prozatímní řešení
}

// ============================================
// Application Initialization
// ============================================

/**
 * Inicializace aplikace po načtení DOM
 */
document.addEventListener('DOMContentLoaded', () => {
  console.log('L1 Support Manager initialized');
  
  // Inicializace všech komponent
  initViewSwitching();
  initMobileMenu();
  initTicketForm();
  initFilters();
  initCalendar();
  
  // Event listener pro "Zobrazit všechny" tlačítko
  const viewAllBtn = document.getElementById('btn-view-all-tickets');
  if (viewAllBtn) {
    viewAllBtn.addEventListener('click', () => {
      // Přepnutí na Tickets view
      const ticketsLink = document.querySelector('[data-view="tickets"]');
      if (ticketsLink) {
        ticketsLink.click();
      }
    });
  }
  
  // Načtení dat
  loadTickets();
  loadDashboardStats();
});

