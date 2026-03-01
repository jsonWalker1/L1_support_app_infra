// ============================================
// Pie Chart Module
// ============================================

/**
 * Vytvoření koláčového grafu
 * @param {string} containerId - ID kontejneru pro graf
 * @param {Array} data - Data ve formátu [{label, value, color}]
 * @param {string} totalId - ID elementu pro zobrazení celkového počtu
 * @param {string} legendId - ID kontejneru pro legendu
 */
export function createPieChart(containerId, data, totalId, legendId) {
  const container = document.getElementById(containerId);
  const svg = container?.querySelector('.pie-chart__svg');
  const totalEl = document.getElementById(totalId);
  const legendEl = document.getElementById(legendId);
  
  if (!svg || !totalEl || !legendEl) return;
  
  // Vypočítání celkového počtu
  const total = data.reduce((sum, item) => sum + item.value, 0);
  totalEl.textContent = total;
  
  // Pokud není žádná data, zobraz prázdný graf
  if (total === 0) {
    svg.innerHTML = '<circle cx="50" cy="50" r="45" fill="rgba(142, 154, 175, 0.1)" stroke="rgba(142, 154, 175, 0.3)" stroke-width="2"/>';
    legendEl.innerHTML = '<p style="color: rgba(142, 154, 175, 0.5);">Žádná data</p>';
    return;
  }
  
  // Vypočítání úhlů pro každý segment
  let currentAngle = 0;
  const radius = 45;
  const centerX = 50;
  const centerY = 50;
  
  const segments = [];
  
  data.forEach((item, index) => {
    const percentage = item.value / total;
    const angle = percentage * 360;
    const startAngle = currentAngle;
    const endAngle = currentAngle + angle;
    
    // Vytvoření SVG path pro segment
    const startRad = (startAngle * Math.PI) / 180;
    const endRad = (endAngle * Math.PI) / 180;
    
    const x1 = centerX + radius * Math.cos(startRad);
    const y1 = centerY + radius * Math.sin(startRad);
    const x2 = centerX + radius * Math.cos(endRad);
    const y2 = centerY + radius * Math.sin(endRad);
    
    const largeArc = angle > 180 ? 1 : 0;
    
    const pathData = [
      `M ${centerX} ${centerY}`,
      `L ${x1} ${y1}`,
      `A ${radius} ${radius} 0 ${largeArc} 1 ${x2} ${y2}`,
      'Z'
    ].join(' ');
    
    segments.push({
      path: pathData,
      color: item.color,
      label: item.label,
      value: item.value,
      percentage: (percentage * 100).toFixed(1)
    });
    
    currentAngle = endAngle;
  });
  
  // Vykreslení segmentů - pouze pokud jsou nějaká data
  if (segments.length > 0) {
    svg.innerHTML = segments.map((segment, index) => `
      <path
        class="pie-chart__segment"
        d="${segment.path}"
        fill="${segment.color}"
        stroke="rgba(10, 14, 39, 0.8)"
        stroke-width="2"
        data-index="${index}"
        style="opacity: 0; animation: pieSegmentAppear 0.5s ease-out ${index * 0.1}s forwards;"
      />
    `).join('');
    
    // Vytvoření legendy
    legendEl.innerHTML = segments.map(segment => `
      <div class="pie-chart__legend-item">
        <span class="pie-chart__legend-color" style="background-color: ${segment.color}; color: ${segment.color};"></span>
        <span>${segment.label}: ${segment.value} (${segment.percentage}%)</span>
      </div>
    `).join('');
  } else {
    // Pokud nejsou data, zobraz placeholder
    svg.innerHTML = '<circle cx="50" cy="50" r="45" fill="rgba(142, 154, 175, 0.1)" stroke="rgba(142, 154, 175, 0.3)" stroke-width="2"/>';
    legendEl.innerHTML = '<p style="color: rgba(142, 154, 175, 0.5); font-size: 0.875rem;">Žádná data</p>';
  }
  
  // Přidání CSS animace pro segmenty
  if (!document.getElementById('pie-chart-animations')) {
    const style = document.createElement('style');
    style.id = 'pie-chart-animations';
    style.textContent = `
      @keyframes pieSegmentAppear {
        from {
          opacity: 0;
          transform: scale(0.8);
        }
        to {
          opacity: 1;
          transform: scale(1);
        }
      }
    `;
    document.head.appendChild(style);
  }
}

/**
 * Vytvoření pie chart pro status ticketů
 */
export function createStatusPieChart(stats) {
  const data = [
    {
      label: 'Otevřené',
      value: stats.open_tickets || 0,
      color: '#00d4ff' // cyan
    },
    {
      label: 'Rozpracované',
      value: stats.in_progress_tickets || 0,
      color: '#ff6b35' // orange
    },
    {
      label: 'Vyřešené',
      value: stats.total_resolved || 0,
      color: '#39ff14' // green
    }
  ];
  
  createPieChart('pie-chart-status', data, 'pie-status-total', 'pie-status-legend');
}

/**
 * Vytvoření pie chart pro priority ticketů
 */
export function createPriorityPieChart(tickets) {
  const priorityCounts = {
    low: 0,
    normal: 0,
    high: 0,
    urgent: 0
  };
  
  tickets.forEach(ticket => {
    if (priorityCounts.hasOwnProperty(ticket.priority)) {
      priorityCounts[ticket.priority]++;
    }
  });
  
  const data = [
    {
      label: 'Nízká',
      value: priorityCounts.low,
      color: '#39ff14' // green
    },
    {
      label: 'Normální',
      value: priorityCounts.normal,
      color: '#00d4ff' // cyan
    },
    {
      label: 'Vysoká',
      value: priorityCounts.high,
      color: '#ff6b35' // orange
    },
    {
      label: 'Urgentní',
      value: priorityCounts.urgent,
      color: '#ff006e' // pink
    }
  ];
  
  const total = data.reduce((sum, item) => sum + item.value, 0);
  createPieChart('pie-chart-priority', data, 'pie-priority-total', 'pie-priority-legend');
}

