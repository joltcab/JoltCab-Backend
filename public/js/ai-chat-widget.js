/**
 * Widget de Chat con IA para JoltCab
 * Soporte multilingüe 24/7
 */

class JoltCabChatWidget {
  constructor(options = {}) {
    this.options = {
      apiEndpoint: options.apiEndpoint || '/api/ai/support-chat',
      language: options.language || 'es',
      userRole: options.userRole || 'User',
      position: options.position || 'bottom-right', // bottom-right, bottom-left
      primaryColor: options.primaryColor || '#10b981', // green-500
      ...options
    };

    // Mapa de traducciones - TODAS las strings del UI
    this.i18n = {
      es: {
        title: 'Asistente JoltCab',
        status: 'En línea',
        welcomeTitle: '¡Hola! 👋',
        welcomeText: 'Soy tu asistente de JoltCab. ¿En qué puedo ayudarte hoy?',
        inputPlaceholder: 'Escribe tu mensaje...',
        quickActions: {
          cancel: '¿Cómo cancelo un viaje?',
          payment: '¿Cómo pago?',
          support: 'Hablar con soporte'
        },
        errorMessage: 'Lo siento, hubo un error. Por favor intenta nuevamente.',
        connectionError: 'No pude conectarme al servidor. Por favor verifica tu conexión.'
      },
      en: {
        title: 'JoltCab Assistant',
        status: 'Online',
        welcomeTitle: 'Hello! 👋',
        welcomeText: "I'm your JoltCab assistant. How can I help you today?",
        inputPlaceholder: 'Type your message...',
        quickActions: {
          cancel: 'How do I cancel a trip?',
          payment: 'Payment methods',
          support: 'Talk to support'
        },
        errorMessage: 'Sorry, there was an error. Please try again.',
        connectionError: 'Could not connect to server. Please check your connection.'
      }
    };

    this.isOpen = false;
    this.conversationHistory = [];
    this.sessionId = this.generateSessionId();
    
    this.init();
  }

  t(key) {
    const lang = this.options.language;
    
    // Validar que el idioma existe
    if (!this.i18n[lang]) {
      console.warn(`Language '${lang}' not supported, falling back to 'es'`);
      return this.i18n.es[key] || `[missing: ${key}]`;
    }
    
    // Validar que la key existe
    if (this.i18n[lang][key] === undefined) {
      console.warn(`Translation key '${key}' not found for language '${lang}'`);
      return this.i18n.es[key] || `[missing: ${key}]`;
    }
    
    return this.i18n[lang][key];
  }

  generateSessionId() {
    return 'chat_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
  }

  init() {
    this.injectStyles();
    this.createWidget();
    this.attachEventListeners();
  }

  injectStyles() {
    const styles = `
      <style id="joltcab-chat-styles">
        .joltcab-chat-widget {
          position: fixed;
          ${this.options.position === 'bottom-left' ? 'left: 20px;' : 'right: 20px;'}
          bottom: 20px;
          z-index: 9999;
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
        }

        .joltcab-chat-button {
          width: 60px;
          height: 60px;
          border-radius: 50%;
          background: ${this.options.primaryColor};
          color: white;
          border: none;
          cursor: pointer;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.3s ease;
          position: relative;
        }

        .joltcab-chat-button:hover {
          transform: scale(1.1);
          box-shadow: 0 6px 16px rgba(0, 0, 0, 0.2);
        }

        .joltcab-chat-button svg {
          width: 28px;
          height: 28px;
        }

        .joltcab-chat-button .close-icon {
          display: none;
        }

        .joltcab-chat-button.open .chat-icon {
          display: none;
        }

        .joltcab-chat-button.open .close-icon {
          display: block;
        }

        .joltcab-chat-pulse {
          position: absolute;
          width: 100%;
          height: 100%;
          border-radius: 50%;
          background: ${this.options.primaryColor};
          opacity: 0;
          animation: pulse 2s infinite;
        }

        @keyframes pulse {
          0% {
            transform: scale(1);
            opacity: 0.5;
          }
          50% {
            transform: scale(1.3);
            opacity: 0;
          }
          100% {
            transform: scale(1);
            opacity: 0;
          }
        }

        .joltcab-chat-window {
          position: fixed;
          ${this.options.position === 'bottom-left' ? 'left: 20px;' : 'right: 20px;'}
          bottom: 90px;
          width: 380px;
          height: 550px;
          max-height: calc(100vh - 120px);
          background: white;
          border-radius: 16px;
          box-shadow: 0 8px 32px rgba(0, 0, 0, 0.12);
          display: none;
          flex-direction: column;
          overflow: hidden;
          animation: slideUp 0.3s ease;
        }

        .joltcab-chat-window.open {
          display: flex;
        }

        @keyframes slideUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .joltcab-chat-header {
          background: ${this.options.primaryColor};
          color: white;
          padding: 16px 20px;
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .joltcab-chat-header-avatar {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          background: rgba(255, 255, 255, 0.2);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 20px;
        }

        .joltcab-chat-header-info {
          flex: 1;
        }

        .joltcab-chat-header-title {
          font-weight: 600;
          font-size: 16px;
          margin: 0;
        }

        .joltcab-chat-header-status {
          font-size: 13px;
          opacity: 0.9;
          display: flex;
          align-items: center;
          gap: 6px;
        }

        .joltcab-status-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: #22c55e;
          animation: pulse 2s infinite;
        }

        .joltcab-chat-messages {
          flex: 1;
          overflow-y: auto;
          padding: 20px;
          background: #f9fafb;
        }

        .joltcab-chat-message {
          margin-bottom: 16px;
          display: flex;
          gap: 8px;
          animation: fadeIn 0.3s ease;
        }

        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .joltcab-chat-message.user {
          flex-direction: row-reverse;
        }

        .joltcab-message-avatar {
          width: 32px;
          height: 32px;
          border-radius: 50%;
          background: ${this.options.primaryColor};
          color: white;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 14px;
          font-weight: 600;
          flex-shrink: 0;
        }

        .joltcab-message-avatar.user {
          background: #6b7280;
        }

        .joltcab-message-content {
          max-width: 75%;
        }

        .joltcab-message-bubble {
          background: white;
          padding: 12px 16px;
          border-radius: 12px;
          box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
          line-height: 1.5;
          font-size: 14px;
        }

        .joltcab-chat-message.user .joltcab-message-bubble {
          background: ${this.options.primaryColor};
          color: white;
        }

        .joltcab-message-time {
          font-size: 11px;
          color: #9ca3af;
          margin-top: 4px;
          padding: 0 4px;
        }

        .joltcab-chat-message.user .joltcab-message-time {
          text-align: right;
        }

        .joltcab-typing-indicator {
          display: none;
          padding: 12px 16px;
          background: white;
          border-radius: 12px;
          width: fit-content;
        }

        .joltcab-typing-indicator.active {
          display: block;
        }

        .joltcab-typing-dots {
          display: flex;
          gap: 4px;
        }

        .joltcab-typing-dots span {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: #9ca3af;
          animation: typing 1.4s infinite;
        }

        .joltcab-typing-dots span:nth-child(2) {
          animation-delay: 0.2s;
        }

        .joltcab-typing-dots span:nth-child(3) {
          animation-delay: 0.4s;
        }

        @keyframes typing {
          0%, 60%, 100% {
            transform: translateY(0);
          }
          30% {
            transform: translateY(-8px);
          }
        }

        .joltcab-chat-input-wrapper {
          padding: 16px;
          background: white;
          border-top: 1px solid #e5e7eb;
        }

        .joltcab-chat-input-container {
          display: flex;
          gap: 8px;
          align-items: flex-end;
        }

        .joltcab-chat-input {
          flex: 1;
          border: 1px solid #e5e7eb;
          border-radius: 24px;
          padding: 10px 16px;
          font-size: 14px;
          resize: none;
          max-height: 100px;
          font-family: inherit;
          outline: none;
          transition: border-color 0.2s;
        }

        .joltcab-chat-input:focus {
          border-color: ${this.options.primaryColor};
        }

        .joltcab-send-button {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          background: ${this.options.primaryColor};
          color: white;
          border: none;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.2s;
          flex-shrink: 0;
        }

        .joltcab-send-button:hover:not(:disabled) {
          transform: scale(1.1);
        }

        .joltcab-send-button:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .joltcab-send-button svg {
          width: 20px;
          height: 20px;
        }

        .joltcab-welcome-message {
          background: white;
          padding: 20px;
          border-radius: 12px;
          text-align: center;
          margin-bottom: 16px;
        }

        .joltcab-welcome-title {
          font-size: 18px;
          font-weight: 600;
          color: #111827;
          margin-bottom: 8px;
        }

        .joltcab-welcome-text {
          font-size: 14px;
          color: #6b7280;
          line-height: 1.5;
        }

        .joltcab-quick-actions {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          margin-top: 12px;
        }

        .joltcab-quick-action {
          padding: 8px 14px;
          background: #f3f4f6;
          border: 1px solid #e5e7eb;
          border-radius: 20px;
          font-size: 13px;
          color: #374151;
          cursor: pointer;
          transition: all 0.2s;
        }

        .joltcab-quick-action:hover {
          background: #e5e7eb;
          border-color: ${this.options.primaryColor};
        }

        /* Responsive */
        @media (max-width: 480px) {
          .joltcab-chat-window {
            width: calc(100vw - 40px);
            height: calc(100vh - 120px);
            left: 20px !important;
            right: 20px !important;
          }
        }
      </style>
    `;
    
    if (!document.getElementById('joltcab-chat-styles')) {
      document.head.insertAdjacentHTML('beforeend', styles);
    }
  }

  createWidget() {
    const widgetHTML = `
      <div class="joltcab-chat-widget">
        <button class="joltcab-chat-button" id="joltcab-chat-toggle">
          <div class="joltcab-chat-pulse"></div>
          <svg class="chat-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"></path>
          </svg>
          <svg class="close-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
          </svg>
        </button>

        <div class="joltcab-chat-window" id="joltcab-chat-window">
          <div class="joltcab-chat-header">
            <div class="joltcab-chat-header-avatar">🤖</div>
            <div class="joltcab-chat-header-info">
              <h3 class="joltcab-chat-header-title">${this.t('title')}</h3>
              <div class="joltcab-chat-header-status">
                <span class="joltcab-status-dot"></span>
                <span>${this.t('status')}</span>
              </div>
            </div>
          </div>

          <div class="joltcab-chat-messages" id="joltcab-chat-messages">
            <div class="joltcab-welcome-message">
              <div class="joltcab-welcome-title">
                ${this.t('welcomeTitle')}
              </div>
              <div class="joltcab-welcome-text">
                ${this.t('welcomeText')}
              </div>
              <div class="joltcab-quick-actions">
                ${this.getQuickActions()}
              </div>
            </div>
            <div class="joltcab-typing-indicator" id="joltcab-typing">
              <div class="joltcab-typing-dots">
                <span></span><span></span><span></span>
              </div>
            </div>
          </div>

          <div class="joltcab-chat-input-wrapper">
            <div class="joltcab-chat-input-container">
              <textarea 
                class="joltcab-chat-input" 
                id="joltcab-chat-input"
                placeholder="${this.t('inputPlaceholder')}"
                rows="1"
              ></textarea>
              <button class="joltcab-send-button" id="joltcab-send-btn">
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"></path>
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>
    `;

    document.body.insertAdjacentHTML('beforeend', widgetHTML);
  }

  getQuickActions() {
    const actions = this.t('quickActions');
    const actionKeys = Object.keys(actions);

    return actionKeys.map(key => 
      `<button class="joltcab-quick-action" data-action-key="${key}">${actions[key]}</button>`
    ).join('');
  }

  attachEventListeners() {
    const toggleBtn = document.getElementById('joltcab-chat-toggle');
    const sendBtn = document.getElementById('joltcab-send-btn');
    const input = document.getElementById('joltcab-chat-input');

    toggleBtn.addEventListener('click', () => this.toggleChat());
    sendBtn.addEventListener('click', () => this.sendMessage());
    input.addEventListener('keypress', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        this.sendMessage();
      }
    });

    // Auto-resize textarea
    input.addEventListener('input', () => {
      input.style.height = 'auto';
      input.style.height = Math.min(input.scrollHeight, 100) + 'px';
    });

    // Quick actions - attach to widget container to avoid stale listeners
    const messagesContainer = document.getElementById('joltcab-chat-messages');
    messagesContainer.addEventListener('click', (e) => {
      if (e.target.classList.contains('joltcab-quick-action')) {
        const actionKey = e.target.dataset.actionKey;
        const actions = this.t('quickActions');
        const message = actions[actionKey];
        
        if (message) {
          input.value = message;
          this.sendMessage();
        }
      }
    });
  }

  toggleChat() {
    this.isOpen = !this.isOpen;
    const window = document.getElementById('joltcab-chat-window');
    const button = document.getElementById('joltcab-chat-toggle');

    if (this.isOpen) {
      window.classList.add('open');
      button.classList.add('open');
      document.getElementById('joltcab-chat-input').focus();
    } else {
      window.classList.remove('open');
      button.classList.remove('open');
    }
  }

  async sendMessage() {
    const input = document.getElementById('joltcab-chat-input');
    const message = input.value.trim();

    if (!message) return;

    // Clear input
    input.value = '';
    input.style.height = 'auto';

    // Add user message to UI
    this.addMessage(message, 'user');

    // Show typing indicator
    this.showTyping(true);

    // Send to API
    try {
      const response = await fetch(this.options.apiEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          message,
          language: this.options.language,
          userRole: this.options.userRole,
          conversationHistory: this.conversationHistory
        })
      });

      const data = await response.json();

      this.showTyping(false);

      if (data.success) {
        this.addMessage(data.answer || data.response, 'bot');
        
        // Update conversation history
        if (data.conversationHistory) {
          this.conversationHistory = data.conversationHistory;
        }
      } else {
        this.addMessage(this.t('errorMessage'), 'bot');
      }
    } catch (error) {
      console.error('Chat error:', error);
      this.showTyping(false);
      this.addMessage(this.t('connectionError'), 'bot');
    }
  }

  addMessage(text, sender) {
    const messagesContainer = document.getElementById('joltcab-chat-messages');
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    const messageHTML = `
      <div class="joltcab-chat-message ${sender}">
        <div class="joltcab-message-avatar ${sender}">
          ${sender === 'user' ? '👤' : '🤖'}
        </div>
        <div class="joltcab-message-content">
          <div class="joltcab-message-bubble">${this.formatMessage(text)}</div>
          <div class="joltcab-message-time">${time}</div>
        </div>
      </div>
    `;

    // Insert before typing indicator
    const typingIndicator = document.getElementById('joltcab-typing');
    typingIndicator.insertAdjacentHTML('beforebegin', messageHTML);

    // Scroll to bottom
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
  }

  formatMessage(text) {
    // Convert line breaks to <br>
    return text.replace(/\n/g, '<br>');
  }

  showTyping(show) {
    const typingIndicator = document.getElementById('joltcab-typing');
    if (show) {
      typingIndicator.classList.add('active');
    } else {
      typingIndicator.classList.remove('active');
    }

    // Scroll to bottom
    const messagesContainer = document.getElementById('joltcab-chat-messages');
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
  }
}

// Auto-initialize if data attributes are present
document.addEventListener('DOMContentLoaded', () => {
  const initElement = document.querySelector('[data-joltcab-chat]');
  if (initElement) {
    const options = {
      language: initElement.dataset.language || 'es',
      userRole: initElement.dataset.userRole || 'User',
      position: initElement.dataset.position || 'bottom-right',
      primaryColor: initElement.dataset.primaryColor || '#10b981'
    };
    window.joltcabChat = new JoltCabChatWidget(options);
  }
});

// Export for manual initialization
if (typeof module !== 'undefined' && module.exports) {
  module.exports = JoltCabChatWidget;
}
