/**
 * Base44 Dashboard Widgets
 * Widgets para mostrar métricas de funcionalidades Base44 en el dashboard admin
 */

(function() {
  'use strict';

  // Configuración
  const API_BASE = '/api/admin/dashboard';
  const REFRESH_INTERVAL = 30000; // 30 segundos

  /**
   * Cargar métricas del dashboard
   */
  async function loadDashboardMetrics() {
    try {
      const response = await fetch(`${API_BASE}/metrics`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('admin_token') || ''}`
        }
      });

      if (!response.ok) throw new Error('Failed to load metrics');

      const data = await response.json();
      if (data.success) {
        updateWidgets(data.metrics);
      }
    } catch (error) {
      console.error('Error loading dashboard metrics:', error);
    }
  }

  /**
   * Actualizar widgets con las métricas
   */
  function updateWidgets(metrics) {
    // IA Metrics
    if (metrics.ia) {
      updateElement('ia-matches-today', metrics.ia.matches_today);
      updateElement('ia-accuracy', `${metrics.ia.matches_accuracy}%`);
      updateElement('ia-surge-avg', `${metrics.ia.surge_average}x`);
      updateElement('ia-chatbot-queries', metrics.ia.chatbot_queries);
    }

    // Verification Metrics
    if (metrics.verification) {
      updateElement('verification-docs-pending', metrics.verification.documents_pending);
      updateElement('verification-bg-pending', metrics.verification.background_checks_pending);
      updateElement('verification-selfie-pending', metrics.verification.selfie_pending);
      
      // Badge de alerta si hay pendientes
      const totalPending = metrics.verification.documents_pending + 
                          metrics.verification.background_checks_pending + 
                          metrics.verification.selfie_pending;
      updateBadge('verification-badge', totalPending);
    }

    // Payments Metrics
    if (metrics.payments) {
      updateElement('payments-refunds-pending', formatCurrency(metrics.payments.refunds_pending));
      updateElement('payments-payouts-pending', formatCurrency(metrics.payments.payouts_pending));
      updateElement('payments-transfers-today', metrics.payments.transfers_today);
      
      // Badge de alerta si hay pendientes
      const totalPending = (metrics.payments.refunds_pending > 0 ? 1 : 0) + 
                          (metrics.payments.payouts_pending > 0 ? 1 : 0);
      updateBadge('payments-badge', totalPending);
    }

    // Earnings Metrics
    if (metrics.earnings) {
      updateElement('earnings-today', formatCurrency(metrics.earnings.today));
      updateElement('earnings-week', formatCurrency(metrics.earnings.week));
      updateElement('earnings-month', formatCurrency(metrics.earnings.month));
    }

    // General Metrics
    if (metrics.general) {
      updateElement('general-users', metrics.general.total_users);
      updateElement('general-providers', metrics.general.total_providers);
      updateElement('general-trips', metrics.general.total_trips);
      updateElement('general-active-trips', metrics.general.active_trips);
    }

    // Real-time Metrics
    if (metrics.realtime) {
      updateElement('realtime-providers-online', metrics.realtime.providers_online);
      updateElement('realtime-active-trips', metrics.realtime.active_trips);
      
      // Indicador de estado online
      const statusEl = document.getElementById('realtime-status');
      if (statusEl) {
        statusEl.className = 'status-indicator online';
        statusEl.title = `${metrics.realtime.providers_online} conductores online`;
      }
    }

    // WhatsApp Metrics
    if (metrics.whatsapp) {
      updateElement('whatsapp-bookings-today', metrics.whatsapp.bookings_today);
      updateElement('whatsapp-messages-processed', metrics.whatsapp.messages_processed);
    }

    // Actualizar timestamp
    updateElement('metrics-timestamp', new Date().toLocaleTimeString());
  }

  /**
   * Actualizar elemento del DOM
   */
  function updateElement(id, value) {
    const el = document.getElementById(id);
    if (el) {
      el.textContent = value;
      el.classList.add('updated');
      setTimeout(() => el.classList.remove('updated'), 500);
    }
  }

  /**
   * Actualizar badge de notificación
   */
  function updateBadge(id, count) {
    const badge = document.getElementById(id);
    if (badge) {
      if (count > 0) {
        badge.textContent = count;
        badge.style.display = 'inline-block';
        badge.classList.add('badge-warning');
      } else {
        badge.style.display = 'none';
      }
    }
  }

  /**
   * Formatear moneda
   */
  function formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  }

  /**
   * Cargar stats de IA
   */
  async function loadIAStats(days = 7) {
    try {
      const response = await fetch(`${API_BASE}/ia-stats?days=${days}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('admin_token') || ''}`
        }
      });

      if (!response.ok) throw new Error('Failed to load IA stats');

      const data = await response.json();
      if (data.success) {
        renderIACharts(data.stats);
      }
    } catch (error) {
      console.error('Error loading IA stats:', error);
    }
  }

  /**
   * Renderizar gráficos de IA
   */
  function renderIACharts(stats) {
    // Matches por día
    if (stats.matches_by_day && typeof Chart !== 'undefined') {
      const ctx = document.getElementById('ia-matches-chart');
      if (ctx) {
        new Chart(ctx, {
          type: 'line',
          data: {
            labels: stats.matches_by_day.map(d => d._id),
            datasets: [{
              label: 'Matches',
              data: stats.matches_by_day.map(d => d.count),
              borderColor: 'rgb(75, 192, 192)',
              tension: 0.1
            }]
          },
          options: {
            responsive: true,
            plugins: {
              title: {
                display: true,
                text: 'AI Matches por Día'
              }
            }
          }
        });
      }
    }

    // Accuracy por día
    if (stats.accuracy_by_day && typeof Chart !== 'undefined') {
      const ctx = document.getElementById('ia-accuracy-chart');
      if (ctx) {
        new Chart(ctx, {
          type: 'line',
          data: {
            labels: stats.accuracy_by_day.map(d => d.date),
            datasets: [{
              label: 'Accuracy %',
              data: stats.accuracy_by_day.map(d => d.accuracy),
              borderColor: 'rgb(255, 99, 132)',
              tension: 0.1
            }]
          },
          options: {
            responsive: true,
            plugins: {
              title: {
                display: true,
                text: 'AI Matching Accuracy'
              }
            },
            scales: {
              y: {
                beginAtZero: true,
                max: 100
              }
            }
          }
        });
      }
    }
  }

  /**
   * Cargar stats de verificación
   */
  async function loadVerificationStats() {
    try {
      const response = await fetch(`${API_BASE}/verification-stats`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('admin_token') || ''}`
        }
      });

      if (!response.ok) throw new Error('Failed to load verification stats');

      const data = await response.json();
      if (data.success) {
        renderVerificationList(data.pending_documents);
      }
    } catch (error) {
      console.error('Error loading verification stats:', error);
    }
  }

  /**
   * Renderizar lista de documentos pendientes
   */
  function renderVerificationList(documents) {
    const container = document.getElementById('verification-pending-list');
    if (!container) return;

    if (documents.length === 0) {
      container.innerHTML = '<p class="text-muted">No hay documentos pendientes</p>';
      return;
    }

    const html = documents.map(doc => `
      <div class="list-item">
        <div class="item-content">
          <strong>${doc.user?.name || 'Usuario'}</strong>
          <small>${doc.user?.email || ''}</small>
        </div>
        <div class="item-actions">
          <button class="btn btn-sm btn-primary" onclick="verifyDocument('${doc._id}')">
            Verificar
          </button>
        </div>
      </div>
    `).join('');

    container.innerHTML = html;
  }

  /**
   * Cargar stats de pagos
   */
  async function loadPaymentsStats() {
    try {
      const response = await fetch(`${API_BASE}/payments-stats`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('admin_token') || ''}`
        }
      });

      if (!response.ok) throw new Error('Failed to load payments stats');

      const data = await response.json();
      if (data.success) {
        renderPaymentsList(data.stats);
      }
    } catch (error) {
      console.error('Error loading payments stats:', error);
    }
  }

  /**
   * Renderizar listas de pagos pendientes
   */
  function renderPaymentsList(stats) {
    // Refunds pendientes
    const refundsContainer = document.getElementById('refunds-pending-list');
    if (refundsContainer && stats.pending_refunds) {
      renderTransactionList(refundsContainer, stats.pending_refunds, 'refund');
    }

    // Payouts pendientes
    const payoutsContainer = document.getElementById('payouts-pending-list');
    if (payoutsContainer && stats.pending_payouts) {
      renderTransactionList(payoutsContainer, stats.pending_payouts, 'payout');
    }
  }

  /**
   * Renderizar lista de transacciones
   */
  function renderTransactionList(container, transactions, type) {
    if (transactions.length === 0) {
      container.innerHTML = '<p class="text-muted">No hay transacciones pendientes</p>';
      return;
    }

    const html = transactions.map(tx => `
      <div class="list-item">
        <div class="item-content">
          <strong>${formatCurrency(tx.amount)}</strong>
          <small>${tx.user?.name || tx.provider?.name || 'Usuario'}</small>
        </div>
        <div class="item-actions">
          <button class="btn btn-sm btn-success" onclick="processTransaction('${tx._id}', '${type}')">
            Procesar
          </button>
        </div>
      </div>
    `).join('');

    container.innerHTML = html;
  }

  /**
   * Inicializar widgets
   */
  function init() {
    // Cargar métricas iniciales
    loadDashboardMetrics();

    // Actualizar periódicamente
    setInterval(loadDashboardMetrics, REFRESH_INTERVAL);

    // Cargar stats detalladas si hay contenedores
    if (document.getElementById('ia-matches-chart')) {
      loadIAStats();
    }

    if (document.getElementById('verification-pending-list')) {
      loadVerificationStats();
    }

    if (document.getElementById('refunds-pending-list') || document.getElementById('payouts-pending-list')) {
      loadPaymentsStats();
    }

    console.log('✅ Base44 Dashboard Widgets initialized');
  }

  // Exponer funciones globales
  window.Base44Dashboard = {
    init,
    loadDashboardMetrics,
    loadIAStats,
    loadVerificationStats,
    loadPaymentsStats
  };

  // Auto-inicializar cuando el DOM esté listo
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
