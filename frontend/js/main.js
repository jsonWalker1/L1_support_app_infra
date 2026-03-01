// ============================================
// L1 Support Manager - Main Application
// ============================================

// Import modulů (bude potřeba později, když bude backend)
// import { getTickets, createTicket, updateTicket } from './modules/database/dbQueries.js';
// import { testConnection } from './modules/database/dbConnection.js';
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
      const targetSection = document.querySelector(`[data-view="${targetView}"]`);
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
      
      // TODO: Zavolat API pro vytvoření ticketu
      // const newTicket = await createTicket(ticketData);
      
      // Prozatím jen console log
      console.log('Creating ticket:', ticketData);
      
      // Zavření modalu a reset formuláře
      closeModal();
      
      // TODO: Aktualizovat seznam ticketů
      // loadTickets();
      
      // Zobrazení success zprávy
      showNotification('Ticket byl úspěšně vytvořen', 'success');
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
  
  if (!ticketList && !dashboardList) {
    return;
  }
  
  try {
    // TODO: Zavolat API pro načtení ticketů
    // const tickets = await getTickets();
    
    // Prozatím prázdné pole
    const tickets = [];
    
    // Zobrazení ticketů
    if (ticketList) {
      renderTickets(tickets, ticketList);
    }
    
    if (dashboardList) {
      // Pro dashboard jen rozpracované tickety
      const inProgressTickets = tickets.filter(t => t.status === 'in-progress');
      renderTickets(inProgressTickets, dashboardList);
    }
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
    // TODO: Zavolat API pro načtení ticketu
    // const ticket = await getTicketById(ticketId);
    
    // Prozatím prázdný objekt
    const ticket = null;
    
    if (!ticket) {
      showNotification('Ticket nebyl nalezen', 'error');
      return;
    }
  
    // Vykreslení detailu
    detailContent.innerHTML = createTicketDetail(ticket);
    detailModal.showModal();
    
    // Event listener pro zavření
    const closeBtn = document.getElementById('btn-close-detail-modal');
    if (closeBtn) {
      closeBtn.addEventListener('click', () => {
        detailModal.close();
      });
    }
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
        <button class="btn btn--secondary" onclick="closeTicketDetail()">Zavřít</button>
        <button class="btn btn--primary" onclick="editTicket(${ticket.id})">Upravit</button>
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
  
  const applyFilters = () => {
    // TODO: Implementovat filtrování
    console.log('Applying filters...');
    loadTickets();
  };
  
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
  console.log('loadDashboardStats called');
  try {
    // TODO: Zavolat API pro statistiky
    // const stats = await getDashboardStats();
    
    // Prozatím prázdné statistiky
    const stats = {
      open_tickets: 0,
      in_progress_tickets: 0,
      resolved_this_month: 0,
      total_resolved: 0
    };
    
    console.log('Stats:', stats);
    
    // Aktualizace UI
    const openTicketsEl = document.getElementById('stat-open-tickets');
    const resolvedMonthEl = document.getElementById('stat-resolved-month');
    const inProgressEl = document.getElementById('stat-in-progress');
    
    console.log('Elements found:', {
      openTickets: !!openTicketsEl,
      resolvedMonth: !!resolvedMonthEl,
      inProgress: !!inProgressEl
    });
    
    if (openTicketsEl) {
      openTicketsEl.textContent = stats.open_tickets || 0;
      console.log('Updated open tickets:', stats.open_tickets);
    } else {
      console.error('stat-open-tickets element not found!');
    }
    
    if (resolvedMonthEl) {
      resolvedMonthEl.textContent = stats.resolved_this_month || 0;
    } else {
      console.error('stat-resolved-month element not found!');
    }
    
    if (inProgressEl) {
      inProgressEl.textContent = stats.in_progress_tickets || 0;
    } else {
      console.error('stat-in-progress element not found!');
    }
    
    // Trend změny (prozatím mock data)
    updateStatChange('stat-open-change', 0);
    updateStatChange('stat-resolved-change', 0);
    updateStatChange('stat-progress-change', 0);
    updateStatChange('stat-avg-change', 0);
    
    // Průměrná doba řešení
    const avgTimeEl = document.getElementById('stat-avg-time');
    if (avgTimeEl) {
      // TODO: Vypočítat z dat
      avgTimeEl.textContent = '2.5h';
    }
    
    // Vytvoření koláčových grafů
    createStatusPieChart(stats);
    
    // Načtení ticketů pro priority graf a další sekce
    // TODO: Zavolat API pro načtení ticketů
    // const tickets = await getTickets();
    // createPriorityPieChart(tickets);
    // loadTopLocations(tickets);
    // loadUrgentTickets(tickets);
    // loadTodayActivities();
    
    // Prozatím prázdné
    createPriorityPieChart([]);
    loadTopLocations([]);
    loadUrgentTickets([]);
    loadTodayActivities([]);
  } catch (error) {
    console.error('Error loading dashboard stats:', error);
  }
}

/**
 * Aktualizace trendu změny statistiky
 */
function updateStatChange(elementId, change) {
  const el = document.getElementById(elementId);
  if (!el) return;
  
  const trend = change > 0 ? 'up' : change < 0 ? 'down' : 'neutral';
  const sign = change > 0 ? '+' : '';
  el.textContent = `${sign}${change}%`;
  el.setAttribute('data-trend', trend);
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
    .filter(ticket => ticket.priority === 'urgent' || ticket.priority === 'high')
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
function loadTodayActivities(activities = []) {
  const activityList = document.getElementById('today-activities');
  if (!activityList) return;
  
  // Mock data pro ukázku
  const mockActivities = [
    { time: '09:15', text: 'Ticket #123 vyřešen' },
    { time: '10:30', text: 'Nový ticket vytvořen' },
    { time: '11:45', text: 'Ticket #120 aktualizován' },
    { time: '14:20', text: 'Ticket #118 změněn na rozpracovaný' }
  ];
  
  const todayActivities = activities.length > 0 ? activities : mockActivities;
  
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

