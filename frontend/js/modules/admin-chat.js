/**
 * Admin Chat Dashboard
 * Staff interface for managing customer conversations
 */

class AdminChatDashboard {
  constructor() {
    this.conversations = [];
    this.activeConversation = null;
    this.staffId = null;
    this.staffName = null;
    this.socket = null;
    this.refreshInterval = null;

    this.init();
  }

  async init() {
    // Get staff info (in production, this would come from authentication)
    this.staffId = 'staff-1';
    this.staffName = 'Support Agent';

    // Create dashboard UI
    this.createDashboard();

    // Load conversations
    await this.loadConversations();

    // Connect to WebSocket for real-time updates
    this.connectWebSocket();
  }

  createDashboard() {
    const container = document.querySelector('#admin-chat-container');
    if (!container) {
      console.error('Admin chat container not found');
      return;
    }

    // Create dashboard HTML
    container.innerHTML = `
      <div class="admin-chat-dashboard">
        <div class="admin-chat-sidebar">
          <div class="admin-chat-header">
            <h3>Conversations</h3>
            <button class="btn btn--sm" id="refresh-conversations">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="23 4 23 10 17 10"></polyline>
                <polyline points="1 20 1 14 7 14"></polyline>
                <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"></path>
              </svg>
            </button>
          </div>
          
          <div class="admin-chat-filters">
            <select id="conversation-filter" class="form-control">
              <option value="all">All Conversations</option>
              <option value="open">Open</option>
              <option value="assigned">Assigned to Me</option>
              <option value="unassigned">Unassigned</option>
              <option value="closed">Closed</option>
            </select>
          </div>

          <div class="admin-chat-stats">
            <div class="stat-card">
              <div class="stat-value" id="stat-open">0</div>
              <div class="stat-label">Open</div>
            </div>
            <div class="stat-card">
              <div class="stat-value" id="stat-unassigned">0</div>
              <div class="stat-label">Unassigned</div>
            </div>
            <div class="stat-card">
              <div class="stat-value" id="stat-assigned">0</div>
              <div class="stat-label">Assigned</div>
            </div>
          </div>
          
          <div class="admin-chat-list" id="admin-chat-list">
            <div class="admin-chat-empty">
              <p>No conversations yet</p>
            </div>
          </div>
        </div>
        
        <div class="admin-chat-main">
          <div class="admin-chat-placeholder">
            <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
            </svg>
            <h3>Select a conversation</h3>
            <p>Choose a conversation from the list to view messages</p>
          </div>
          
          <div class="admin-chat-conversation" style="display: none;">
            <div class="admin-conversation-header">
              <div class="conversation-info">
                <h3 id="conversation-customer-name">Customer Name</h3>
                <p id="conversation-customer-email">customer@example.com</p>
              </div>
              <div class="conversation-actions">
                <button class="btn btn--sm btn--outline" id="assign-to-me">Assign to Me</button>
                <button class="btn btn--sm btn--outline" id="close-conversation">Close</button>
              </div>
            </div>
            
            <div class="admin-conversation-messages" id="admin-conversation-messages">
              <!-- Messages will be loaded here -->
            </div>
            
            <div class="admin-conversation-input">
              <form id="admin-chat-form">
                <textarea
                  id="admin-chat-input"
                  placeholder="Type your response..."
                  rows="3"
                  required
                ></textarea>
                <div class="input-actions">
                  <button type="submit" class="btn btn--primary">Send Message</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    `;

    // Store references
    this.chatList = container.querySelector('#admin-chat-list');
    this.chatPlaceholder = container.querySelector('.admin-chat-placeholder');
    this.chatConversation = container.querySelector('.admin-chat-conversation');
    this.messagesContainer = container.querySelector('#admin-conversation-messages');
    this.chatForm = container.querySelector('#admin-chat-form');
    this.chatInput = container.querySelector('#admin-chat-input');

    // Bind events
    this.bindEvents();
  }

  bindEvents() {
    // Filter conversations
    document.querySelector('#conversation-filter')?.addEventListener('change', (e) => {
      this.filterConversations(e.target.value);
    });

    // Refresh button
    document.querySelector('#refresh-conversations')?.addEventListener('click', () => {
      this.loadConversations();
    });

    // Send message
    this.chatForm?.addEventListener('submit', (e) => {
      e.preventDefault();
      this.sendMessage();
    });

    // Assign to me
    document.querySelector('#assign-to-me')?.addEventListener('click', () => {
      this.assignConversation();
    });

    // Close conversation
    document.querySelector('#close-conversation')?.addEventListener('click', () => {
      this.closeConversation();
    });
  }

  async loadConversations() {
    try {
      const response = await fetch('http://localhost:3001/api/chat/conversations');

      if (!response.ok) {
        throw new Error('Failed to load conversations');
      }

      const data = await response.json();
      this.conversations = data.conversations;

      this.renderConversations();
      this.updateStats();
    } catch (error) {
      console.error('Error loading conversations:', error);
      this.showError('Failed to load conversations');
    }
  }

  renderConversations() {
    if (this.conversations.length === 0) {
      this.chatList.innerHTML = '<div class="admin-chat-empty"><p>No conversations yet</p></div>';
      return;
    }

    this.chatList.innerHTML = this.conversations
      .map(
        (conv) => `
      <div class="conversation-item ${conv.id === this.activeConversation?.id ? 'active' : ''}" 
           data-id="${conv.id}">
        <div class="conversation-avatar">👤</div>
        <div class="conversation-details">
          <div class="conversation-title">
            <strong>${this.escapeHtml(conv.customerName)}</strong>
            ${conv.unreadCount > 0 ? `<span class="unread-badge">${conv.unreadCount}</span>` : ''}
          </div>
          <div class="conversation-meta">
            <span class="conversation-status status-${conv.status}">${conv.status}</span>
            ${conv.priority !== 'normal' ? `<span class="priority-${conv.priority}">${conv.priority}</span>` : ''}
          </div>
          <div class="conversation-preview">
            Last message: ${this.formatTime(conv.lastMessageAt)}
          </div>
        </div>
      </div>
    `
      )
      .join('');

    // Add click handlers
    this.chatList.querySelectorAll('.conversation-item').forEach((item) => {
      item.addEventListener('click', () => {
        const convId = item.dataset.id;
        const conversation = this.conversations.find((c) => c.id === convId);
        if (conversation) {
          this.selectConversation(conversation);
        }
      });
    });
  }

  filterConversations(filter) {
    let filtered = [...this.conversations];

    switch (filter) {
      case 'open':
        filtered = filtered.filter((c) => c.status === 'open');
        break;
      case 'assigned':
        filtered = filtered.filter((c) => c.assignedStaffId === this.staffId);
        break;
      case 'unassigned':
        filtered = filtered.filter((c) => c.status === 'open' && !c.assignedStaffId);
        break;
      case 'closed':
        filtered = filtered.filter((c) => c.status === 'closed');
        break;
    }

    this.conversations = filtered;
    this.renderConversations();
  }

  async selectConversation(conversation) {
    this.activeConversation = conversation;

    // Join WebSocket room for this conversation
    if (this.socket && this.socket.connected) {
      this.socket.emit('join-conversation', conversation.id);
    }

    // Update UI
    this.chatPlaceholder.style.display = 'none';
    this.chatConversation.style.display = 'flex';

    // Update header
    document.querySelector('#conversation-customer-name').textContent = conversation.customerName;
    document.querySelector('#conversation-customer-email').textContent =
      conversation.customerEmail || 'No email provided';

    // Load messages
    await this.loadMessages(conversation.id);

    // Update active state in list
    this.renderConversations();
  }

  async loadMessages(conversationId) {
    try {
      const response = await fetch(
        `http://localhost:3001/api/chat/conversations/${conversationId}/messages`
      );

      if (!response.ok) {
        throw new Error('Failed to load messages');
      }

      const data = await response.json();
      this.renderMessages(data.messages);
    } catch (error) {
      console.error('Error loading messages:', error);
      this.showError('Failed to load messages');
    }
  }

  renderMessages(messages) {
    this.messagesContainer.innerHTML = messages
      .map((msg) => {
        const time = new Date(msg.timestamp).toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
        });

        if (msg.type === 'system') {
          return `
          <div class="admin-message-system">
            <p>${this.escapeHtml(msg.message)}</p>
          </div>
        `;
        }

        return `
        <div class="admin-message admin-message-${msg.senderType}">
          <div class="message-avatar">${msg.senderType === 'customer' ? '👤' : '👨‍💼'}</div>
          <div class="message-content">
            <div class="message-header">
              <strong>${this.escapeHtml(msg.senderName)}</strong>
              <span class="message-time">${time}</span>
            </div>
            <p>${this.escapeHtml(msg.message)}</p>
          </div>
        </div>
      `;
      })
      .join('');

    this.scrollToBottom();
  }

  async sendMessage() {
    const message = this.chatInput.value.trim();
    if (!message || !this.activeConversation) return;

    try {
      const response = await fetch(
        `http://localhost:3001/api/chat/conversations/${this.activeConversation.id}/messages`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            senderId: this.staffId,
            senderName: this.staffName,
            senderType: 'staff',
            message,
          }),
        }
      );

      if (!response.ok) {
        throw new Error('Failed to send message');
      }

      const data = await response.json();

      // Clear input
      this.chatInput.value = '';

      // Append message to view immediately
      this.appendMessageToView(data.message);

      // Emit WebSocket event
      if (this.socket && this.socket.connected) {
        this.socket.emit('send-message', {
          conversationId: this.activeConversation.id,
          message: data.message,
        });
      }
    } catch (error) {
      console.error('Error sending message:', error);
      this.showError('Failed to send message');
    }
  }

  async assignConversation() {
    if (!this.activeConversation) return;

    try {
      const response = await fetch(
        `http://localhost:3001/api/chat/conversations/${this.activeConversation.id}/assign`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            staffId: this.staffId,
            staffName: this.staffName,
          }),
        }
      );

      if (!response.ok) {
        throw new Error('Failed to assign conversation');
      }

      // Reload conversations and messages
      await this.loadConversations();
      await this.loadMessages(this.activeConversation.id);
    } catch (error) {
      console.error('Error assigning conversation:', error);
      this.showError('Failed to assign conversation');
    }
  }

  async closeConversation() {
    if (!this.activeConversation) return;

    try {
      const response = await fetch(
        `http://localhost:3001/api/chat/conversations/${this.activeConversation.id}/close`,
        {
          method: 'PUT',
        }
      );

      if (!response.ok) {
        throw new Error('Failed to close conversation');
      }

      // Reload conversations and messages
      await this.loadConversations();
      await this.loadMessages(this.activeConversation.id);
    } catch (error) {
      console.error('Error closing conversation:', error);
      this.showError('Failed to close conversation');
    }
  }

  updateStats() {
    const open = this.conversations.filter((c) => c.status === 'open').length;
    const unassigned = this.conversations.filter(
      (c) => c.status === 'open' && !c.assignedStaffId
    ).length;
    const assigned = this.conversations.filter((c) => c.assignedStaffId === this.staffId).length;

    document.querySelector('#stat-open').textContent = open;
    document.querySelector('#stat-unassigned').textContent = unassigned;
    document.querySelector('#stat-assigned').textContent = assigned;

    // Update unassigned badge
    const badge = document.querySelector('.chat-unassigned-badge');
    if (badge) {
      if (unassigned > 0) {
        badge.textContent = unassigned;
        badge.style.display = 'inline-block';
      } else {
        badge.style.display = 'none';
      }
    }
  }

  connectWebSocket() {
    // Connect to Socket.IO server
    /* global io */
    this.socket = io('http://localhost:3001');

    this.socket.on('connect', () => {
      console.log('Admin connected to chat server');

      // Join active conversation room if exists
      if (this.activeConversation) {
        this.socket.emit('join-conversation', this.activeConversation.id);
      }
    });

    // Listen for new conversations
    this.socket.on('new-conversation', (conversation) => {
      this.conversations.unshift(conversation);
      this.renderConversations();
      this.updateStats();
    });

    // Listen for new messages
    this.socket.on('new-message', (message) => {
      // Update conversation in list
      const conv = this.conversations.find((c) => c.id === message.conversationId);
      if (conv) {
        conv.lastMessageAt = message.timestamp;
        conv.messageCount++;
        if (message.senderType === 'customer') {
          conv.unreadCount++;
        }
        this.renderConversations();
      }

      // If viewing this conversation, append message
      if (this.activeConversation && this.activeConversation.id === message.conversationId) {
        this.appendMessageToView(message);
      }
    });

    // Listen for conversation updates
    this.socket.on('conversation-updated', (conversation) => {
      const index = this.conversations.findIndex((c) => c.id === conversation.id);
      if (index !== -1) {
        this.conversations[index] = conversation;
        this.renderConversations();
        this.updateStats();

        // Update active conversation if it's the same
        if (this.activeConversation && this.activeConversation.id === conversation.id) {
          this.activeConversation = conversation;
        }
      }
    });

    // Listen for typing indicators
    this.socket.on('user-typing', (data) => {
      if (this.activeConversation && data.senderType === 'customer') {
        this.showTypingIndicator(data.senderName);
      }
    });

    this.socket.on('user-stop-typing', () => {
      this.hideTypingIndicator();
    });

    this.socket.on('disconnect', () => {
      console.log('Admin disconnected from chat server');
    });
  }

  scrollToBottom() {
    this.messagesContainer.scrollTop = this.messagesContainer.scrollHeight;
  }

  appendMessageToView(message) {
    const time = new Date(message.timestamp).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });

    if (message.type === 'system') {
      const messageEl = document.createElement('div');
      messageEl.className = 'admin-message-system';
      messageEl.innerHTML = `<p>${this.escapeHtml(message.message)}</p>`;
      this.messagesContainer.appendChild(messageEl);
    } else {
      const messageEl = document.createElement('div');
      messageEl.className = `admin-message admin-message-${message.senderType}`;
      messageEl.innerHTML = `
        <div class="message-avatar">${message.senderType === 'customer' ? '👤' : '👨‍💼'}</div>
        <div class="message-content">
          <div class="message-header">
            <strong>${this.escapeHtml(message.senderName)}</strong>
            <span class="message-time">${time}</span>
          </div>
          <p>${this.escapeHtml(message.message)}</p>
        </div>
      `;
      this.messagesContainer.appendChild(messageEl);
    }

    this.scrollToBottom();
  }

  showTypingIndicator(senderName) {
    this.hideTypingIndicator();

    const indicator = document.createElement('div');
    indicator.className = 'chat-typing-indicator';
    indicator.innerHTML = `
      <div class="message-avatar">👤</div>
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

  formatTime(timestamp) {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now - date;

    if (diff < 60000) return 'Just now';
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
    return date.toLocaleDateString();
  }

  showError(message) {
    // Show error notification (implement based on your notification system)
    alert(message);
  }

  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  destroy() {
    if (this.socket) {
      this.socket.disconnect();
    }
  }
}

// Initialize admin chat dashboard when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  // Check if we're on admin page
  const chatContainer = document.querySelector('#admin-chat-container');
  if (chatContainer) {
    // Initialize after a short delay to ensure DOM is fully loaded
    setTimeout(() => {
      window.adminChatDashboard = new AdminChatDashboard();
    }, 100);
  }
});
