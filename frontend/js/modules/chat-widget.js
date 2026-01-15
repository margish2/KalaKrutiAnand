/**
 * Live Chat Widget
 * Customer-facing chat interface for real-time support
 */

class ChatWidget {
  constructor() {
    this.isOpen = false;
    this.conversationId = null;
    this.customerId = null;
    this.customerName = null;
    this.customerEmail = null;
    this.messages = [];
    this.unreadCount = 0;
    this.socket = null;

    this.init();
  }

  init() {
    // Create widget elements
    this.createWidget();

    // Bind event listeners
    this.bindEvents();

    // Load conversation from storage if exists
    this.loadConversation();

    // Connect to WebSocket
    this.connectWebSocket();
  }

  createWidget() {
    // Create chat button
    const button = document.createElement('button');
    button.id = 'chat-widget-button';
    button.className = 'chat-widget-button';
    button.innerHTML = `
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
      </svg>
      <span class="chat-badge" style="display: none;">0</span>
    `;

    // Create chat window
    const window = document.createElement('div');
    window.id = 'chat-widget-window';
    window.className = 'chat-widget-window';
    window.style.display = 'none';
    window.innerHTML = `
      <div class="chat-header">
        <div class="chat-header-info">
          <h3>Live Chat</h3>
          <p class="chat-status">We're here to help!</p>
        </div>
        <button class="chat-close-btn" id="chat-close-btn">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>
      </div>
      
      <div class="chat-messages" id="chat-messages">
        <div class="chat-welcome">
          <div class="chat-welcome-icon">👋</div>
          <h4>Welcome to KalaKruti Anand Support</h4>
          <p>How can we help you today?</p>
        </div>
      </div>
      
      <div class="chat-input-container">
        <form id="chat-form">
          <input 
            type="text" 
            id="chat-input" 
            placeholder="Type your message..." 
            autocomplete="off"
            required
          />
          <button type="submit" class="chat-send-btn">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="22" y1="2" x2="11" y2="13"></line>
              <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
            </svg>
          </button>
        </form>
      </div>
    `;

    // Add to DOM
    document.body.appendChild(button);
    document.body.appendChild(window);

    // Store references
    this.button = button;
    this.window = window;
    this.messagesContainer = window.querySelector('#chat-messages');
    this.form = window.querySelector('#chat-form');
    this.input = window.querySelector('#chat-input');
    this.badge = button.querySelector('.chat-badge');
  }

  bindEvents() {
    // Toggle chat window
    this.button.addEventListener('click', () => this.toggle());

    // Close button
    this.window.querySelector('#chat-close-btn').addEventListener('click', () => this.close());

    // Send message
    this.form.addEventListener('submit', (e) => {
      e.preventDefault();
      this.sendMessage();
    });

    // Auto-resize input
    this.input.addEventListener('input', () => {
      this.input.style.height = 'auto';
      this.input.style.height = this.input.scrollHeight + 'px';
    });
  }

  toggle() {
    if (this.isOpen) {
      this.close();
    } else {
      this.open();
    }
  }

  open() {
    this.isOpen = true;
    this.window.style.display = 'flex';
    this.button.style.display = 'none';
    this.input.focus();

    // Reset unread count
    this.unreadCount = 0;
    this.updateBadge();

    // Mark messages as read
    this.markMessagesAsRead();
  }

  close() {
    this.isOpen = false;
    this.window.style.display = 'none';
    this.button.style.display = 'flex';
  }

  async sendMessage() {
    const message = this.input.value.trim();
    if (!message) return;

    // Clear input
    this.input.value = '';
    this.input.style.height = 'auto';

    try {
      // If no conversation exists, start new one
      if (!this.conversationId) {
        await this.startConversation(message);
      } else {
        await this.addMessage(message);
      }
    } catch (error) {
      console.error('Error sending message:', error);
      console.error('Error details:', {
        conversationId: this.conversationId,
        customerName: this.customerName,
        message: error.message,
      });
      this.showError(`Failed to send message: ${error.message}`);
    }
  }

  async startConversation(initialMessage) {
    // Get customer info (from form or prompt)
    if (!this.customerName) {
      this.customerName = prompt('Please enter your name:');
      if (!this.customerName || this.customerName.trim() === '') {
        this.showError('Please enter your name to start chatting.');
        return;
      }
      this.customerEmail = prompt('Please enter your email (optional):') || '';
    }

    try {
      const response = await fetch('http://localhost:3001/api/chat/conversations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          customerName: this.customerName.trim(),
          customerEmail: this.customerEmail.trim(),
          subject: 'New Chat',
          message: initialMessage,
          metadata: {
            browser: navigator.userAgent,
            url: window.location.href,
          },
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `Server returned ${response.status}`);
      }

      const data = await response.json();
      this.conversationId = data.conversation.id;
      this.customerId = data.conversation.customerId;

      // Save to localStorage
      this.saveConversation();

      // Join WebSocket room
      if (this.socket && this.socket.connected) {
        this.socket.emit('join-conversation', this.conversationId);
      }

      // Add message to UI
      this.appendMessage(data.message);

      // Show success message
      this.showSystemMessage('Connected to support. A representative will be with you shortly.');
    } catch (error) {
      console.error('Error starting conversation:', error);
      this.showError(`Failed to start chat: ${error.message}`);
      // Reset customer info so they can try again
      this.customerName = null;
      this.customerEmail = null;
    }
  }

  async addMessage(message) {
    const response = await fetch(
      `http://localhost:3001/api/chat/conversations/${this.conversationId}/messages`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          senderId: this.customerId,
          senderName: this.customerName,
          senderType: 'customer',
          message,
        }),
      }
    );

    if (!response.ok) {
      throw new Error('Failed to send message');
    }

    const data = await response.json();
    this.appendMessage(data.message);

    // Emit WebSocket event
    if (this.socket && this.socket.connected) {
      this.socket.emit('send-message', {
        conversationId: this.conversationId,
        message: data.message,
      });
    }
  }

  appendMessage(message) {
    // Remove welcome message if exists
    const welcome = this.messagesContainer.querySelector('.chat-welcome');
    if (welcome) {
      welcome.remove();
    }

    const messageEl = document.createElement('div');
    messageEl.className = `chat-message chat-message-${message.senderType}`;

    if (message.type === 'system') {
      messageEl.classList.add('chat-message-system');
      messageEl.innerHTML = `
        <div class="chat-message-content">
          <p>${this.escapeHtml(message.message)}</p>
        </div>
      `;
    } else {
      const time = new Date(message.timestamp).toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      });

      messageEl.innerHTML = `
        <div class="chat-message-avatar">
          ${message.senderType === 'customer' ? '👤' : '👨‍💼'}
        </div>
        <div class="chat-message-content">
          <div class="chat-message-header">
            <span class="chat-message-sender">${this.escapeHtml(message.senderName)}</span>
            <span class="chat-message-time">${time}</span>
          </div>
          <p>${this.escapeHtml(message.message)}</p>
        </div>
      `;
    }

    this.messagesContainer.appendChild(messageEl);
    this.scrollToBottom();

    // Add to messages array
    this.messages.push(message);
  }

  showSystemMessage(text) {
    const messageEl = document.createElement('div');
    messageEl.className = 'chat-message chat-message-system';
    messageEl.innerHTML = `
      <div class="chat-message-content">
        <p>${this.escapeHtml(text)}</p>
      </div>
    `;
    this.messagesContainer.appendChild(messageEl);
    this.scrollToBottom();
  }

  showError(text) {
    const messageEl = document.createElement('div');
    messageEl.className = 'chat-message chat-message-error';
    messageEl.innerHTML = `
      <div class="chat-message-content">
        <p>❌ ${this.escapeHtml(text)}</p>
      </div>
    `;
    this.messagesContainer.appendChild(messageEl);
    this.scrollToBottom();
  }

  scrollToBottom() {
    this.messagesContainer.scrollTop = this.messagesContainer.scrollHeight;
  }

  connectWebSocket() {
    // Connect to Socket.IO server
    /* global io */
    this.socket = io('http://localhost:3001');

    this.socket.on('connect', () => {
      console.log('✅ Connected to chat server, Socket ID:', this.socket.id);

      // Join conversation room if we have an active conversation
      if (this.conversationId) {
        console.log('📥 Joining conversation:', this.conversationId);
        this.socket.emit('join-conversation', this.conversationId);
      }
    });

    this.socket.on('connect_error', (error) => {
      console.error('❌ WebSocket connection error:', error);
      this.showError('Unable to connect to chat server. Please refresh the page.');
    });

    // Listen for new messages
    this.socket.on('new-message', (message) => {
      // Only append if message is not from us
      if (message.senderId !== this.customerId) {
        this.appendMessage(message);

        // Show notification if window is closed
        if (!this.isOpen) {
          this.unreadCount++;
          this.updateBadge();
        }
      }
    });

    // Listen for typing indicators
    this.socket.on('user-typing', (data) => {
      if (data.senderType === 'staff') {
        this.showTypingIndicator(data.senderName);
      }
    });

    this.socket.on('user-stop-typing', () => {
      this.hideTypingIndicator();
    });

    // Listen for conversation events
    this.socket.on('conversation-assigned', (data) => {
      this.showSystemMessage(`Conversation assigned to ${data.staffName}`);
    });

    this.socket.on('conversation-closed', () => {
      this.showSystemMessage(
        'This conversation has been closed. Feel free to start a new one if you need further assistance.'
      );
    });

    this.socket.on('disconnect', () => {
      console.log('Disconnected from chat server');
    });
  }

  updateBadge() {
    if (this.unreadCount > 0) {
      this.badge.textContent = this.unreadCount > 9 ? '9+' : this.unreadCount;
      this.badge.style.display = 'flex';
    } else {
      this.badge.style.display = 'none';
    }
  }

  showTypingIndicator(senderName) {
    // Remove existing indicator if present
    this.hideTypingIndicator();

    const indicator = document.createElement('div');
    indicator.className = 'chat-typing-indicator';
    indicator.innerHTML = `
      <div class="chat-message-avatar">👨‍💼</div>
      <div class="chat-typing-dots">
        <span class="chat-typing-dot"></span>
        <span class="chat-typing-dot"></span>
        <span class="chat-typing-dot"></span>
      </div>
    `;
    this.messagesContainer.appendChild(indicator);
    this.scrollToBottom();
  }

  hideTypingIndicator() {
    const indicator = this.messagesContainer.querySelector('.chat-typing-indicator');
    if (indicator) {
      indicator.remove();
    }
  }

  saveConversation() {
    localStorage.setItem(
      'chatConversation',
      JSON.stringify({
        conversationId: this.conversationId,
        customerId: this.customerId,
        customerName: this.customerName,
        customerEmail: this.customerEmail,
      })
    );
  }

  loadConversation() {
    const saved = localStorage.getItem('chatConversation');
    if (saved) {
      const data = JSON.parse(saved);
      this.conversationId = data.conversationId;
      this.customerId = data.customerId;
      this.customerName = data.customerName;
      this.customerEmail = data.customerEmail;

      // Load messages
      this.loadMessages();
    }
  }

  async loadMessages() {
    if (!this.conversationId) return;

    try {
      const response = await fetch(
        `http://localhost:3001/api/chat/conversations/${this.conversationId}/messages`
      );

      if (response.ok) {
        const data = await response.json();
        data.messages.forEach((msg) => this.appendMessage(msg));
      }
    } catch (error) {
      console.error('Error loading messages:', error);
    }
  }

  markMessagesAsRead() {
    // This would send a request to mark messages as read
    // Will implement after WebSocket is set up
  }

  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }
}

// Initialize chat widget when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    window.chatWidget = new ChatWidget();
  });
} else {
  window.chatWidget = new ChatWidget();
}
